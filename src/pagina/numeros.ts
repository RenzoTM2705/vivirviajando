const SIMBOLOS: Record<string, string> = { PEN: 'S/', USD: 'US$', EUR: '€' }
export const simbolo = (moneda: string) => SIMBOLOS[moneda] ?? moneda

/**
 * Lee lo que escribe una persona: «4500», «4,500», «4.500» o «1,234.50».
 * Un solo separador seguido de tres cifras se toma como de miles.
 */
export function leerNumero(texto: string): number | null {
  const t = texto.replace(/\s/g, '')
  if (!/^\d[\d.,]*$/.test(t)) return null
  if (/^[1-9]\d{0,2}([.,])\d{3}(\1\d{3})*$/.test(t)) return Number(t.replace(/[.,]/g, ''))
  const m = /^(\d+|[1-9]\d{0,2}(?:,\d{3})+|[1-9]\d{0,2}(?:\.\d{3})+)(?:([.,])(\d*))?$/.exec(t)
  if (!m) return null
  const [, entero = '', separador, decimales] = m
  if (separador && entero.includes(separador)) return null
  return Number(`${entero.replace(/[.,]/g, '')}.${decimales || 0}`)
}

const miles = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
/** Sin decimales y sin más redondeo. En Perú los miles van con coma. El espacio no permite cortar la línea. */
export const dinero = (n: number, moneda: string) =>
  `${Math.round(n) < 0 ? '−' : ''}${simbolo(moneda)}\u00a0${miles.format(Math.abs(n))}`

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre']
export const mesYAnio = (fecha: string) => `${MESES[Number(fecha.slice(5, 7)) - 1]} de ${fecha.slice(0, 4)}`
export const fechaLarga = (fecha: string) => `${Number(fecha.slice(8, 10))} de ${mesYAnio(fecha)}`

/** Fecha de hoy en Perú, AAAA-MM-DD. */
export const fechaEnLima = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
