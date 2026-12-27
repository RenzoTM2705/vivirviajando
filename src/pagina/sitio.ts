import type { Metadata } from 'next'

/** Vercel da el dominio de producción; en local se usa el de desarrollo. */
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL
if (process.env.VERCEL && !dominio) throw new Error('Activa en Vercel las variables de entorno del sistema: falta el dominio')
export const SITIO = dominio ? `https://${dominio}` : 'http://localhost:3000'

export function metadatos({ titulo, descripcion, ruta, portada = 'inicio' }: { titulo: string; descripcion: string; ruta: string; portada?: string }): Metadata {
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      type: 'website', locale: 'es_PE', siteName: 'VivirViajando', url: ruta, title: titulo, description: descripcion,
      images: [{ url: `/og/${portada}.png`, width: 1200, height: 630, alt: titulo }],
    },
    twitter: { card: 'summary_large_image' },
  }
}
