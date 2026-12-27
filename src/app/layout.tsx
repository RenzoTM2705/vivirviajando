import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { SITIO } from '../pagina/sitio.ts'
import './globals.css'

const letra = localFont({ src: './letras/onest-latin.woff2', weight: '400 700', variable: '--letra' })

export const metadata: Metadata = { metadataBase: new URL(SITIO), title: 'VivirViajando', applicationName: 'VivirViajando' }
export const viewport: Viewport = { themeColor: '#ffffff' }

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE" className={letra.variable}>
      <body>{children}</body>
    </html>
  )
}
