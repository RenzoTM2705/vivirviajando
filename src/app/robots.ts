import type { MetadataRoute } from 'next'
import { SITIO } from '../pagina/sitio.ts'

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITIO}/sitemap.xml` }
}
