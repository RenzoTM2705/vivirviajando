import type { Alquiler, Cambio } from './esquema.ts'

export const DIAS_VIGENCIA_ALQUILER = 548 // 18 meses
const SALTO_ALQUILER = 0.25
const DIA = 86_400_000

export const diasEntre = (desde: string, hasta: string) =>
  Math.round((Date.parse(hasta) - Date.parse(desde)) / DIA)

export const alquilerVigente = (a: Pick<Alquiler, 'fechaDato'>, hoy: string) =>
  diasEntre(a.fechaDato, hoy) <= DIAS_VIGENCIA_ALQUILER

/** La confianza baja con la edad del dato, sin que nadie tenga que editarlo. */
export function confianza(a: Pick<Alquiler, 'fechaDato' | 'confianzaBase'>, hoy: string) {
  if (a.confianzaBase === 'baja') return 'baja'
  return a.confianzaBase === 'alta' && diasEntre(a.fechaDato, hoy) <= 365 ? 'alta' : 'media'
}

/** Devuelve el motivo del rechazo, o `null` si el dato nuevo puede sustituir al anterior. */
export function rechazoAlquiler(nuevo: Alquiler, previo: Alquiler | undefined, hoy: string): string | null {
  if (diasEntre(nuevo.fechaDato, hoy) < 0) return `fecha futura (${nuevo.fechaDato})`
  if (!alquilerVigente(nuevo, hoy)) return `dato vencido (${nuevo.fechaDato})`
  if (!previo) return null
  if (nuevo.moneda !== previo.moneda || nuevo.unidad !== previo.unidad) return 'cambió la moneda o la unidad'
  if (nuevo.fechaDato < previo.fechaDato) return `más antiguo que el guardado (${previo.fechaDato})`
  // Si el guardado ya venció no sirve como referencia: se acepta el nuevo.
  if (!alquilerVigente(previo, hoy)) return null
  const salto = Math.abs(nuevo.valor / previo.valor - 1)
  return salto > SALTO_ALQUILER ? `salto del ${(salto * 100).toFixed(1)} %` : null
}

type Tasa = Cambio['tasas'][string]

export function rechazoTasa(nueva: Tasa, previa: Tasa | undefined, hoy: string): string | null {
  // Algunas fuentes fechan la tasa en el siguiente día hábil.
  if (diasEntre(hoy, nueva.fechaDato) > 4) return `fecha futura (${nueva.fechaDato})`
  if (diasEntre(nueva.fechaDato, hoy) > 45) return `tasa antigua (${nueva.fechaDato})`
  if (!previa) return null
  if (nueva.fechaDato < previa.fechaDato) return `más antigua que la guardada (${previa.fechaDato})`
  const dias = diasEntre(previa.fechaDato, nueva.fechaDato)
  if (dias > 90) return null
  const tope = dias <= 7 ? 0.1 : 0.25
  const salto = Math.abs(nueva.valor / previa.valor - 1)
  return salto > tope ? `salto del ${(salto * 100).toFixed(1)} %` : null
}
