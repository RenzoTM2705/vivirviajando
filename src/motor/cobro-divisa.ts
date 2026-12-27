import type { Cambio } from '../datos/esquema.ts'
import { RUBROS } from '../datos/rubros.ts'
import type { Costo } from './costo.ts'
import { exacto, exigirPositivo, porFactor, sumar, tasaEntre, type Importe } from './importe.ts'

export const VARIACIONES = [-0.1, -0.05, 0, 0.05, 0.1] as const

type Opciones = {
  /** Parte que se pierde al cambiar (0,02 = 2 %): nadie aplica el tipo de cambio de referencia. */
  comision?: number
  /** El alquiler se paga en la moneda del sueldo, como ocurre a menudo en Perú con el dólar. */
  alquilerEnLaMisma?: boolean
  /** Parte de los gastos fijos que se paga en la moneda del sueldo, en esa moneda. */
  fijosEnLaMisma?: number
}

/** Vivir en un lugar cobrando en otra moneda. */
export function cobroEnDivisa(
  neto: number, moneda: string, costo: Costo, tasas: Cambio['tasas'],
  { comision = 0, alquilerEnLaMisma = false, fijosEnLaMisma = 0 }: Opciones = {},
) {
  exigirPositivo('El sueldo', neto)
  if (!(comision >= 0 && comision < 1)) throw new RangeError('La comisión debe estar entre 0 y 1')
  const cambio = tasaEntre(moneda, costo.moneda, tasas)
  const fijosLocales = Math.max(0, costo.fijos - fijosEnLaMisma * cambio)
  const otros = sumar([...RUBROS.map((r) => costo.rubros[r]), exacto(fijosLocales)])
  // Lo que se paga en divisa sale antes de cambiar: solo se convierte lo que queda.
  const enDivisa = sumar([alquilerEnLaMisma ? porFactor(costo.alquiler, 1 / cambio) : exacto(0), exacto(fijosEnLaMisma)])
  const enLocal = alquilerEnLaMisma ? otros : sumar([costo.alquiler, otros])
  const minimo = (alquiler: number, local: number) => {
    if (local === 0 && neto >= alquiler) return 0
    const util = (neto - alquiler) * (1 - comision)
    return util > 0 ? local / util : Infinity
  }
  const cambioMinimo: Importe = {
    valor: minimo(enDivisa.valor, enLocal.valor),
    min: minimo(enDivisa.min, enLocal.min),
    max: minimo(enDivisa.max, enLocal.max),
  }
  return {
    cambio,
    escenarios: VARIACIONES.map((variacion) => {
      const c = cambio * (1 + variacion)
      const resto = (alquiler: number, local: number) => {
        const cambiado = neto - alquiler
        // Si falta para el alquiler no hay nada que cambiar: la comisión no puede reducir esa falta.
        return cambiado * (cambiado > 0 ? 1 - comision : 1) * c - local
      }
      const queda: Importe = {
        valor: resto(enDivisa.valor, enLocal.valor),
        min: resto(enDivisa.max, enLocal.max),
        max: resto(enDivisa.min, enLocal.min),
      }
      return { variacion, cambio: c, queda }
    }),
    /** Por debajo de este tipo de cambio el sueldo no cubre los gastos. Infinito si ni el alquiler se cubre. */
    cambioMinimo,
  }
}
