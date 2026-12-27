import type { Cambio } from '../datos/esquema.ts'
import { RUBROS, type Rubro } from '../datos/rubros.ts'
import { costoEn, type Costo } from './costo.ts'
import { exigirPositivo, type Importe } from './importe.ts'

/** `no-cubre`: con ese sueldo no se pagan los gastos del destino, aunque el margen lo acerque a «parecido». */
export type Veredicto = 'mejor' | 'parecido' | 'peor' | 'no-cubre'

/**
 * Sueldos netos al mes, cada uno en la moneda de su lugar y ambos con la misma base: el total
 * del año entre doce. En Perú es `netoPromedio`; fuera, `promedioMensual`.
 */
export type Entrada = { netoOrigen: number; netoDestino?: number; origen: Costo; destino: Costo }

const queda = (neto: number, c: Costo): Importe => ({
  valor: neto - c.total.valor, min: neto - c.total.max, max: neto - c.total.min,
})

/** Un sueldo repartido en varias pagas al año, llevado a doce meses. */
export const promedioMensual = (neto: number, pagas: number) => (neto * pagas) / 12

export function comparar({ netoOrigen, netoDestino, origen, destino }: Entrada) {
  exigirPositivo('El sueldo de origen', netoOrigen)
  const quedaOrigen = queda(netoOrigen, origen)
  // Vivir igual: pagar los mismos gastos y que lo que sobra compre lo mismo que hoy.
  // Si hoy falta dinero, esa falta no se traslada: como mínimo hay que cubrir el destino.
  const sobra = (q: number) => Math.max(0, q)
  const sueldoParaVivirIgual: Importe = {
    valor: destino.total.valor + (sobra(quedaOrigen.valor) * destino.nivel.valor) / origen.nivel.valor,
    min: destino.total.min + (sobra(quedaOrigen.min) * destino.nivel.min) / origen.nivel.max,
    max: destino.total.max + (sobra(quedaOrigen.max) * destino.nivel.max) / origen.nivel.min,
  }
  const base = { quedaOrigen, sueldoParaVivirIgual }
  if (netoDestino === undefined) return { ...base, quedaDestino: null, veredicto: null }

  exigirPositivo('El sueldo de destino', netoDestino)
  const quedaDestino = queda(netoDestino, destino)
  const veredicto: Veredicto =
    quedaDestino.valor < 0 ? 'no-cubre' :
    netoDestino > sueldoParaVivirIgual.max ? 'mejor' : netoDestino < sueldoParaVivirIgual.min ? 'peor' : 'parecido'
  return { ...base, quedaDestino, veredicto }
}

/** Diferencia de cada gasto (destino − origen) en la moneda de origen, de mayor a menor. */
export function gastosQueMasCambian(origen: Costo, destino: Costo, tasas: Cambio['tasas']) {
  const d = costoEn(origen.moneda, destino, tasas)
  const filas: { concepto: Rubro | 'alquiler'; diferencia: number }[] = [
    { concepto: 'alquiler', diferencia: d.alquiler.valor - origen.alquiler.valor },
    ...RUBROS.map((r) => ({ concepto: r, diferencia: d.rubros[r].valor - origen.rubros[r].valor })),
  ]
  return filas.sort((a, b) => Math.abs(b.diferencia) - Math.abs(a.diferencia))
}
