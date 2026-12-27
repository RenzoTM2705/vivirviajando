import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cargar, CIUDADES, FIJOS, OTROS_PAISES } from '../../../pagina/cargar.ts'
import { Comparador } from '../../../pagina/Comparador.tsx'
import { rutaDe, slug } from '../../../pagina/enlaces.ts'
import { Pie } from '../../../pagina/Marco.tsx'
import { Precios } from '../../../pagina/Precios.tsx'
import { metadatos } from '../../../pagina/sitio.ts'

export const revalidate = 86400
export const dynamicParams = false
type Props = { params: Promise<{ pais: string }> }

export const generateStaticParams = () => OTROS_PAISES.map((p) => ({ pais: slug(p.nombre) }))
const buscar = async ({ params }: Props) => {
  const { pais } = await params
  return OTROS_PAISES.find((p) => slug(p.nombre) === pais) ?? notFound()
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { codigo, nombre } = await buscar(props)
  return metadatos({
    titulo: `Vivir en ${nombre} con un sueldo de Perú: precios y sueldo necesario`,
    descripcion: `Cuánto más caros o baratos son la comida, el transporte y la salud en ${nombre} frente a Perú, y qué sueldo neto necesitarías según tu alquiler.`,
    ruta: rutaDe(`pais/${codigo}`, FIJOS),
  })
}

export default async function EnPais(props: Props) {
  const { codigo, nombre } = await buscar(props)
  const { hoy, datos } = await cargar()
  const destino = `pais/${codigo}`
  return (
    <>
      <Comparador datos={datos} hoyInicial={hoy} inicial={{ destino }}>
        <Precios destino={destino} nombre={nombre} pais={nombre} datos={datos} hoy={hoy} />
      </Comparador>
      <Pie ciudades={CIUDADES} />
    </>
  )
}
