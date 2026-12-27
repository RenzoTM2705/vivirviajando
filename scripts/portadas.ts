/** Genera las imágenes que se ven al pegar un enlace en un chat. No llevan importes, así que no caducan. */
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { leer } from '../src/datos/almacen.ts'

const letra = (await readFile('src/app/letras/onest-latin.woff2')).toString('base64')
const logo = (await readFile('public/logo.svg')).toString('base64')
const icono = await readFile('src/app/icon.svg', 'utf8')
const alquileres = await leer('datos', 'alquileres.json')
if (!alquileres) throw new Error('Faltan datos: ejecuta pnpm datos:actualizar')
const CIUDAD = 'Compara tu sueldo de Lima con el costo de vivir allá'
const portadas = [
  ['inicio', '¿Me conviene mudarme?', 'Compara tu sueldo de Perú con el costo de vivir en otra ciudad'],
  ['cobro-en-dolares', '¿Me alcanza cobrando en dólares?', 'Calcula cuánto te queda en soles viviendo en Perú'],
  ...alquileres.filter((a) => a.pais !== 'PER').map((a) => [a.id, `¿Me conviene mudarme a ${a.ciudad}?`, CIUDAD]),
] as [string, string, string][]

await mkdir('public/og', { recursive: true })
const navegador = await chromium.launch()
try {
  const p = await navegador.newPage({ viewport: { width: 1200, height: 630 } })
  for (const [id, titulo, texto] of portadas) {
    await p.setContent(`<!doctype html><style>
      @font-face{font-family:O;font-weight:400 700;src:url(data:font/woff2;base64,${letra})}
      body{margin:0;height:630px;box-sizing:border-box;padding:64px 80px;background:#e3f1ea;color:#17211d;font-family:O;display:flex;flex-direction:column;justify-content:space-between}
      h1{font-size:96px;line-height:1.06;letter-spacing:-.03em;margin:0;text-wrap:balance}p{font-size:36px;margin:0}
    </style><img src="data:image/svg+xml;base64,${logo}" width="414" height="100"><h1>${titulo}</h1><p>${texto}</p>`)
    await p.evaluate(() => document.fonts.ready.then(() => undefined))
    await p.screenshot({ path: `public/og/${id}.png` })
  }
  // Icono para la pantalla de inicio del teléfono: sin esquinas, que las recorta el sistema.
  await p.setViewportSize({ width: 180, height: 180 })
  await p.setContent(`<style>body{margin:0}svg{display:block;width:180px}</style>${icono}`)
  await p.screenshot({ path: 'src/app/apple-icon.png' })
  console.log(`${portadas.length} portadas en public/og`)
} finally {
  await navegador.close()
}
