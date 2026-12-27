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
 * Alquiler mensual en la moneda del país. Devuelve `null` si el dato venció: la ciudad pasa
 * a país estimado y hay que pedir el alquiler a la persona.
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
  total: Importe
  /** Lo que cuesta aquí, sin alquiler, lo que en Lima se compra con un sol. */
  nivel: Importe
}

/** Cuánto cuesta en `destino` lo que en Lima cuesta `gastos` (en soles). */
export function calcularCosto(gastos: Gastos, alquiler: Importe, destino: Pais, peru: Pais): Costo {
  if (peru.codigo !== 'PER') throw new Error('La referencia de precios debe ser Perú')
  if (destino.anioPpp !== peru.anioPpp || destino.anioAjuste !== peru.anioAjuste) {
    throw new Error(`${destino.codigo} y Perú son de años distintos`)
  }
  // Cero vale: hay quien no paga alquiler.
  const { min, valor, max } = alquiler
  if (![min, valor, max].every(Number.isFinite) || min < 0 || min > valor || valor > max) {
    throw new RangeError('Alquiler no válido')
  }
  const enPeru = destino.codigo === 'PER'
  const factor = (r: Rubro) => (destino.ppp[r] * destino.ajuste) / (peru.ppp[r] * peru.ajuste)
  const rubros = Object.fromEntries(
    RUBROS.map((r) => {
      if (gastos[r] < 0 || !Number.isFinite(gastos[r])) throw new RangeError(`Gasto no válido en ${r}`)
      if (enPeru) return [r, exacto(gastos[r])]
      return [r, conMargen(gastos[r] * factor(r), MARGEN_PRECIOS)]
    }),
  ) as Record<Rubro, Importe>
  const enLima = RUBROS.reduce((s, r) => s + gastos[r], 0)
  // Se pondera con los gastos de la persona; si no indicó ninguno, todos los rubros pesan igual.
  const nivel =
    enLima > 0
      ? RUBROS.reduce((s, r) => s + gastos[r] * factor(r), 0) / enLima
      : RUBROS.reduce((s, r) => s + factor(r), 0) / RUBROS.length
  return {
    moneda: destino.moneda,
    alquiler,
    rubros,
    total: sumar([alquiler, ...Object.values(rubros)]),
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
    total: porFactor(c.total, f),
    nivel: porFactor(c.nivel, f),
  }
}
