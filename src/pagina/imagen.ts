/** Dibuja la imagen del resultado en el propio navegador: ningún importe sale de él. */
import type { Lado } from './modelo.ts'
import { dinero } from './numeros.ts'

export type Imagen = {
  titulo: string
  detalle: string
  subtitulo: string
  lados: Lado[]
  moneda: string
  /** Nombre de la fila del sueldo: «Sueldo», «Recibes»… */
  sueldo: string
  /** El sueldo del destino es el que haría falta, no una oferta. */
  necesario: boolean
  fuentes: string[]
  web: string
}
const LADO = 1080
const M = 72
const ANCHO = LADO - 2 * M
/** Alto de trabajo; al final se recorta a lo dibujado. */
const TOPE = 2000

function lienzoDe(alto: number) {
  const lienzo = document.createElement('canvas')
  lienzo.width = LADO
  lienzo.height = alto
  const c = lienzo.getContext('2d')
  if (!c) throw new Error('El navegador no permite dibujar la imagen')
  return { lienzo, c }
}

export async function dibujar(i: Imagen): Promise<Blob> {
  const { lienzo, c } = lienzoDe(TOPE)
  const css = getComputedStyle(document.documentElement)
  const color = (n: string) => css.getPropertyValue(`--color-${n}`).trim()
  const letra = getComputedStyle(document.body).fontFamily
  const fuente = (px: number, peso = 400) => { c.font = `${peso} ${px}px ${letra}` }
  const logo = new Image(869, 210)
  logo.src = '/logo.svg'
  // Solo la letra propia: pedir también la de reserva, que es Arial, falla en los equipos que no la tienen (Android, Linux).
  const propia = letra.split(',')[0]!
  await Promise.all([logo.decode(), ...[400, 600, 700].map((p) => document.fonts.load(`${p} 40px ${propia}`))])

  /** Parte en líneas y devuelve la altura siguiente. Reduce la letra hasta que quepa en `maximo` líneas. */
  const parrafo = (texto: string, x: number, y: number, ancho: number, px: number, peso: number, maximo: number, alto = 1.2): number => {
    let lineas: string[] = []
    for (; px > 14; px -= 2) {
      fuente(px, peso)
      lineas = ['']
      for (const palabra of texto.split(' ')) {
        const junta = `${lineas.at(-1)} ${palabra}`.trim()
        if (c.measureText(junta).width <= ancho) lineas[lineas.length - 1] = junta
        else lineas.push(palabra)
      }
      if (lineas.length <= maximo && lineas.every((l) => c.measureText(l).width <= ancho)) break
    }
    for (const l of lineas) c.fillText(l, x, (y += px * alto))
    return y
  }
  /** Fila de tabla: el nombre a la izquierda y un texto por lugar a la derecha, todos del mismo tamaño. */
  const fila = (nombre: string, textos: string[], { x, y, ancho, px, peso = 400, tono = 'tinta' }: { x: number; y: number; ancho: number; px: number; peso?: number; tono?: string }) => {
    const columna = ancho * (textos.length > 1 ? 0.33 : 0.5)
    let t = px
    do fuente(t, peso)
    while (t > 14 && textos.some((s) => c.measureText(s).width > columna - 20) && t--)
    c.fillStyle = color(tono)
    c.textAlign = 'right'
    textos.forEach((s, n) => c.fillText(s, x + ancho - columna * (textos.length - 1 - n), y))
    c.textAlign = 'left'
    if (nombre) {
      c.fillStyle = color('tinta')
      fuente(Math.min(px, 28), peso)
      c.fillText(nombre, x, y)
    }
  }
  const linea = (x: number, y: number, ancho: number, tono: string) => {
    c.fillStyle = color(tono)
    c.fillRect(x, y, ancho, 2)
  }

  c.drawImage(logo, M - 4, 52, 290, 70)
  c.fillStyle = color('verde')
  c.textAlign = 'right'
  fuente(26, 600)
  c.fillText(i.web, LADO - M, 104)
  c.textAlign = 'left'

  // Panel: la respuesta y la cuenta, un lugar por columna.
  const x = M + 48
  const ancho = ANCHO - 96
  c.fillStyle = color('tinta')
  let y = parrafo(i.titulo, x, 176, ancho, 60, 700, 2, 1.12)
  if (i.detalle) y = parrafo(i.detalle, x, y + 16, ancho, 27, 400, 2)
  c.fillStyle = color('tenue')
  y = parrafo(i.subtitulo, x, y + 10, ancho, 26, 400, 2)
  const nombres = i.lados.map((l) => l.nombre)
  fila('', nombres, { x, y: (y += 64), ancho, px: 28, peso: 600 })
  linea(x, (y += 18), ancho, 'medio')
  fila(i.sueldo, i.lados.map((l) => dinero(l.neto, i.moneda)), { x, y: (y += 44), ancho, px: 30 })
  const notas = i.lados.map((l, n) => [n === 1 && i.necesario ? 'necesario' : '', l.netoLocal.moneda !== i.moneda ? dinero(l.netoLocal.valor, l.netoLocal.moneda) : ''].filter(Boolean).join(', '))
  if (notas.some(Boolean)) fila('', notas, { x, y: (y += 34), ancho, px: 24, tono: 'tenue' })
  linea(x, (y += 20), ancho, 'medio')
  fila('Gastos', i.lados.map((l) => dinero(-l.total, i.moneda)), { x, y: (y += 44), ancho, px: 30 })
  linea(x, (y += 20), ancho, 'medio')
  fila('Te queda', i.lados.map((l) => dinero(l.queda.valor, i.moneda)), { x, y: (y += 58), ancho, px: 44, peso: 700 })
  const rangos = i.lados.map(({ queda }) => (queda.max - queda.min > 1 ? `${dinero(queda.min, i.moneda)} a ${dinero(queda.max, i.moneda)}` : ''))
  if (rangos.some(Boolean)) fila('', rangos, { x, y: (y += 38), ancho, px: 24, tono: 'tenue' })
  const finPanel = (y += 44)

  // Cada gasto, con los mismos que se ven en la página.
  c.fillStyle = color('tinta')
  fuente(32, 700)
  c.fillText('Gastos al mes', M, (y += 62))
  if (nombres.length > 1) fila('', nombres, { x: M, y, ancho: ANCHO, px: 26, peso: 600 })
  y += 14
  i.lados[0]!.tramos.forEach((t, n) => {
    const valores = i.lados.map((l) => l.tramos[n]!.valor)
    if (t.id !== 'alquiler' && !valores.some((v) => v > 0)) return
    linea(M, (y += 8), ANCHO, 'linea')
    fila(t.nombre, valores.map((v) => dinero(v, i.moneda)), { x: M, y: (y += 40), ancho: ANCHO, px: 27 })
    y += 8
  })
  c.fillStyle = color('tenue')
  y = parrafo(`Estimación sin decimales. ${i.fuentes.join('. ')}`, M, y + 28, ANCHO, 18, 400, 6)

  // El fondo va al final, por debajo de lo dibujado, cuando ya se sabe cuánto ocupa.
  c.globalCompositeOperation = 'destination-over'
  c.fillStyle = color('suave')
  c.beginPath()
  c.roundRect(M, 144, ANCHO, finPanel - 144, 32)
  c.fill()
  c.fillStyle = color('papel')
  c.fillRect(0, 0, LADO, TOPE)
  const final = lienzoDe(Math.ceil(y + 56))
  final.c.drawImage(lienzo, 0, 0)
  return new Promise((si, no) => final.lienzo.toBlob((b) => (b ? si(b) : no(new Error('No se pudo crear la imagen'))), 'image/png'))
}
