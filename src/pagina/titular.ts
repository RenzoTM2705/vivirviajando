import type { Estado, Falta, Vista } from './modelo.ts'
import { dinero, leerNumero } from './numeros.ts'

/** La respuesta en una frase. */
export function titularDe(v: Vista, e: Estado, destino: string): string {
  if (v.tipo === 'incompleto') {
    const FALTA: Record<Falta, string> = {
      neto: 'Escribe tu sueldo', netoDivisa: 'Escribe tu sueldo', rentaAqui: 'Escribe tu alquiler de hoy',
      rentaAlla: `Escribe el alquiler en ${destino}`, gastos: 'No queda ningún gasto que cubrir',
    }
    return v.falta ? FALTA[v.falta] : 'Revisa lo que está marcado'
  }
  if (v.tipo === 'divisa') {
    return v.aqui.queda.valor < 0 ? 'Ese sueldo no cubre tus gastos' : `Te quedarían ${dinero(v.aqui.queda.valor, 'PEN')} al mes`
  }
  const donde = v.alla.nombre
  switch (v.veredicto) {
    case 'mejor': return `Vivirías mejor en ${donde}`
    case 'quiza-mejor': return `Quizá vivas mejor en ${donde}`
    case 'quiza-peor': return `Quizá vivas peor en ${donde}`
    case 'parecido': return `Vivirías muy parecido en ${donde}`
    case 'peor': return `Vivirías peor en ${donde}`
    case 'no-cubre': return `Ese sueldo no cubre tus gastos en ${donde}`
    case null: return `Necesitas ${dinero(v.igual.valor, e.moneda)} al mes en ${donde}`
  }
}

/** La pregunta, sin nada de la respuesta. */
export const preguntaDe = (e: Estado, destino: string) =>
  e.modo === 'divisa' ? `¿Me alcanza cobrando en ${e.monedaCobro === 'USD' ? 'dólares' : 'euros'}?` : `¿Me conviene mudarme a ${destino}?`

/** La cifra que acompaña al titular, para la imagen. */
export function detalleDe(v: Vista, e: Estado): string {
  if (v.tipo === 'comparacion') {
    const rango = `entre ${dinero(v.igual.min, e.moneda)} y ${dinero(v.igual.max, e.moneda)}`
    if (v.veredicto === null) return `E${rango.slice(1)}${v.hoyFalta ? ', solo para cubrir los gastos' : ''}`
    return `${v.hoyFalta ? 'Para cubrir los gastos' : 'Para vivir igual'}: ${dinero(v.igual.valor, e.moneda)}, ${rango}`
  }
  if (v.tipo === 'divisa') {
    const minimo = Number.isFinite(v.minimo) && v.minimo > 0 ? `. Alcanza si no baja de S/\u00a0${v.minimo.toFixed(3)}` : ''
    return `Cobras ${dinero(leerNumero(e.netoDivisa) ?? 0, e.monedaCobro)}, con el ${e.monedaCobro === 'USD' ? 'dólar' : 'euro'} a S/\u00a0${v.cambio.toFixed(3)}${minimo}`
  }
  return ''
}
