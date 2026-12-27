import { REGLAS } from '../src/motor/sueldo-peru.ts'
import { fechaEnLima } from '../src/pagina/numeros.ts'
import { expect, test, type Page } from '@playwright/test'

/** Guarda la imagen. Si la página avisa de un fallo, se ve al momento y no por agotarse el tiempo. */
async function guardarImagen(p: Page) {
  const baja = p.waitForEvent('download')
  baja.catch(() => {})
  await p.getByRole('button', { name: 'Guardar imagen' }).click()
  await expect(p.getByText(/^(Imagen guardada|No se pudo crear)/)).toHaveText('Imagen guardada en tus descargas.')
  return baja
}
const h1 = (p: Page) => p.getByRole('heading', { level: 1 })
const elegir = (p: Page, modo: string) => p.getByText(modo, { exact: true }).click()

test.beforeEach(async ({ page }) => {
  const fallos: string[] = []
  page.on('pageerror', (e) => fallos.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') fallos.push(m.text()) })
  await page.goto('/')
  await expect(h1(page)).toContainText('España')
  ;(page as unknown as { fallos: string[] }).fallos = fallos
})
test.afterEach(({ page }) => {
  expect((page as unknown as { fallos: string[] }).fallos).toEqual([])
})

test('da un sueldo de ejemplo y al cambiar de país pide el alquiler', async ({ page }) => {
  await expect(h1(page)).toHaveText(/Necesitas S\/\s[\d,]+ al mes en España/)
  await expect(page.getByText('Ejemplo: pon el tuyo.')).toHaveCount(2)
  await expect(page.getByRole('columnheader', { name: 'Perú' })).toBeVisible()
  await page.getByLabel('Te irías a').selectOption({ label: 'Chile' })
  await expect(page.getByLabel('Alquiler allá')).toHaveValue('')
  await expect(page.getByRole('status').first()).toContainText('Escribe el alquiler en Chile')
})

test('oferta: veredicto, moneda y sueldo insuficiente', async ({ page }) => {
  await elegir(page, 'Tengo una oferta')
  await expect(page.getByText('Escribe la oferta para comparar')).toBeVisible()
  await page.getByLabel('Oferta neta al mes').fill('4000')
  await expect(h1(page)).toHaveText('Vivirías mejor en España')
  await page.getByText('€', { exact: true }).first().click()
  await expect(h1(page)).toHaveText('Vivirías mejor en España')
  await page.getByLabel('Oferta neta al mes').fill('900')
  await expect(h1(page)).toHaveText('Ese sueldo no cubre tus gastos en España')
  await expect(page.getByRole('row', { name: /^Te queda/ })).toContainText('−€')
  await page.getByLabel('Te irías a').selectOption('pais/CAN')
  await expect(page.getByLabel('Oferta neta al mes')).toHaveValue('')
})

test('país sin alquiler: lo pide y después compara', async ({ page }) => {
  await page.getByLabel('Te irías a').selectOption({ label: 'México' })
  await expect(h1(page)).toHaveText('Escribe el alquiler en México')
  await page.getByLabel('Alquiler allá').fill('9000')
  await expect(h1(page)).toContainText('al mes en México')
})

test('cobro en dólares: límite del cambio y escenarios', async ({ page }) => {
  await elegir(page, 'Cobro en US$ o €')
  await expect(h1(page)).toContainText('Te quedarían')
  await expect(page.getByRole('row', { name: /^Baja/ })).toHaveCount(2)
  await page.getByLabel('Pago el alquiler en dólares').check()
  await page.getByLabel('Neto al mes').fill('300')
  await expect(h1(page)).toHaveText('Ese sueldo no cubre tus gastos')
})

test('errores: se señalan en el campo y se recupera', async ({ page }) => {
  const neto = page.getByLabel('Sueldo neto al mes')
  await neto.fill('mil')
  await expect(neto).toHaveAttribute('aria-invalid', 'true')
  await expect(neto).toHaveAccessibleDescription(/solo números/)
  await neto.fill('')
  await expect(h1(page)).toHaveText('Escribe tu sueldo')
  await neto.fill('4500')
  await expect(h1(page)).toContainText('Necesitas')
})

test('gastos propios y bruto a neto', async ({ page }) => {
  const antes = await h1(page).textContent()
  await page.getByLabel('Alquiler allá').fill('700')
  await expect(h1(page)).not.toHaveText(antes!)
  await page.getByText('Solo sé mi sueldo bruto').click()
  const anio = Number(fechaEnLima().slice(0, 4))
  if (REGLAS[anio]) {
    await page.getByLabel('Sueldo bruto al mes').fill('4500')
    await page.getByRole('button', { name: /^Usar/ }).click()
    await expect(page.getByLabel('Sueldo neto al mes')).toHaveValue(anio === 2026 ? '4,564' : /^\d,\d{3}$/)
  } else await expect(page.getByText(`las reglas de ${anio}`)).toBeVisible()
})

test('se puede usar entera con el teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'teclado físico')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'VivirViajando' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'US$', exact: true })).toBeChecked()
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Tengo una oferta' })).toBeChecked()
  await page.getByRole('radio', { name: 'Tengo una oferta' }).focus()
  const vistos: string[] = []
  for (let i = 0; i < 42; i++) {
    await page.keyboard.press('Tab')
    const f = await page.evaluate(() => {
      const a = document.activeElement as HTMLElement
      const marco = a.closest('.control') ?? a
      const s = getComputedStyle(marco)
      return { id: a.id || a.textContent!.slice(0, 20), foco: a === document.body || (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) }
    })
    expect(f.foco, `foco visible en ${f.id}`).toBe(true)
    vistos.push(f.id)
  }
  for (const id of ['perfil', 'neto', 'destino', 'oferta', 'pagas', 'rentaAqui', 'comida', 'educacion']) expect(vistos).toContain(id)
})

test('no desborda, ni con importes enormes ni nombres largos', async ({ page }) => {
  const ancho = page.viewportSize()!.width
  const sinDesborde = async (caso: string) => {
    const w = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(w, caso).toBeLessThanOrEqual(page.viewportSize()!.width)
  }
  for (const width of ancho < 500 ? [320, ancho] : [768, ancho]) {
    await page.setViewportSize({ width, height: 800 })
    await elegir(page, 'Cuánto necesito')
    await sinDesborde('explorar')
    await elegir(page, 'Tengo una oferta')
    await page.getByLabel('Te irías a').selectOption({ label: 'San Vicente y las Granadinas' })
    await page.getByLabel('Alquiler allá').fill('90000000')
    await page.getByLabel('Oferta neta al mes').fill('900000000')
    await sinDesborde('importes enormes')
    await page.getByLabel('Oferta neta al mes').fill('5')
    await sinDesborde('casi nada')
    await elegir(page, 'Cobro en US$ o €')
    await sinDesborde('divisa')
    await page.getByLabel('Te irías a').count()
    await elegir(page, 'Tengo una oferta')
    await page.getByLabel('Te irías a').selectOption('pais/ESP')
  }
})

test('controles táctiles de al menos 44 px', async ({ page }) => {
  const chicos = await page.$$eval('select, .control, button, label:has(input[type=radio])', (es) =>
    es.map((e) => [e.textContent!.slice(0, 20), e.getBoundingClientRect().height] as const).filter(([, h]) => h > 0 && h < 44))
  expect(chicos).toEqual([])
})

test('el sueldo no sale del navegador', async ({ page }) => {
  const pedidos: string[] = []
  page.on('request', (r) => pedidos.push(r.url() + (r.postData() ?? '')))
  await page.getByLabel('Sueldo neto al mes').fill('7654')
  await expect(h1(page)).toContainText('Necesitas')
  await page.waitForTimeout(300)
  expect(pedidos).toEqual([])
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ''])
})

test('cita las fuentes', async ({ page }) => {
  for (const f of [/INEI/, /Banco Mundial/, /Frankfurter/]) await expect(page.getByRole('link', { name: f }).first()).toBeVisible()
})

test('404 con vuelta al inicio', async ({ page }) => {
  // La respuesta 404 se registra como error en la consola: aquí es lo esperado.
  const r = await page.goto('/no-existe')
  expect(r!.status()).toBe(404)
  await page.getByRole('link', { name: 'Comparar mi sueldo' }).click()
  await expect(h1(page)).toContainText('España')
  ;(page as unknown as { fallos: string[] }).fallos.length = 0
})

test('compartir: enlace sin sueldo por defecto y con él si se pide', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'permiso del portapapeles')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await elegir(page, 'Tengo una oferta')
  await page.getByLabel('Te irías a').selectOption('pais/USA')
  await page.getByLabel('Alquiler allá').fill('1500')
  await page.getByLabel('Hogar').selectOption('pareja')
  await page.getByLabel('Sueldo neto al mes').fill('7654')
  await page.getByLabel('Oferta neta al mes').fill('9000')
  const titulo = await h1(page).textContent()
  const copiar = async () => {
    await page.getByRole('button', { name: 'Copiar enlace' }).click()
    await expect(page.getByText('Enlace copiado.')).toBeVisible()
    return page.evaluate(() => navigator.clipboard.readText())
  }
  const sin = await copiar()
  expect(sin).toContain('/pais/estados-unidos#')
  expect(sin).not.toMatch(/7654|9000/)
  await page.getByLabel('Incluir mi sueldo').check()
  await expect(page.getByText('Enlace copiado.')).toHaveCount(0)
  const con = await copiar()
  await page.goto(con)
  await expect(page.getByLabel('Sueldo neto al mes')).toHaveValue('7654')
  await expect(page.getByLabel('Hogar')).toHaveValue('pareja')
  await expect(h1(page)).toHaveText(titulo!)
  expect(page.url()).not.toContain('7654')
  await page.goto(sin)
  await expect(page.getByLabel('Hogar')).toHaveValue('pareja')
  await expect(page.getByLabel('Sueldo neto al mes')).toHaveValue('4,500')
})

test('la imagen guardada lleva los datos del resultado, sin marcar nada', async ({ page }) => {
  // Se anota cada texto que se dibuja, para comprobar el contenido de la imagen.
  await page.addInitScript(() => {
    const dibujar = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (...a) { ((window as unknown as { dicho?: string[] }).dicho ??= []).push(a[0]); dibujar.apply(this, a) }
  })
  await page.goto('/')
  const guardar = async (nombre: string) => {
    await page.evaluate(() => { Object.assign(window, { dicho: [] }) })
    const archivo = await guardarImagen(page)
    await archivo.saveAs(test.info().outputPath(`${nombre}.png`))
    const dicho = await page.evaluate(() => (window as unknown as { dicho: string[] }).dicho)
    // Todo importe de la tabla y de los gastos que se ve en la página está en la imagen.
    const cifras = await page.locator('main table').first().locator('td').evaluateAll((cs) => cs.map((c) => c.firstChild!.textContent!))
    const gastos = await page.locator('main dl').first().locator('.num').evaluateAll((ns) => ns.map((n) => n.lastChild!.textContent!))
    expect(cifras.length + gastos.length).toBeGreaterThan(8)
    for (const x of cifras) expect(dicho, nombre).toContain(x)
    // El total de los gastos lleva el signo menos en la imagen, como en la tabla.
    for (const x of gastos) expect(dicho.map((t) => t.replace('−', '')), nombre).toContain(x)
    return { archivo: archivo.suggestedFilename(), dicho: dicho.join(' ') }
  }
  await page.getByLabel('Sueldo neto al mes').fill('5432')
  const a = await guardar('explorar')
  expect(a.archivo).toBe('vivirviajando-espana.png')
  expect(a.dicho).toContain('necesario')
  await elegir(page, 'Tengo una oferta')
  await page.getByLabel('Oferta neta al mes').fill('2345')
  expect((await guardar('oferta')).dicho).toMatch(/€\s2,345/)
  await elegir(page, 'Cobro en US$ o €')
  const c = await guardar('divisa')
  expect(c.archivo).toBe('vivirviajando-cobro-en-dolares.png')
  expect(c.dicho).toMatch(/US\$\s1,500/)
})

test('la imagen se guarda aunque falte la letra de reserva, como en Android y Linux', async ({ page }) => {
  await page.addStyleTag({ content: '@font-face { font-family: ausente; src: local("no existe") }' })
  await page.evaluate(() => { document.body.style.fontFamily = `${getComputedStyle(document.body).fontFamily}, ausente` })
  await guardarImagen(page)
})

test('páginas para buscadores: título, dirección canónica, portada y contenido', async ({ page, request }) => {
  test.setTimeout(40_000)
  const mapa = await (await request.get('/sitemap.xml')).text()
  const rutas = [...mapa.matchAll(/<loc>[^<]*?\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/')
  expect(rutas).toHaveLength(31)
  const titulos = new Set<string>()
  for (const r of rutas) {
    const res = await request.get(r)
    expect(res.status(), r).toBe(200)
    const html = await res.text()
    titulos.add(/<title>(.*?)<\/title>/.exec(html)![1]!)
    expect(html, r).toMatch(new RegExp(`rel="canonical" href="[^"]*${r === '/' ? '' : r}"`))
    expect((await request.get(new URL(/property="og:image" content="([^"]+)"/.exec(html)![1]!).pathname)).status(), r).toBe(200)
    expect(html.match(/<h1/g), r).toHaveLength(1)
  }
  expect(titulos.size).toBe(rutas.length)
  expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap.xml')
  for (const r of ['/pais/mexico', '/pais/san-vicente-y-las-granadinas', '/cobro-en-dolares', '/metodologia']) {
    await page.goto(r)
    await expect(h1(page)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), r).toBeLessThanOrEqual(page.viewportSize()!.width)
  }
})

test('lo escrito se conserva entre páginas y el contenido sigue al destino', async ({ page }) => {
  await page.goto('/pais/espana')
  const precios = page.getByRole('heading', { name: 'Precios en España frente a Perú' })
  await expect(precios).toBeVisible()
  await page.getByLabel('Sueldo neto al mes').fill('8123')
  await page.getByLabel('Te irías a').selectOption({ label: 'México' })
  await expect(precios).toHaveCount(0)
  await page.getByRole('link', { name: 'Cómo se calcula' }).last().click()
  await expect(h1(page)).toHaveText('Cómo se calcula')
  await page.goBack()
  await expect(page.getByLabel('Sueldo neto al mes')).toHaveValue('8123')
  await expect(h1(page)).toHaveText('Escribe el alquiler en México')
  await page.getByRole('link', { name: 'Vivir en España' }).click()
  await expect(h1(page)).toContainText('España')
  await elegir(page, 'Cobro en US$ o €')
  await expect(precios).toHaveCount(0)
  await page.getByRole('link', { name: 'Vivir en Chile' }).click()
  await expect(h1(page)).toContainText('en Chile')
  await expect(page.getByLabel('Sueldo neto al mes')).toHaveValue('8123')
  await page.getByRole('link', { name: 'Cobrar en dólares' }).click()
  await expect(h1(page)).toContainText('Te quedarían')
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
})

test('enviar sin importes no revela la conclusión', async ({ page }) => {
  await page.addInitScript(() => { Object.assign(navigator, { share: async (d: ShareData) => { Object.assign(window, { enviado: d }) } }) })
  await page.goto('/')
  await elegir(page, 'Tengo una oferta')
  await page.getByLabel('Oferta neta al mes').fill('900')
  await page.getByRole('button', { name: 'Enviar enlace' }).click()
  const d = await page.evaluate(() => (window as unknown as { enviado: ShareData }).enviado)
  expect(d.title).toBe('¿Me conviene mudarme a España?')
  expect(d.url).not.toContain('900')
  await (await guardarImagen(page)).saveAs(test.info().outputPath('imagen-veredicto.png'))
})

test('cabeceras de seguridad, sin nada bloqueado al usar la página', async ({ page, request }) => {
  const h = (await request.get('/')).headers()
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(h['content-security-policy']).not.toContain('unsafe-eval')
  expect(h['x-content-type-options']).toBe('nosniff')
  const errores: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
  await page.goto('/pais/espana')
  await page.getByLabel('Sueldo neto al mes').fill('6000')
  await guardarImagen(page)
  await page.getByRole('link', { name: 'Cómo se calcula' }).last().click()
  await expect(h1(page)).toHaveText('Cómo se calcula')
  expect(errores).toEqual([])
})

test('sin alquiler de hoy lo pide; no hay ciudades que elegir', async ({ page }) => {
  await expect(page.getByLabel('Vives en')).toHaveCount(0)
  await page.getByLabel('Alquiler hoy').fill('')
  await expect(h1(page)).toHaveText('Escribe tu alquiler de hoy')
  await page.getByLabel('Alquiler hoy').fill('900')
  await expect(h1(page)).toContainText('Necesitas')
  for (const r of ['/', '/pais/mexico', '/cobro-en-dolares', '/metodologia']) {
    await page.goto(r)
    await expect(page.locator('body')).not.toContainText(/Lima|Jesús María|distrito|BCRP/)
  }
})

test('con movimiento reducido nada se anima', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await elegir(page, 'Tengo una oferta')
  await page.getByText('Solo sé mi sueldo bruto').click()
  const activas = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().duration !== 150).length)
  expect(activas).toBe(0)
  await expect(page.getByLabel('Comida hoy')).toBeVisible()
})

test('al imprimir se ve también lo que no se ha desplazado', async ({ page }) => {
  await page.goto('/pais/chile')
  const opaco = () => page.locator('.asoma').evaluateAll((s) => s.every((x) => getComputedStyle(x).opacity === '1'))
  await page.emulateMedia({ media: 'print' })
  expect(await opaco()).toBe(true)
})

test('el sueldo escrito aparece tal cual en el resultado', async ({ page }) => {
  await page.getByLabel('Sueldo neto al mes').fill('675')
  await expect(page.getByRole('row', { name: /^Sueldo/ })).toContainText(/S\/\s675/)
})

test('gastos fijos: se marcan, se añaden y se quitan', async ({ page }) => {
  const total = page.getByRole('row', { name: /^Gastos/ })
  const barras = (nombre: string) => page.locator('dl > div').filter({ hasText: nombre }).locator('.num')
  await page.getByLabel('Internet, ocio y otros hoy').fill('81')
  await expect(barras('Internet')).not.toHaveText([/81$/, /81$/])
  await page.getByLabel('Internet, ocio y otros: fijo').check()
  await expect(barras('Internet')).toHaveText([/81$/, /81$/])
  const antes = await total.textContent()
  await page.getByRole('button', { name: 'Añadir gasto fijo' }).click()
  await expect(page.getByLabel('Nombre del gasto fijo 1')).toBeFocused()
  await page.getByLabel('Importe al mes del gasto fijo 1').fill('20')
  await page.getByLabel('Moneda del gasto fijo 1').selectOption('USD')
  await expect(total).not.toHaveText(antes!)
  await expect(barras('Otros fijos')).toHaveCount(2)
  await page.getByLabel('Importe al mes del gasto fijo 1').fill('x')
  await expect(page.getByLabel('Importe al mes del gasto fijo 1')).toHaveAccessibleDescription(/solo números/)
  await page.getByRole('button', { name: 'Quitar el gasto fijo 1' }).click()
  await expect(page.getByRole('button', { name: 'Añadir gasto fijo' })).toBeFocused()
  await expect(total).toHaveText(antes!)
})

test('las cifras del resultado nunca se parten en dos líneas', async ({ page }) => {
  await elegir(page, 'Tengo una oferta')
  for (const width of [320, 360, 375, 390, 412, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const [neto, oferta] of [['4500', '2500'], ['45000', '25000'], ['1100', '900'], ['450000', '250000']] as const) {
      await page.getByLabel('Sueldo neto al mes').fill(neto)
      await page.getByLabel('Oferta neta al mes').fill(oferta)
      for (const moneda of ['S/', 'US$']) {
        await page.getByText(moneda, { exact: true }).first().click()
        const partidas = await page.locator('main table').first().evaluate((t) => {
          const malas: string[] = []
          const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT)
          while (w.nextNode()) {
            const rango = document.createRange()
            rango.selectNodeContents(w.currentNode)
            if (/\d/.test(w.currentNode.textContent!) && new Set([...rango.getClientRects()].map((x) => Math.round(x.top))).size > 1) malas.push(w.currentNode.textContent!)
          }
          return malas
        })
        expect(partidas, `${width} px, ${neto}, ${moneda}`).toEqual([])
      }
    }
  }
})

test('gastos de allá: se escriben en su moneda y se bloquean si son fijos', async ({ page }) => {
  const comida = page.locator('dl > div').filter({ hasText: 'Comida' }).locator('.num')
  const alla = page.getByLabel('Comida allá, en €')
  await page.getByText('€', { exact: true }).first().click()
  await alla.fill('310')
  await expect(comida.last()).toHaveText(/€\s310$/)
  await alla.fill('x')
  await expect(alla).toHaveAccessibleDescription(/^Allá: .*solo números/)
  await page.getByLabel('Comida: fijo').check()
  await expect(alla).toBeDisabled()
  await expect(h1(page)).toContainText('Necesitas')
})

test('en los campos de gastos caben las cifras largas', async ({ page }) => {
  await page.getByLabel('Te irías a').selectOption({ label: 'Colombia' })
  await page.getByLabel('Comida allá').fill('1,500,000')
  for (const width of [320, 375, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    const cortados = await page.locator('input.control').evaluateAll((es) => es.filter((x) => {
      const e = x as HTMLInputElement
      const c = document.createElement('canvas').getContext('2d')!
      const s = getComputedStyle(e)
      c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
      return c.measureText(e.value || e.placeholder).width > e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)
    }).map((e) => e.id))
    expect(cortados, `${width} px`).toEqual([])
  }
})
