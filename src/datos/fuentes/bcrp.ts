import { z } from 'zod'
import type { Alquiler } from '../esquema.ts'
import { DISTRITOS_LIMA } from '../catalogo.ts'
import { enGrupos, pedirJson } from '../red.ts'

const respuesta = z.object({
  config: z.object({ series: z.array(z.object({ name: z.string() })).length(1) }),
  periods: z.array(z.object({ name: z.string(), values: z.array(z.string()).length(1) })).min(1),
})

const FIN_TRIMESTRE = ['03-31', '06-30', '09-30', '12-31']

export function finDeTrimestre(periodo: string): string {
  const m = /^T([1-4])\.(\d{2})$/.exec(periodo)
  if (!m) throw new Error(`Periodo del BCRP desconocido: ${periodo}`)
  return `20${m[2]}-${FIN_TRIMESTRE[Number(m[1]) - 1]}`
}

/**
 * Se pide una serie por consulta: con varias, el BCRP las devuelve en otro orden.
 * El nombre se comprueba para no asignar un distrito equivocado.
 */
export function leerSerie(datos: unknown, distrito: string, tipo: 'venta' | 'per'): Map<string, number> {
  const d = respuesta.parse(datos)
  const nombre = d.config.series[0]!.name
  if (!nombre.includes(distrito)) throw new Error(`La serie «${nombre}» no es de ${distrito}`)
  if (/PER/.test(nombre) !== (tipo === 'per')) throw new Error(`La serie «${nombre}» no es de tipo ${tipo}`)
  const salida = new Map<string, number>()
  for (const p of d.periods) {
    const v = Number(p.values[0])
    if (Number.isFinite(v) && v > 0) salida.set(finDeTrimestre(p.name), v) // «n.d.» se omite
  }
  return salida
}

/** Alquiler mensual por m² = precio por m² ÷ años de alquiler (PER) ÷ 12, en el último trimestre común. */
export function deducirAlquiler(venta: Map<string, number>, per: Map<string, number>) {
  const fechaDato = [...venta.keys()].filter((f) => per.has(f)).sort().at(-1)
  if (!fechaDato) throw new Error('Sin trimestre común entre precio y PER')
  return { valor: venta.get(fechaDato)! / per.get(fechaDato)! / 12, fechaDato }
}

export async function obtenerLima(hoy: string, alFallar: (id: string, e: unknown) => void): Promise<Alquiler[]> {
  const anio = Number(hoy.slice(0, 4))
  const serie = (c: string) =>
    pedirJson(`https://estadisticas.bcrp.gob.pe/estadisticas/series/api/${c}/json/${anio - 2}-1/${anio}-4`)
  const filas = await enGrupos(DISTRITOS_LIMA, 4, async ([zona, id, cVenta, cPer]): Promise<Alquiler | null> => {
    try {
      const [v, p] = await Promise.all([serie(cVenta), serie(cPer)])
      const { valor, fechaDato } = deducirAlquiler(leerSerie(v, zona, 'venta'), leerSerie(p, zona, 'per'))
      return {
        id: `lima/${id}`, ciudad: 'Lima', zona, pais: 'PER', moneda: 'USD', unidad: 'm2',
        valor: Math.round(valor * 100) / 100,
        mide: 'Alquiler mensual por m² deducido del precio de venta anunciado y del PER',
        confianzaBase: 'baja', fuente: 'bcrp', fechaDato, fechaConsulta: hoy,
      }
    } catch (e) {
      alFallar(`lima/${id}`, e)
      return null
    }
  })
  return filas.filter((f) => f !== null)
}
