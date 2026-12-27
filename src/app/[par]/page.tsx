import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cargar, CIUDADES, FIJOS } from '../../pagina/cargar.ts'
import { Comparador } from '../../pagina/Comparador.tsx'
import { rutaDe } from '../../pagina/enlaces.ts'
import { Pie } from '../../pagina/Marco.tsx'
import { Precios } from '../../pagina/Precios.tsx'
import { metadatos } from '../../pagina/sitio.ts'

export const revalidate = 86400
export const dynamicParams = false
type Props = { params: Promise<{ par: string }> }

export const generateStaticParams = () => CIUDADES.map((c) => ({ par: rutaDe(c.id, FIJOS).slice(1) }))
const buscar = async ({ params }: Props) => {
  const { par } = await params
  return CIUDADES.find((c) => rutaDe(c.id, FIJOS) === `/${par}`) ?? notFound()
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id, ciudad } = await buscar(props)
  return metadatos({
    titulo: `Lima o ${ciudad}: ¿cuánto hay que ganar para vivir igual?`,
    descripcion: `Alquiler, comida, transporte y salud en ${ciudad} frente a Lima, y el sueldo neto que necesitarías para mantener tu nivel de vida.`,
    ruta: rutaDe(id, FIJOS), portada: id,
  })
}

export default async function Par(props: Props) {
  const { id, ciudad, pais } = await buscar(props)
  const { hoy, datos } = await cargar()
  return (
    <>
      <Comparador datos={datos} hoyInicial={hoy} inicial={{ destino: id }}>
        <Precios destino={id} nombre={ciudad} pais={datos.paises.find((p) => p.codigo === pais)!.nombre} datos={datos} hoy={hoy} />
      </Comparador>
      <Pie ciudades={CIUDADES} />
    </>
  )
}
