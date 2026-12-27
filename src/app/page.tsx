import { cargar, CIUDADES } from '../pagina/cargar.ts'
import { Comparador } from '../pagina/Comparador.tsx'
import { Pie } from '../pagina/Marco.tsx'
import { metadatos } from '../pagina/sitio.ts'

export const revalidate = 86400
export const metadata = metadatos({
  titulo: '¿Me conviene mudarme? Compara tu sueldo con otra ciudad',
  descripcion: 'Compara cuánto te queda de tu sueldo en Lima y en otra ciudad después del alquiler, la comida y lo demás, y cuánto tendrías que ganar para vivir igual.',
  ruta: '/',
})

export default async function Inicio() {
  const { hoy, datos } = await cargar()
  return <><Comparador datos={datos} hoyInicial={hoy} /><Pie ciudades={CIUDADES} /></>
}
