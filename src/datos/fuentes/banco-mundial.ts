import { z } from 'zod'
import { PAISES, SERIES_ICP } from '../catalogo.ts'
import { RUBROS, type Pais, type Rubro } from '../esquema.ts'
import { ajusteAtrasado } from '../proteccion.ts'
import { enGrupos, pedirJson } from '../red.ts'

const ANIO_BASE = 2021
const API = 'https://api.worldbank.org/v2'

const respuestaIcp = z.object({
  pages: z.literal(1),
  source: z.object({
    data: z.array(
      z.object({
        variable: z.array(z.object({ concept: z.string(), id: z.string() })),
        value: z.number().nullable(),
      }),
    ),
  }),
})
const respuestaAjuste = z.tuple([
  z.object({ pages: z.literal(1) }),
  z.array(z.object({ countryiso3code: z.string(), date: z.coerce.number().int(), value: z.number().nullable() })),
])

export function leerIcp(datos: unknown, serie: string): Map<string, number> {
  const salida = new Map<string, number>()
  for (const f of respuestaIcp.parse(datos).source.data) {
    const de = (c: string) => f.variable.find((v) => v.concept === c)?.id
    if (de('Series') !== serie) throw new Error(`Se pidió la serie ${serie} y llegó ${de('Series')}`)
    const pais = de('Country')
    if (pais && f.value) salida.set(pais, f.value)
  }
  return salida
}

/**
 * Último año en que están todos los países pedidos, para compararlos en el mismo año.
 * Mientras un año nuevo esté incompleto se sigue usando el anterior.
 */
export function leerAjuste(datos: unknown, codigos: readonly string[]) {
  const filas = respuestaAjuste.parse(datos)[1].filter((f) => f.value)
  const valor = (p: string, a: number) => filas.find((f) => f.countryiso3code === p && f.date === a)?.value
  const anio = [...new Set(filas.map((f) => f.date))]
    .sort((a, b) => b - a)
    .find((a) => a >= ANIO_BASE && codigos.every((c) => valor(c, a)))
  if (!anio) throw new Error('Ningún año tiene datos de todos los países')
  const ajuste = new Map<string, number>()
  for (const p of new Set(filas.map((f) => f.countryiso3code))) {
    const base = valor(p, ANIO_BASE)
    const ultimo = valor(p, anio)
    if (base && ultimo) ajuste.set(p, ultimo / base)
  }
  const siguiente = codigos.filter((c) => !valor(c, anio + 1))
  return { anio, ajuste, faltanEnElSiguiente: siguiente }
}

export async function obtenerPaises(hoy: string, alFallar: (id: string, e: unknown) => void): Promise<Pais[]> {
  const codigos = Object.keys(PAISES)
  const lista = codigos.join(';')
  const [icp, crudo] = await Promise.all([
    enGrupos(RUBROS, 4, async (r): Promise<[Rubro, Map<string, number>]> => {
      const s = SERIES_ICP[r]
      const url = `${API}/sources/90/country/${lista}/series/${s}/classification/PPPGlob/time/YR${ANIO_BASE}/data?format=json&per_page=500`
      return [r, leerIcp(await pedirJson(url), s)]
    }),
    pedirJson(`${API}/country/${lista}/indicator/PA.NUS.PRVT.PP?format=json&date=${ANIO_BASE}:${hoy.slice(0, 4)}&per_page=2000`),
  ])
  const { anio, ajuste, faltanEnElSiguiente } = leerAjuste(crudo, codigos)
  if (ajusteAtrasado(anio, hoy)) {
    alFallar('bancoMundial', `precios detenidos en ${anio}; en ${anio + 1} faltan ${faltanEnElSiguiente.join(', ')}`)
  }
  return codigos.flatMap((codigo): Pais[] => {
    const [nombre, moneda] = PAISES[codigo]!
    const faltan = icp.filter(([, m]) => !m.has(codigo)).map(([r]) => r)
    if (faltan.length > 0 || !ajuste.has(codigo)) {
      alFallar(codigo, new Error(`Faltan datos: ${[...faltan, ...(ajuste.has(codigo) ? [] : ['ajuste'])].join(', ')}`))
      return []
    }
    return [{
      codigo, nombre, moneda,
      ppp: Object.fromEntries(icp.map(([r, m]) => [r, m.get(codigo)!])) as Record<Rubro, number>,
      anioPpp: ANIO_BASE, ajuste: ajuste.get(codigo)!, anioAjuste: anio,
      fuente: 'bancoMundial', fechaConsulta: hoy,
    }]
  })
}
