import { guardar, leer } from './almacen.ts'
import { PAISES } from './catalogo.ts'
import type { Alquiler, Cambio, Pais, Pendientes } from './esquema.ts'
import { obtenerPaises } from './fuentes/banco-mundial.ts'
import { obtenerLima } from './fuentes/bcrp.ts'
import { obtenerCambio } from './fuentes/cambio.ts'
import { obtenerCanada } from './fuentes/canada.ts'
import { obtenerBarcelona } from './fuentes/catalunya.ts'
import { obtenerZillow } from './fuentes/zillow.ts'
import { confirmado, problemaPais, rechazoAlquiler, rechazoPais, rechazoTasa, type Rechazo } from './proteccion.ts'

type AlFallar = (id: string, e: unknown) => void
export type Obtenedores = {
  alquileres: Record<string, (hoy: string, alFallar: AlFallar) => Promise<Alquiler[]>>
  paises: (hoy: string, alFallar: AlFallar) => Promise<Pais[]>
  cambio: (monedas: readonly string[]) => Promise<Cambio['tasas']>
}

export const REALES: Obtenedores = {
  alquileres: {
    bcrp: obtenerLima,
    catalunya: async (hoy) => [await obtenerBarcelona(hoy)],
    zillow: obtenerZillow,
    statcan: obtenerCanada,
  },
  paises: obtenerPaises,
  cambio: obtenerCambio,
}

/**
 * Países que quedan guardados. Todos deben ser del mismo año, así que el conjunto solo
 * avanza de año si ninguno de los guardados falta o es rechazado; si no, se conserva entero.
 */
export function combinarPaises(previos: Pais[], nuevos: Pais[], tasas: Cambio['tasas'], alFallar: AlFallar): Pais[] {
  const guardados = new Map(previos.map((p) => [p.codigo, p]))
  const validos = nuevos.filter((p) => {
    const motivo = problemaPais(p, tasas) ?? rechazoPais(p, guardados.get(p.codigo))
    if (motivo) alFallar(p.codigo, `rechazado, ${motivo}`)
    return !motivo
  })
  const conservar = (motivo: string) => {
    alFallar('bancoMundial', `se conservan los países anteriores, ${motivo}`)
    return previos
  }
  const anio = nuevos[0]?.anioAjuste
  if (!anio || nuevos.some((p) => p.anioAjuste !== anio)) return conservar('no llegó un año único')
  const anioPrevio = previos[0]?.anioAjuste
  if (anioPrevio === undefined) {
    return validos.some((p) => p.codigo === 'PER') ? validos : conservar('falta Perú')
  }
  if (anio < anioPrevio) return conservar(`llegó ${anio}, anterior a ${anioPrevio}`)
  if (anio > anioPrevio) {
    const faltan = previos.filter((p) => !validos.some((v) => v.codigo === p.codigo)).map((p) => p.codigo)
    if (faltan.length > 0) return conservar(`en ${anio} faltan ${faltan.join(', ')}`)
  }
  for (const p of validos) guardados.set(p.codigo, p)
  return [...guardados.values()]
}

/** Sustituye solo lo que llega y es válido; lo demás conserva su último valor. */
export async function actualizar(carpeta: string, hoy: string, de: Obtenedores = REALES): Promise<string[]> {
  const avisos: string[] = []
  const alFallar: AlFallar = (id, e) => void avisos.push(`${id}: ${e instanceof Error ? e.message : String(e)}`)
  const aislado = async <T>(id: string, f: () => Promise<T>): Promise<T | null> => {
    try {
      return await f()
    } catch (e) {
      alFallar(id, e)
      return null
    }
  }

  const [previosA, previosP, previoC, previosPend] = await Promise.all([
    leer(carpeta, 'alquileres.json'),
    leer(carpeta, 'paises.json'),
    leer(carpeta, 'cambio.json'),
    leer(carpeta, 'pendientes.json'),
  ])
  const monedas = [...new Set(['USD', 'EUR', ...Object.values(PAISES).map(([, m]) => m)])].filter((m) => m !== 'PEN')

  const [grupos, paises, nuevasTasas] = await Promise.all([
    Promise.all(Object.entries(de.alquileres).map(([id, f]) => aislado(id, () => f(hoy, alFallar)))),
    aislado('bancoMundial', () => de.paises(hoy, alFallar)),
    aislado('frankfurter', () => de.cambio(monedas)),
  ])

  const pendientes: Pendientes = { ...previosPend }
  /** Decide si el dato entra, y anota los saltos para que otra lectura los confirme. */
  const admite = (
    id: string,
    nuevo: { valor: number; fechaDato: string },
    previo: number | undefined,
    rechazo: Rechazo | null,
  ): boolean => {
    const pendiente = pendientes[id]
    if (!rechazo || (rechazo.salto && previo && confirmado(nuevo, previo, pendiente, hoy))) {
      delete pendientes[id]
      return true
    }
    alFallar(id, `rechazado, ${rechazo.motivo}`)
    // Se guarda la primera lectura del salto; si el valor cambia, la espera empieza de nuevo.
    if (rechazo.salto && !(pendiente && Math.abs(nuevo.valor / pendiente.valor - 1) <= 0.1)) {
      pendientes[id] = { valor: nuevo.valor, fechaDato: nuevo.fechaDato, fechaConsulta: hoy }
    }
    return false
  }

  const alquileres = new Map((previosA ?? []).map((a) => [a.id, a]))
  for (const nuevo of grupos.flatMap((g) => g ?? [])) {
    const previo = alquileres.get(nuevo.id)
    if (admite(nuevo.id, nuevo, previo?.valor, rechazoAlquiler(nuevo, previo, hoy))) alquileres.set(nuevo.id, nuevo)
  }

  const tasas = { ...previoC?.tasas }
  if (nuevasTasas) {
    for (const m of monedas) {
      const nueva = nuevasTasas[m]
      if (!nueva) alFallar(m, 'sin tasa')
      else if (admite(m, nueva, tasas[m]?.valor, rechazoTasa(nueva, tasas[m], hoy))) tasas[m] = nueva
    }
  }

  const guardadosP = paises ? combinarPaises(previosP ?? [], paises, tasas, alFallar) : (previosP ?? [])

  const orden = (a: string, b: string) => (a < b ? -1 : 1)
  if (alquileres.size > 0) {
    await guardar(carpeta, 'alquileres.json', [...alquileres.values()].sort((a, b) => orden(a.id, b.id)))
  }
  if (guardadosP.length > 0) {
    await guardar(carpeta, 'paises.json', [...guardadosP].sort((a, b) => orden(a.codigo, b.codigo)))
  }
  if (nuevasTasas && Object.keys(tasas).length > 0) {
    const ordenadas = Object.fromEntries(Object.entries(tasas).sort(([a], [b]) => orden(a, b)))
    await guardar(carpeta, 'cambio.json', { base: 'PEN', tasas: ordenadas, fuente: 'frankfurter', fechaConsulta: hoy })
  }
  await guardar(carpeta, 'pendientes.json', pendientes)
  return avisos
}
