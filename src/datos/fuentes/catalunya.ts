import { z } from 'zod'
import type { Alquiler } from '../esquema.ts'
import { pedirJson } from '../red.ts'

const fila = z.object({
  codi_territorial: z.literal('08019'),
  any: z.coerce.number().int(),
  periode: z.string(),
  renda: z.coerce.number().positive(),
})

/** Solo trimestres sueltos: el conjunto también trae acumulados como «gener-juny». */
const TRIMESTRES: Record<string, string> = {
  'gener-març': '03-31',
  'abril-juny': '06-30',
  'juliol-setembre': '09-30',
  'octubre-desembre': '12-31',
}

export function leerBarcelona(datos: unknown, hoy: string): Alquiler {
  const filas = z
    .array(z.unknown())
    .parse(datos)
    .flatMap((f) => fila.safeParse(f).data ?? [])
    .flatMap((f) => {
      const fin = TRIMESTRES[f.periode]
      return fin ? [{ fechaDato: `${f.any}-${fin}`, valor: f.renda }] : []
    })
    .sort((a, b) => a.fechaDato.localeCompare(b.fechaDato))
  const u = filas.at(-1)
  if (!u) throw new Error('Sin trimestres de Barcelona')
  return {
    id: 'barcelona', ciudad: 'Barcelona', pais: 'ESP', moneda: 'EUR', unidad: 'vivienda', ...u,
    mide: 'Alquiler medio de los contratos firmados en el trimestre, de cualquier tamaño',
    confianzaBase: 'alta', fuente: 'catalunya', fechaConsulta: hoy,
  }
}

export async function obtenerBarcelona(hoy: string) {
  const q = new URLSearchParams({ codi_territorial: '08019', $order: 'any DESC', $limit: '40' })
  return leerBarcelona(await pedirJson(`https://analisi.transparenciacatalunya.cat/resource/qww9-bvhh.json?${q}`), hoy)
}
