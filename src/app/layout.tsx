import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import './globals.css'

const texto = localFont({ src: './letras/sofia-sans-latin.woff2', weight: '400 700', variable: '--letra-texto' })
const titular = localFont({ src: './letras/sofia-sans-extra-condensed-latin.woff2', weight: '700 900', variable: '--letra-titular' })

export const metadata: Metadata = {
  title: '¿Me conviene mudarme? Compara tu sueldo con otra ciudad',
  description:
    'Compara cuánto rinde tu sueldo en Lima y en otra ciudad: alquiler, comida y demás gastos en días de sueldo, y cuánto tendrías que ganar para vivir igual.',
}
export const viewport: Viewport = { themeColor: '#a9dcef' }

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE" className={`${texto.variable} ${titular.variable}`}>
      <body>{children}</body>
    </html>
  )
}
