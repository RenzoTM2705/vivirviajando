/** Dibuja la imagen para compartir en el propio navegador: ningún importe sale de él. */
import { textoNeto, type Lado } from './modelo.ts'
import { aprox } from './numeros.ts'

export type Imagen = {
  titulo: string
  subtitulo: string
  /** Vacío si la persona no quiso incluir sus importes. */
  lados: Lado[]
  moneda: string
  /** El sueldo del destino es el que haría falta, no una oferta. */
  necesario: boolean
  fuentes: string[]
  web: string
}
const LADO = 1080
const M = 72
const ANCHO = LADO - 2 * M

export async function dibujar(i: Imagen): Promise<Blob> {
  const lienzo = document.createElement('canvas')
  lienzo.width = lienzo.height = LADO
  const c = lienzo.getContext('2d')
  if (!c) throw new Error('El navegador no permite dibujar la imagen')
  const css = getComputedStyle(document.documentElement)
  const color = (n: string) => css.getPropertyValue(`--color-${n}`).trim()
  const letra = getComputedStyle(document.body).fontFamily
  const fuente = (px: number, peso = 400) => { c.font = `${peso} ${px}px ${letra}` }
  const logo = new Image(869, 210)
  logo.src = '/logo.svg'
  await Promise.all([logo.decode(), ...[400, 600, 700].map((p) => document.fonts.load(`${p} 40px ${letra}`))])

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

  c.fillStyle = color('papel')
  c.fillRect(0, 0, LADO, LADO)
  c.drawImage(logo, M - 4, 52, 290, 70)
  c.fillStyle = color('verde')
  c.textAlign = 'right'
  fuente(26, 600)
  c.fillText(i.web, LADO - M, 104)
  c.textAlign = 'left'
  const conCifras = i.lados.length > 0
  const alto = conCifras ? 330 : i.fuentes.length ? 700 : LADO - 144 - M
  c.fillStyle = color('suave')
  c.beginPath()
  c.roundRect(M, 144, ANCHO, alto, 32)
  c.fill()
  c.fillStyle = color('tinta')
  const y = parrafo(i.titulo, M + 48, conCifras ? 176 : i.fuentes.length ? 300 : 390, ANCHO - 96, conCifras ? 64 : 92, 700, conCifras ? 2 : 4, 1.12)
  c.fillStyle = color('tenue')
  parrafo(i.subtitulo, M + 48, y + 22, ANCHO - 96, 32, 400, 2)

  if (conCifras) {
    const paso = ANCHO / i.lados.length
    i.lados.forEach((l, n) => {
      const x = M + n * paso
      const ancho = paso - 32
      c.fillStyle = color('tenue')
      parrafo(`${l.queda.valor < 0 ? 'Faltan' : 'Queda'} en ${l.nombre}`, x, 506, ancho, 30, 400, 1)
      c.fillStyle = color('tinta')
      parrafo(aprox(Math.abs(l.queda.valor), i.moneda), x, 546, ancho, 54, 700, 1)
      c.fillStyle = color('tenue')
      parrafo(`${n === 1 && i.necesario ? 'Sueldo necesario' : 'Sueldo'} ${textoNeto(l, i.moneda)}, gastos ${aprox(l.total, i.moneda)}`, x, 618, ancho, 24, 400, 2)
    })
    const maximo = Math.max(1, ...i.lados.flatMap((l) => [l.neto, l.total]))
    i.lados.forEach((l, n) => {
      const arriba = 720 + n * 84
      c.fillStyle = color('tenue')
      fuente(24)
      c.fillText(l.nombre === 'tu ciudad' ? 'Tu ciudad' : l.nombre, M, arriba)
      c.fillStyle = color('suave')
      c.fillRect(M, arriba + 14, (l.neto / maximo) * ANCHO, 26)
      c.fillStyle = color(n === 0 && i.lados.length > 1 ? 'medio' : 'verde')
      c.fillRect(M, arriba + 14, (l.total / maximo) * ANCHO, 26)
    })
  }
  c.fillStyle = color('tenue')
  if (conCifras) {
    fuente(22)
    c.fillText(`Estimación; lo calculado va redondeado. Barra oscura: gastos.${i.lados.some((l) => l.queda.valor > 0) ? ' Barra clara: lo que queda.' : ''}`, M, 900)
    parrafo(i.fuentes.join('. '), M, 912, ANCHO, 18, 400, 6)
  } else if (i.fuentes.length) parrafo(`Estimación. ${i.fuentes.join('. ')}`, M, 868, ANCHO, 20, 400, 7)
  return new Promise((si, no) => lienzo.toBlob((b) => (b ? si(b) : no(new Error('No se pudo crear la imagen'))), 'image/png'))
}
