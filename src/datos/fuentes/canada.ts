import { z } from 'zod'
import type { Alquiler } from '../esquema.ts'
import { AREAS_CANADA } from '../catalogo.ts'
import { pedirJson } from '../red.ts'

const API = 'https://www150.statcan.gc.ca/t1/wds/rest'
const TABLA = 34100133
const dimension = z.object({
  dimensionNameEn: z.string(),
  member: z.array(z.object({ memberId: z.number(), memberNameEn: z.string() })),
})
const metadatos = z.tuple([z.object({ object: z.object({ dimension: z.array(dimension).length(3) }) })])
const datosSerie = z.object({
  status: z.literal('SUCCESS'),
  object: z.object({
    coordinate: z.string(),
    vectorDataPoint: z.array(z.object({ refPerRaw: z.iso.date(), value: z.number().nullable() })),
  }),
})

/** Edificios de apartamentos de seis viviendas o más (4), un dormitorio (2). */
const coordenada = (area: number) => `${area}.4.2.0.0.0.0.0.0.0`

/** Los códigos de la tabla son posiciones: se comprueba que sigan significando lo mismo. */
export function comprobarCodigos(meta: unknown) {
  const [geo, edificio, tipo] = metadatos.parse(meta)[0].object.dimension
  const nombre = (d: z.infer<typeof dimension>, id: number) =>
    d.member.find((m) => m.memberId === id)?.memberNameEn ?? ''
  if (!/^Apartment structures of six units/.test(nombre(edificio!, 4))) throw new Error('Cambió el tipo de edificio')
  if (!/^One bedroom/.test(nombre(tipo!, 2))) throw new Error('Cambió el tipo de vivienda')
  for (const [, , area, esperado] of AREAS_CANADA) {
    if (!nombre(geo!, area).startsWith(esperado)) throw new Error(`Cambió el código de ${esperado}`)
  }
}

export function leerCanada(datos: unknown, hoy: string, alFallar: (id: string, e: unknown) => void): Alquiler[] {
  const series = z.array(z.unknown()).parse(datos).flatMap((s) => datosSerie.safeParse(s).data ?? [])
  return AREAS_CANADA.flatMap(([ciudad, id, area]): Alquiler[] => {
    const puntos = series.find((s) => s.object.coordinate === coordenada(area))?.object.vectorDataPoint ?? []
    const u = puntos.filter((p) => p.value !== null && p.value > 0).sort((a, b) => a.refPerRaw.localeCompare(b.refPerRaw)).at(-1)
    if (!u) {
      alFallar(id, new Error('Sin importe publicado'))
      return []
    }
    return [{
      id, ciudad, pais: 'CAN', moneda: 'CAD', unidad: 'vivienda', valor: u.value!, fechaDato: u.refPerRaw,
      mide: 'Alquiler medio de un apartamento de un dormitorio en edificios de seis viviendas o más',
      confianzaBase: 'alta', fuente: 'statcan', fechaConsulta: hoy,
    }]
  })
}

export async function obtenerCanada(hoy: string, alFallar: (id: string, e: unknown) => void) {
  comprobarCodigos(await pedirJson(`${API}/getCubeMetadata`, { cuerpo: [{ productId: TABLA }] }))
  const cuerpo = AREAS_CANADA.map(([, , area]) => ({ productId: TABLA, coordinate: coordenada(area), latestN: 3 }))
  return leerCanada(await pedirJson(`${API}/getDataFromCubePidCoordAndLatestNPeriods`, { cuerpo }), hoy, alFallar)
}
