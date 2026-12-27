import type { Cambio } from '../datos/esquema.ts'
import type { Costo } from './costo.ts'
import { exigirPositivo, tasaEntre } from './importe.ts'

export const VARIACIONES = [-0.1, -0.05, 0, 0.05, 0.1] as const

/**
 * Vivir en un lugar cobrando en otra moneda. `comision` es la parte que se pierde al
 * cambiar (0,02 = 2 %): bancos y plataformas no aplican el tipo de cambio de referencia.
 */
export function cobroEnDivisa(neto: number, moneda: string, costo: Costo, tasas: Cambio['tasas'], comision = 0) {
  exigirPositivo('El sueldo', neto)
  if (!(comision >= 0 && comision < 1)) throw new RangeError('La comisión debe estar entre 0 y 1')
  const util = neto * (1 - comision)
  const cambio = tasaEntre(moneda, costo.moneda, tasas)
  return {
    cambio,
    escenarios: VARIACIONES.map((variacion) => {
      const ingreso = util * cambio * (1 + variacion)
      return { variacion, cambio: cambio * (1 + variacion), ingreso, queda: ingreso - costo.total.valor }
    }),
    /** Por debajo de este tipo de cambio, el sueldo deja de cubrir los gastos. */
    cambioMinimo: costo.total.valor / util,
  }
}
