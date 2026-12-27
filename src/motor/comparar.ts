import { RUBROS, type Cambio, type Rubro } from '../datos/esquema.ts'
import { costoEn, type Costo } from './costo.ts'
import { exigirPositivo, type Importe } from './importe.ts'

export type Veredicto = 'mejor' | 'parecido' | 'peor'

/** Sueldos netos al mes, cada uno en la moneda de su lugar. */
export type Entrada = { netoOrigen: number; netoDestino?: number; origen: Costo; destino: Costo }

const queda = (neto: number, c: Costo): Importe => ({
  valor: neto - c.total.valor, min: neto - c.total.max, max: neto - c.total.min,
})

/** Un sueldo repartido en varias pagas al año, llevado a doce meses. */
export const promedioMensual = (neto: number, pagas: number) => (neto * pagas) / 12

export function comparar({ netoOrigen, netoDestino, origen, destino }: Entrada) {
  exigirPositivo('El sueldo de origen', netoOrigen)
  const quedaOrigen = queda(netoOrigen, origen)
  // Vivir igual: pagar los mismos gastos y que lo que sobra (o falta) compre lo mismo que hoy.
  const extremos = [quedaOrigen.min, quedaOrigen.max].flatMap((q) =>
    [destino.nivel.min / origen.nivel.max, destino.nivel.max / origen.nivel.min].map((k) => q * k),
  )
  const sueldoParaVivirIgual: Importe = {
    valor: destino.total.valor + (quedaOrigen.valor * destino.nivel.valor) / origen.nivel.valor,
    min: destino.total.min + Math.min(...extremos),
    max: destino.total.max + Math.max(...extremos),
  }
  const base = { quedaOrigen, sueldoParaVivirIgual }
  if (netoDestino === undefined) return { ...base, quedaDestino: null, veredicto: null }

  exigirPositivo('El sueldo de destino', netoDestino)
  const veredicto: Veredicto =
    netoDestino > sueldoParaVivirIgual.max ? 'mejor' : netoDestino < sueldoParaVivirIgual.min ? 'peor' : 'parecido'
  return { ...base, quedaDestino: queda(netoDestino, destino), veredicto }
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
