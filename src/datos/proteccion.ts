import { PAISES } from './catalogo.ts'
import type { Alquiler, Cambio, Pais, Pendientes } from './esquema.ts'
import { RUBROS } from './rubros.ts'

export const DIAS_VIGENCIA_ALQUILER = 548 // 18 meses
const DIA = 86_400_000

export const diasEntre = (desde: string, hasta: string) =>
  Math.round((Date.parse(hasta) - Date.parse(desde)) / DIA)

const cambioRelativo = (nuevo: number, previo: number) => Math.abs(nuevo / previo - 1)
const porcentaje = (n: number) => `${(n * 100).toFixed(1)} %`

export const alquilerVigente = (a: Pick<Alquiler, 'fechaDato'>, hoy: string) =>
  diasEntre(a.fechaDato, hoy) <= DIAS_VIGENCIA_ALQUILER

/** La confianza baja con la edad del dato, sin que nadie tenga que editarlo. */
export function confianza(a: Pick<Alquiler, 'fechaDato' | 'confianzaBase'>, hoy: string) {
  if (a.confianzaBase === 'baja') return 'baja'
  return a.confianzaBase === 'alta' && diasEntre(a.fechaDato, hoy) <= 365 ? 'alta' : 'media'
}

/** `salto`: el dato es anómalo solo por tamaño, y otra lectura posterior puede confirmarlo. */
export type Rechazo = { motivo: string; salto: boolean }
const no = (motivo: string, salto = false): Rechazo => ({ motivo, salto })

/**
 * Un salto real no debe quedar bloqueado: se acepta si una publicación posterior, leída al
 * menos 20 días después, repite el valor (±10 %). Releer la misma publicación no confirma nada.
 * Más del doble o menos de la mitad nunca se
 * acepta solo, porque suele indicar un cambio de unidad o de moneda.
 */
export function confirmado(
  nuevo: { valor: number; fechaDato: string },
  previo: number,
  pendiente: Pendientes[string] | undefined,
  hoy: string,
) {
  const razon = nuevo.valor / previo
  return (
    pendiente !== undefined &&
    razon >= 0.5 && razon <= 2 &&
    nuevo.fechaDato > pendiente.fechaDato &&
    diasEntre(pendiente.fechaConsulta, hoy) >= 20 &&
    cambioRelativo(nuevo.valor, pendiente.valor) <= 0.1
  )
}

/** Límites absolutos: descartan cambios de unidad aunque no haya un valor previo. */
const LIMITES = { m2: [2, 100], vivienda: [100, 15_000] } as const

/** Lima se publica en dólares; el resto, en la moneda de su país. */
const monedaEsperada = (a: Alquiler) => (a.unidad === 'm2' ? 'USD' : PAISES[a.pais]?.[1])

export function problemaAlquiler(a: Alquiler, hoy: string): string | null {
  if (a.moneda !== monedaEsperada(a)) return `moneda inesperada (${a.moneda})`
  const [min, max] = LIMITES[a.unidad]
  if (a.valor < min || a.valor > max) return `importe imposible (${a.valor})`
  if (diasEntre(a.fechaDato, hoy) < 0) return `fecha futura (${a.fechaDato})`
  return null
}

export function rechazoAlquiler(nuevo: Alquiler, previo: Alquiler | undefined, hoy: string): Rechazo | null {
  const problema = problemaAlquiler(nuevo, hoy)
  if (problema) return no(problema)
  if (!alquilerVigente(nuevo, hoy)) return no(`dato vencido (${nuevo.fechaDato})`)
  if (!previo) return null
  if (nuevo.moneda !== previo.moneda || nuevo.unidad !== previo.unidad) return no('cambió la moneda o la unidad')
  if (nuevo.fechaDato < previo.fechaDato) return no(`más antiguo que el guardado (${previo.fechaDato})`)
  const salto = cambioRelativo(nuevo.valor, previo.valor)
  return salto > 0.25 ? no(`salto del ${porcentaje(salto)}`, true) : null
}

type Tasa = Cambio['tasas'][string]

export function rechazoTasa(nueva: Tasa, previa: Tasa | undefined, hoy: string): Rechazo | null {
  // Algunas fuentes fechan la tasa en el siguiente día hábil.
  if (diasEntre(hoy, nueva.fechaDato) > 4) return no(`fecha futura (${nueva.fechaDato})`)
  if (diasEntre(nueva.fechaDato, hoy) > 45) return no(`tasa antigua (${nueva.fechaDato})`)
  if (!previa) return null
  if (nueva.fechaDato < previa.fechaDato) return no(`más antigua que la guardada (${previa.fechaDato})`)
  const tope = diasEntre(previa.fechaDato, nueva.fechaDato) <= 7 ? 0.1 : 0.25
  const salto = cambioRelativo(nueva.valor, previa.valor)
  return salto > tope ? no(`salto del ${porcentaje(salto)}`, true) : null
}

/**
 * Nivel de precios frente a Estados Unidos, rubro por rubro. En los datos de 2026 va
 * de 0,08 (educación en México) a 1,41 (alimentos en Santa Lucía).
 */
export function problemaPais(p: Pais, tasas: Cambio['tasas']): string | null {
  if (p.moneda !== PAISES[p.codigo]?.[1]) return `moneda inesperada (${p.moneda})`
  const tasa = p.moneda === 'PEN' ? 1 : tasas[p.moneda]?.valor
  const usd = tasas.USD?.valor
  if (!tasa || !usd) return `sin tipo de cambio de ${p.moneda}`
  for (const r of RUBROS) {
    const nivel = (p.ppp[r] * p.ajuste) / (tasa / usd)
    if (nivel < 0.03 || nivel > 3) return `nivel de precios imposible en ${r} (${nivel.toFixed(2)})`
  }
  return null
}

/** El Banco Mundial publica cada año con cierto retraso; más de dos años indica un bloqueo. */
export const ajusteAtrasado = (anioAjuste: number, hoy: string) => Number(hoy.slice(0, 4)) - anioAjuste > 2

/** El año base no cambia, así que sus precios apenas deben moverse; el ajuste sí avanza cada año. */
export function rechazoPais(nuevo: Pais, previo: Pais | undefined): string | null {
  if (!previo) return null
  if (nuevo.anioPpp === previo.anioPpp) {
    for (const r of RUBROS) {
      const s = cambioRelativo(nuevo.ppp[r], previo.ppp[r])
      if (s > 0.25) return `salto del ${porcentaje(s)} en ${r}`
    }
  }
  const s = cambioRelativo(nuevo.ajuste, previo.ajuste)
  // Con inflación muy alta el ajuste sube mucho de verdad: Surinam, un 46 % entre 2022 y 2023.
  const tope = nuevo.anioAjuste > previo.anioAjuste ? 0.75 : 0.25
  return s > tope ? `salto del ${porcentaje(s)} en el ajuste` : null
}
