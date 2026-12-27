/** Tipo de cambio del día, con el guardado como respaldo. Solo se usa en el servidor. */
import type { Cambio } from '../datos/esquema.ts'
import { leerCambio } from '../datos/fuentes/cambio.ts'
import { rechazoTasa } from '../datos/proteccion.ts'

export const URL_CAMBIO = 'https://api.frankfurter.dev/v2/rates?base=PEN'
export const UN_DIA = 86_400

/** Cada moneda se sustituye por separado: un dato raro no arrastra a las demás. */
export function combinarCambio(respaldo: Cambio, nuevas: Cambio['tasas'], hoy: string): Cambio {
  const tasas = Object.fromEntries(
    Object.entries(respaldo.tasas).map(([m, previa]) => {
      const nueva = nuevas[m]
      return [m, nueva && !rechazoTasa(nueva, previa, hoy) ? nueva : previa]
    }),
  )
  return { ...respaldo, tasas }
}

export async function cambioDelDia(respaldo: Cambio, hoy: string): Promise<Cambio> {
  try {
    const r = await fetch(URL_CAMBIO, { next: { revalidate: UN_DIA }, signal: AbortSignal.timeout(5000) } as RequestInit)
    if (!r.ok) throw new Error(`Respuesta ${r.status}`)
    return combinarCambio(respaldo, leerCambio(await r.json(), Object.keys(respaldo.tasas)), hoy)
  } catch (e) {
    console.warn('Sin tipo de cambio del día; se usa el guardado.', e instanceof Error ? e.message : e)
    return respaldo
  }
}
