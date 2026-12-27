import type { NextConfig } from 'next'

// Las páginas son estáticas, así que Next no puede firmar sus scripts en línea: de ahí 'unsafe-inline'.
// La página no inserta HTML de nadie y no hace peticiones a otros sitios.
const desarrollo = process.env.NODE_ENV === 'development'
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${desarrollo ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const config: NextConfig = {
  agentRules: false, // AGENTS.md es propio: Next no debe añadirle nada
  poweredByHeader: false,
  reactStrictMode: true,
  headers: async () => [
    {
      source: '/:ruta*',
      headers: [
        { key: 'Content-Security-Policy', value: CSP },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ],
}
export default config
