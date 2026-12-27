import type { Estado, Falta, Vista } from './modelo.ts'
import { dinero } from './numeros.ts'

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

/** Título sin importes: la conclusión, si la hay, o la pregunta. */
export const titularSinImportes = (v: Vista, e: Estado, destino: string) =>
  v.tipo === 'comparacion' && v.veredicto ? titularDe(v, e, destino) : preguntaDe(e, destino)
