import { cargar, CIUDADES } from '../../pagina/cargar.ts'
import { Comparador } from '../../pagina/Comparador.tsx'
import { RUTA_COBRO } from '../../pagina/enlaces.ts'
import { Pie } from '../../pagina/Marco.tsx'
import { metadatos } from '../../pagina/sitio.ts'

export const revalidate = 86400
export const metadata = metadatos({
  titulo: 'Vivir en Perú y cobrar en dólares o euros: cuánto te queda',
  descripcion: 'Calcula cuánto te queda en soles después de la comisión, el alquiler y los gastos, y hasta dónde puede bajar el dólar o el euro sin que dejes de cubrirlos.',
  ruta: RUTA_COBRO, portada: 'cobro-en-dolares',
})

export default async function Cobro() {
  const { hoy, datos } = await cargar()
  return <><Comparador datos={datos} hoyInicial={hoy} inicial={{ modo: 'divisa' }} /><Pie ciudades={CIUDADES} /></>
}
