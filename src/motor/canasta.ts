import type { Canasta } from '../datos/esquema.ts'
import { RUBROS, type Rubro } from '../datos/rubros.ts'

export type Perfil = 'sola' | 'pareja'
export type Gastos = Record<Rubro, number>

/**
 * El INEI publica el gasto por persona, repartido entre todos los miembros del hogar.
 * Quien vive solo no comparte gastos, así que se pasa a «adulto equivalente» con la escala
 * modificada de la OCDE: 1 el primer adulto, 0,5 cada adulto más y 0,3 cada menor de 14.
 *
 * Personas por hogar en Perú: 3,2. Sale del mismo informe del INEI: 4,1 en los hogares pobres, que son el
 * 25,7 % de la población, y 3,0 en los demás; 1 ÷ (0,257 ÷ 4,1 + 0,743 ÷ 3,0) = 3,2.
 * Menores de 14: SUPUESTO de 0,6 por hogar; no se encontró el dato oficial. Si fueran 0,
 * los gastos bajarían un 6 %; si fueran 1, subirían un 4 %.
 */
export const HOGAR_PERU = { personas: 3.2, menores: 0.6 } as const

export const adultosEquivalentes = (personas: number, menores: number) =>
  1 + 0.5 * (personas - menores - 1) + 0.3 * menores

const ESCALA: Record<Perfil, number> = { sola: 1, pareja: 1.5 }

/** Gasto mensual del hogar en Perú, en soles y sin vivienda. Es un punto de partida editable. */
export function gastosDePartida(canasta: Canasta, perfil: Perfil): Gastos {
  const factor = (HOGAR_PERU.personas / adultosEquivalentes(HOGAR_PERU.personas, HOGAR_PERU.menores)) * ESCALA[perfil]
  return Object.fromEntries(
    // La educación del promedio es sobre todo la de los hijos: aquí empieza en cero.
    RUBROS.map((r) => [r, r === 'educacion' ? 0 : Math.round(canasta.rubros[r] * factor)]),
  ) as Gastos
}
