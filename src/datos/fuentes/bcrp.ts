import { z } from 'zod'
import type { Alquiler } from '../esquema.ts'
import { DISTRITOS_LIMA } from '../catalogo.ts'
import { pedirJson } from '../red.ts'

const respuesta = z.object({
  config: z.object({ series: z.array(z.object({ name: z.string() })).min(1) }),
  periods: z.array(z.object({ name: z.string(), values: z.array(z.string()) })).min(1),
})

const FIN_TRIMESTRE = ['03-31', '06-30', '09-30', '12-31']
const TITULOS = {
  venta: /^Venta de departamentos por distrito \(dólares corrientes por m2\) - (.+)$/,
  per: /^Indicador Precio de Venta\/Alquiler Anual\s+- PER - (.+)$/,
}

export function finDeTrimestre(periodo: string): string {
  const m = /^T([1-4])\.(\d{2})$/.exec(periodo)
  if (!m) throw new Error(`Periodo del BCRP desconocido: ${periodo}`)
  return `20${m[2]}-${FIN_TRIMESTRE[Number(m[1]) - 1]}`
}

/**
 * Valores por distrito y trimestre. El BCRP devuelve las series en su propio orden, no
 * en el pedido: cada columna se identifica por su nombre, que incluye unidad y distrito.
 */
export function leerSeries(datos: unknown, tipo: keyof typeof TITULOS): Map<string, Map<string, number>> {
  const { config, periods } = respuesta.parse(datos)
  const salida = new Map<string, Map<string, number>>()
  config.series.forEach(({ name }, i) => {
    const distrito = TITULOS[tipo].exec(name.trim())?.[1]
    if (!distrito) return // El distrito quedará sin dato y se avisará; los demás siguen.
    const valores = new Map<string, number>()
    for (const p of periods) {
      if (p.values.length !== config.series.length) throw new Error('El BCRP devolvió columnas de menos o de más')
      const v = Number(p.values[i])
      if (Number.isFinite(v) && v > 0) valores.set(finDeTrimestre(p.name), v) // «n.d.» se omite
    }
    salida.set(distrito, valores)
  })
  if (salida.size === 0) throw new Error(`Ninguna serie del BCRP es de tipo ${tipo}`)
  return salida
}

/** Alquiler mensual por m² = precio por m² ÷ años de alquiler (PER) ÷ 12, en el último trimestre común. */
export function deducirAlquiler(venta: Map<string, number>, per: Map<string, number>) {
  const fechaDato = [...venta.keys()].filter((f) => per.has(f)).sort().at(-1)
  if (!fechaDato) throw new Error('Sin trimestre común entre precio y PER')
  return { valor: venta.get(fechaDato)! / per.get(fechaDato)! / 12, fechaDato }
}

/** Solo dos consultas: con muchas seguidas, el BCRP deja de responder con datos. */
export async function obtenerLima(hoy: string, alFallar: (id: string, e: unknown) => void): Promise<Alquiler[]> {
  const anio = Number(hoy.slice(0, 4))
  const series = (codigos: string[]) =>
    pedirJson(`https://estadisticas.bcrp.gob.pe/estadisticas/series/api/${codigos.join('-')}/json/${anio - 2}-1/${anio}-4`)
  const venta = leerSeries(await series(DISTRITOS_LIMA.map((d) => d[2])), 'venta')
  const per = leerSeries(await series(DISTRITOS_LIMA.map((d) => d[3])), 'per')
  return DISTRITOS_LIMA.flatMap(([zona, id]): Alquiler[] => {
    try {
      const { valor, fechaDato } = deducirAlquiler(venta.get(zona) ?? new Map(), per.get(zona) ?? new Map())
      return [{
        id: `lima/${id}`, ciudad: 'Lima', zona, pais: 'PER', moneda: 'USD', unidad: 'm2',
        valor: Math.round(valor * 100) / 100,
        mide: 'Alquiler mensual por m² deducido del precio de venta anunciado y del PER',
        confianzaBase: 'baja', fuente: 'bcrp', fechaDato, fechaConsulta: hoy,
      }]
    } catch (e) {
      alFallar(`lima/${id}`, e)
      return []
    }
  })
}
