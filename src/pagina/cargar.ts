/** Datos de la página, solo en el servidor. `pnpm datos:verificar` los valida con zod antes de publicarlos. */
import alquileres from '../../datos/alquileres.json'
import cambio from '../../datos/cambio.json'
import canasta from '../../datos/canasta-lima.json'
import paises from '../../datos/paises.json'
import type { Cambio } from '../datos/esquema.ts'
import { cambioDelDia } from './cambio-diario.ts'
import type { Datos } from './modelo.ts'
import { fechaEnLima } from './numeros.ts'

/** Lo que no cambia cada día: basta para generar rutas y títulos. */
export const FIJOS = { alquileres, paises, canasta, cambio } as Datos
export const CIUDADES = FIJOS.alquileres.filter((a) => a.pais !== 'PER').sort((a, b) => a.ciudad.localeCompare(b.ciudad, 'es'))
export const OTROS_PAISES = FIJOS.paises.filter((p) => p.codigo !== 'PER').sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

export async function cargar() {
  const hoy = fechaEnLima()
  return { hoy, datos: { ...FIJOS, cambio: await cambioDelDia(cambio as Cambio, hoy) } }
}
