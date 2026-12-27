import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import './globals.css'

const letra = localFont({ src: './letras/onest-latin.woff2', weight: '400 700', variable: '--letra' })

export const metadata: Metadata = {
  title: '¿Me conviene mudarme? Compara tu sueldo con otra ciudad',
  description:
    'Compara cuánto rinde tu sueldo en Lima y en otra ciudad: alquiler, comida y demás gastos en días de sueldo, y cuánto tendrías que ganar para vivir igual.',
}
export const viewport: Viewport = { themeColor: '#ffffff' }

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE" className={letra.variable}>
      <body>{children}</body>
    </html>
  )
}
