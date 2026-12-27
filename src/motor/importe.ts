import type { Cambio } from '../datos/esquema.ts'

/** Cantidad con su rango. Un dato exacto, como el que escribe la persona, tiene min = max. */
export type Importe = { valor: number; min: number; max: number }

export const exacto = (valor: number): Importe => ({ valor, min: valor, max: valor })
export const conMargen = (valor: number, margen: number): Importe => ({
  valor, min: valor * (1 - margen), max: valor * (1 + margen),
})
export const sumar = (lista: Importe[]): Importe =>
  lista.reduce((a, b) => ({ valor: a.valor + b.valor, min: a.min + b.min, max: a.max + b.max }), exacto(0))
export const porFactor = (i: Importe, f: number): Importe => ({ valor: i.valor * f, min: i.min * f, max: i.max * f })

export function exigirPositivo(nombre: string, n: number) {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${nombre} debe ser mayor que cero`)
}

/** Unidades de `a` por cada unidad de `de`. Las tasas guardadas son unidades por 1 sol. */
export function tasaEntre(de: string, a: string, tasas: Cambio['tasas']): number {
  const porSol = (m: string) => {
    const t = m === 'PEN' ? 1 : tasas[m]?.valor
    if (!t) throw new Error(`Sin tipo de cambio de ${m}`)
    return t
  }
  return de === a ? 1 : porSol(a) / porSol(de)
}
