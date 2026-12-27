import alquileres from '../../datos/alquileres.json'
import cambio from '../../datos/cambio.json'
import canasta from '../../datos/canasta-lima.json'
import paises from '../../datos/paises.json'
import type { Cambio } from '../datos/esquema.ts'
import { cambioDelDia } from '../pagina/cambio-diario.ts'
import { Comparador } from '../pagina/Comparador.tsx'
import { fechaEnLima } from '../pagina/numeros.ts'
import type { Datos } from '../pagina/modelo.ts'

export const revalidate = 86400

export default async function Inicio() {
  const hoy = fechaEnLima()
  // `pnpm datos:verificar` valida estos archivos con zod antes de publicarlos.
  const datos = { alquileres, paises, canasta, cambio: await cambioDelDia(cambio as Cambio, hoy) } as Datos
  return <Comparador datos={datos} hoyInicial={hoy} />
}
