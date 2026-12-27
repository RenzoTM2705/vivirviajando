import type { MetadataRoute } from 'next'
import { DESTINOS, FIJOS } from '../pagina/cargar.ts'
import { rutaDe, RUTA_COBRO } from '../pagina/enlaces.ts'
import { SITIO } from '../pagina/sitio.ts'

export default function sitemap(): MetadataRoute.Sitemap {
  const destinos = DESTINOS.map((p) => rutaDe(`pais/${p.codigo}`, FIJOS))
  return ['/', ...destinos, RUTA_COBRO, '/metodologia'].map((r) => ({ url: SITIO + r }))
}
