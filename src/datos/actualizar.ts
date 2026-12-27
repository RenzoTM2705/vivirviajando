import { guardar, leer } from './almacen.ts'
import { PAISES } from './catalogo.ts'
import type { Alquiler, Cambio, Pais } from './esquema.ts'
import { obtenerPaises } from './fuentes/banco-mundial.ts'
import { obtenerLima } from './fuentes/bcrp.ts'
import { obtenerCambio } from './fuentes/cambio.ts'
import { obtenerCanada } from './fuentes/canada.ts'
import { obtenerBarcelona } from './fuentes/catalunya.ts'
import { obtenerZillow } from './fuentes/zillow.ts'
import { rechazoAlquiler, rechazoTasa } from './proteccion.ts'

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

  const [previosA, previosP, previoC] = await Promise.all([
    leer(carpeta, 'alquileres.json'),
    leer(carpeta, 'paises.json'),
    leer(carpeta, 'cambio.json'),
  ])
  const monedas = [...new Set(['USD', 'EUR', ...Object.values(PAISES).map(([, m]) => m)])].filter((m) => m !== 'PEN')

  const [grupos, paises, tasas] = await Promise.all([
    Promise.all(Object.entries(de.alquileres).map(([id, f]) => aislado(id, () => f(hoy, alFallar)))),
    aislado('bancoMundial', () => de.paises(hoy, alFallar)),
    aislado('frankfurter', () => de.cambio(monedas)),
  ])

  const alquileres = new Map((previosA ?? []).map((a) => [a.id, a]))
  for (const nuevo of grupos.flatMap((g) => g ?? [])) {
    const motivo = rechazoAlquiler(nuevo, alquileres.get(nuevo.id), hoy)
    if (motivo) alFallar(nuevo.id, `rechazado, ${motivo}`)
    else alquileres.set(nuevo.id, nuevo)
  }

  const guardadasTasas = { ...previoC?.tasas }
  if (tasas) {
    for (const m of monedas) {
      const nueva = tasas[m]
      const motivo = nueva ? rechazoTasa(nueva, guardadasTasas[m], hoy) : 'sin tasa'
      if (motivo) alFallar(m, `rechazada, ${motivo}`)
      else guardadasTasas[m] = nueva!
    }
  }

  const guardadosP = new Map((previosP ?? []).map((p) => [p.codigo, p]))
  const peru = paises?.find((p) => p.codigo === 'PER')
  if (paises && peru) {
    for (const p of paises) guardadosP.set(p.codigo, p)
    // Un país que se quedó en otro año daría una comparación falsa con Perú.
    for (const [c, p] of guardadosP) if (p.anioAjuste !== peru.anioAjuste) guardadosP.delete(c)
  } else if (paises) alFallar('bancoMundial', 'rechazado, falta Perú')

  const orden = (a: string, b: string) => (a < b ? -1 : 1)
  if (alquileres.size > 0) {
    await guardar(carpeta, 'alquileres.json', [...alquileres.values()].sort((a, b) => orden(a.id, b.id)))
  }
  if (guardadosP.size > 0) {
    await guardar(carpeta, 'paises.json', [...guardadosP.values()].sort((a, b) => orden(a.codigo, b.codigo)))
  }
  if (tasas && Object.keys(guardadasTasas).length > 0) {
    const ordenadas = Object.fromEntries(Object.entries(guardadasTasas).sort(([a], [b]) => orden(a, b)))
    await guardar(carpeta, 'cambio.json', { base: 'PEN', tasas: ordenadas, fuente: 'frankfurter', fechaConsulta: hoy })
  }
  return avisos
}
