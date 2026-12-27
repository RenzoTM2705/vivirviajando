import { z } from 'zod'
import type { Cambio } from '../esquema.ts'
import { pedirJson } from '../red.ts'

const filas = z.array(z.looseObject({ quote: z.string() }))
const respuesta = z.array(
  z.object({ date: z.iso.date(), base: z.literal('PEN'), quote: z.string(), rate: z.number().positive() }),
)

export function leerCambio(datos: unknown, monedas: readonly string[]): Cambio['tasas'] {
  const tasas: Cambio['tasas'] = {}
  // Una fila mala de una moneda que no usamos no debe invalidar las demás.
  for (const f of respuesta.parse(filas.parse(datos).filter((x) => monedas.includes(x.quote)))) {
    tasas[f.quote] = { valor: f.rate, fechaDato: f.date }
  }
  return tasas
}

export async function obtenerCambio(monedas: readonly string[]) {
  const pedidas = monedas.filter((m) => m !== 'PEN')
  return leerCambio(await pedirJson('https://api.frankfurter.dev/v2/rates?base=PEN'), pedidas)
}
