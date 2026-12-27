import { exigirPositivo } from './importe.ts'

type Reglas = {
  uit: number
  /** [hasta cuántas UIT, tasa], sobre lo que supera la deducción. */
  tramos: readonly (readonly [number, number])[]
  deduccionUit: number
  onp: number
  afpAporte: number
  afpPrima: number
  /** La prima solo se cobra hasta esta remuneración. La SBS la ajusta cada trimestre; aquí se usa una por año (menos de S/ 1 al mes de diferencia). */
  topePrima: number
}

/**
 * Reglas por año. Sin reglas confirmadas para el año en curso, la calculadora se desactiva.
 * Para 2027 falta el decreto de la UIT; la prima de AFP bajará a 1,12 %.
 */
export const REGLAS: Record<number, Reglas> = {
  2026: {
    uit: 5500,
    tramos: [[5, 0.08], [20, 0.14], [35, 0.17], [45, 0.2], [Infinity, 0.3]],
    deduccionUit: 7,
    onp: 0.13,
    afpAporte: 0.1,
    afpPrima: 0.0137,
    topePrima: 12_732.7,
  },
}

/** Dos gratificaciones al año, cada una con la bonificación extraordinaria del 9 % (EsSalud). */
const SUELDOS_EXTRA = 2 * 1.09

export function impuestoAnual(ingresoAnual: number, r: Reglas): number {
  const base = Math.max(0, ingresoAnual - r.deduccionUit * r.uit)
  let impuesto = 0
  let desde = 0
  for (const [hasta, tasa] of r.tramos) {
    impuesto += Math.max(0, Math.min(base, hasta * r.uit) - desde * r.uit) * tasa
    if (base <= hasta * r.uit) break
    desde = hasta
  }
  return impuesto
}

/** Comisión sobre el sueldo de cada AFP en 2026. Fuente secundaria: contable.app, que cita a la SBS. */
export const COMISIONES_AFP = { Habitat: 0.0147, Integra: 0.0155, Prima: 0.016, Profuturo: 0.0169 } as const

/** `comisionSueldo` solo se aplica en AFP con comisión sobre el sueldo; con comisión sobre el saldo es 0. */
export type Pension = { tipo: 'onp' } | { tipo: 'afp'; comisionSueldo: number }

/**
 * Neto aproximado de un trabajador en planilla del régimen general, con 12 meses trabajados.
 * Reparte el impuesto anual en doce partes; la retención real varía de un mes a otro.
 */
export function sueldoNetoPeru(bruto: number, pension: Pension, hoy: string) {
  exigirPositivo('El sueldo bruto', bruto)
  const r = REGLAS[Number(hoy.slice(0, 4))]
  if (!r) return null
  if (pension.tipo === 'afp' && !(pension.comisionSueldo >= 0 && pension.comisionSueldo < 0.05)) {
    throw new RangeError('La comisión de la AFP debe estar entre 0 y 5 %')
  }
  const descuentoPension =
    pension.tipo === 'onp'
      ? bruto * r.onp
      : bruto * (r.afpAporte + pension.comisionSueldo) + Math.min(bruto, r.topePrima) * r.afpPrima
  // Las gratificaciones y su bonificación pagan impuesto, pero no pensión.
  const impuestoMensual = impuestoAnual(bruto * (12 + SUELDOS_EXTRA), r) / 12
  const netoMensual = bruto - descuentoPension - impuestoMensual
  return {
    descuentoPension,
    impuestoMensual,
    netoMensual,
    /** Repartiendo las gratificaciones entre los doce meses. */
    netoPromedio: netoMensual + (bruto * SUELDOS_EXTRA) / 12,
  }
}
