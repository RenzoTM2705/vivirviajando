// Captura cada propuesta y avisa de desbordes o errores. Uso: node capturas.mjs <carpeta>
import { chromium } from '@playwright/test'
const out = process.argv[2]
const abrir = () => chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }))
const b = await abrir()
const url = (p) => new URL(`${p}/index.html`, import.meta.url).href
await Promise.all(['a-pictogramas', 'b-mes', 'c-cartel', 'd-micro', 'e-clara'].map(async (p) => {
  for (const [n, w, h] of [['pc', 1440, 900], ['movil', 375, 812], ['mini', 360, 740], ['tablet', 820, 1100]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } })
    pg.on('pageerror', (e) => console.log(p, n, 'ERROR', e.message))
    await pg.goto(url(p)); await pg.evaluate(() => document.fonts.ready)
    const revisar = async (caso) => {
      const d = await pg.evaluate(() => {
        const W = document.documentElement.clientWidth
        const malos = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && !e.closest('.via,.oculto') }).slice(0, 3).map((e) => e.tagName + '.' + e.className)
        return document.documentElement.scrollWidth > W ? malos.join(' ') || 'sí' : ''
      })
      if (d) console.log(p, n, caso, 'desborda:', d)
    }
    await revisar('inicio')
    if (n === 'pc') await pg.screenshot({ path: new URL(`comun/vistas/${p}.jpg`, import.meta.url).pathname.slice(1), type: 'jpeg', quality: 82 })
    if (n === 'pc' || n === 'movil') await pg.screenshot({ path: `${out}/${p}-${n}.png`, fullPage: true })
    await pg.selectOption('[data-campo=ciudad]', 'nueva-york'); await revisar('sin oferta')
    if (n === 'movil') await pg.screenshot({ path: `${out}/${p}-ny-${n}.png`, fullPage: true })
    await pg.fill('[data-campo=oferta]', '2500'); await pg.selectOption('[data-campo=perfil]', 'pareja'); await revisar('no cubre')
    if (n === 'pc') await pg.screenshot({ path: `${out}/${p}-ny-${n}.png`, fullPage: true })
    await pg.fill('[data-campo=neto]', '1070'); await pg.fill('[data-campo=oferta]', '15000'); await revisar('extremo')
    if (n === 'pc') await pg.screenshot({ path: `${out}/${p}-ext-${n}.png`, fullPage: true })
    await pg.close()
  }
}))
await b.close()
