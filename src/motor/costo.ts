import type { Alquiler, Cambio, Pais } from '../datos/esquema.ts'
import { RUBROS, type Rubro } from '../datos/rubros.ts'
import { alquilerVigente, confianza } from '../datos/proteccion.ts'
import type { Gastos, Perfil } from './canasta.ts'
import { conMargen, exacto, exigirPositivo, porFactor, sumar, tasaEntre, type Importe } from './importe.ts'

/** SUPUESTOS de producto, no mediciones: cuánto puede desviarse cada tipo de dato. */
export const MARGEN_ALQUILER = { alta: 0.1, media: 0.15, baja: 0.25 } as const
export const MARGEN_PRECIOS = 0.1
/** Superficie de partida cuando la fuente da el precio por m². La persona puede cambiarla. */
export const METROS: Record<Perfil, number> = { sola: 45, pareja: 60 }

/**
 * Alquiler mensual en la moneda del país. Devuelve `null` si el dato venció:
 * entonces hay que pedirlo a la persona.
 */
export function estimarAlquiler(
  a: Alquiler, pais: Pais, metros: number, tasas: Cambio['tasas'], hoy: string,
): Importe | null {
  if (a.pais !== pais.codigo) throw new Error(`${a.id} no está en ${pais.codigo}`)
  if (a.unidad === 'm2') exigirPositivo('La superficie', metros)
  if (!alquilerVigente(a, hoy)) return null
  const mensual = a.unidad === 'm2' ? a.valor * metros : a.valor
  return conMargen(mensual * tasaEntre(a.moneda, pais.moneda, tasas), MARGEN_ALQUILER[confianza(a, hoy)])
}

export type Costo = {
  moneda: string
  alquiler: Importe
  rubros: Record<Rubro, Importe>
  /** Gastos que cuestan lo mismo en cualquier lugar, como un préstamo o una suscripción. */
  fijos: number
  total: Importe
  /** Lo que cuesta aquí, sin alquiler, lo que en Lima se compra con un sol. */
  nivel: Importe
}

export type SinCambio = {
  /** Rubros que se siguen pagando igual en soles: solo cambian de moneda. */
  iguales?: readonly Rubro[]
  /** Gastos fijos aparte de los rubros, en soles. */
  fijos?: number
  /** Lo que la persona dice que pagará allá, en la moneda del destino. Sustituye al estimado. */
  propios?: Partial<Record<Rubro, number>>
}

/** Cuánto cuesta en `destino` lo que en Lima cuesta `gastos` (en soles). */
export function calcularCosto(
  gastos: Gastos, alquiler: Importe, destino: Pais, peru: Pais,
  { iguales = [], fijos = 0, propios = {}, tasas = {} }: SinCambio & { tasas?: Cambio['tasas'] } = {},
): Costo {
  if (peru.codigo !== 'PER') throw new Error('La referencia de precios debe ser Perú')
  if (destino.anioPpp !== peru.anioPpp || destino.anioAjuste !== peru.anioAjuste) {
    throw new Error(`${destino.codigo} y Perú son de años distintos`)
  }
  // Cero vale: hay quien no paga alquiler.
  const { min, valor, max } = alquiler
  if (![min, valor, max].every(Number.isFinite) || min < 0 || min > valor || valor > max) {
    throw new RangeError('Alquiler no válido')
  }
  if (!Number.isFinite(fijos) || fijos < 0) throw new RangeError('Gasto fijo no válido')
  const enPeru = destino.codigo === 'PER'
  // Sin nada fijo no hace falta el tipo de cambio.
  const porSol = iguales.length || fijos ? tasaEntre('PEN', destino.moneda, tasas) : 1
  const factor = (r: Rubro) => (destino.ppp[r] * destino.ajuste) / (peru.ppp[r] * peru.ajuste)
  const rubros = Object.fromEntries(
    RUBROS.map((r) => {
      if (gastos[r] < 0 || !Number.isFinite(gastos[r])) throw new RangeError(`Gasto no válido en ${r}`)
      if (enPeru) return [r, exacto(gastos[r])]
      if (iguales.includes(r)) return [r, exacto(gastos[r] * porSol)]
      const propio = propios[r]
      if (propio !== undefined) {
        if (propio < 0 || !Number.isFinite(propio)) throw new RangeError(`Gasto no válido en ${r}`)
        return [r, exacto(propio)]
      }
      return [r, conMargen(gastos[r] * factor(r), MARGEN_PRECIOS)]
    }),
  ) as Record<Rubro, Importe>
  const enLima = RUBROS.reduce((s, r) => s + gastos[r], 0)
  // Lo que sobra se gasta a precios de allá, aunque un gasto esté marcado como fijo.
  // Se pondera con los gastos de la persona; si no indicó ninguno, todos los rubros pesan igual.
  const nivel =
    enLima > 0
      ? RUBROS.reduce((s, r) => s + gastos[r] * factor(r), 0) / enLima
      : RUBROS.reduce((s, r) => s + factor(r), 0) / RUBROS.length
  return {
    moneda: destino.moneda,
    alquiler,
    rubros,
    fijos: fijos * porSol,
    total: sumar([alquiler, ...Object.values(rubros), exacto(fijos * porSol)]),
    nivel: enPeru ? exacto(1) : conMargen(nivel, MARGEN_PRECIOS),
  }
}

/** El mismo costo en otra moneda, solo para mostrarlo. */
export function costoEn(moneda: string, c: Costo, tasas: Cambio['tasas']): Costo {
  const f = tasaEntre(c.moneda, moneda, tasas)
  return {
    moneda,
    alquiler: porFactor(c.alquiler, f),
    rubros: Object.fromEntries(RUBROS.map((r) => [r, porFactor(c.rubros[r], f)])) as Costo['rubros'],
    fijos: c.fijos * f,
    total: porFactor(c.total, f),
    nivel: porFactor(c.nivel, f),
  }
}
