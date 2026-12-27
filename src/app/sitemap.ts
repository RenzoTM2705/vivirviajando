import type { MetadataRoute } from 'next'
import { CIUDADES, FIJOS, OTROS_PAISES } from '../pagina/cargar.ts'
import { rutaDe, RUTA_COBRO } from '../pagina/enlaces.ts'
import { SITIO } from '../pagina/sitio.ts'

export default function sitemap(): MetadataRoute.Sitemap {
  const destinos = [...CIUDADES.map((c) => c.id), ...OTROS_PAISES.map((p) => `pais/${p.codigo}`)].map((d) => rutaDe(d, FIJOS))
  return ['/', ...destinos, RUTA_COBRO, '/metodologia'].map((r) => ({ url: SITIO + r }))
}
