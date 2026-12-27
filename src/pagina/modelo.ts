/** De lo que escribe la persona a lo que muestra la página. Sin interfaz, para poder probarlo. */
import type { Alquiler, Cambio, Canasta, Pais } from '../datos/esquema.ts'
import type { Rubro } from '../datos/rubros.ts'
import { confianza } from '../datos/proteccion.ts'
import {
  calcularCosto, cobroEnDivisa, comparar, costoEn, estimarAlquiler, exacto, gastosDePartida,
  MARGEN_ALQUILER, METROS, porFactor, promedioMensual, tasaEntre, type Costo, type Gastos, type Importe, type Perfil, type Veredicto,
} from '../motor/index.ts'
import { DISTRITOS_SIN_ALQUILER } from './lima.ts'
import { leerNumero } from './numeros.ts'

export type Datos = { alquileres: Alquiler[]; paises: Pais[]; canasta: Canasta; cambio: Cambio }

export const GRUPOS = [
  { id: 'comida', nombre: 'Comida', rubros: ['alimentos', 'restaurantes', 'alcoholTabaco'] },
  { id: 'transporte', nombre: 'Transporte', rubros: ['transporte'] },
  { id: 'salud', nombre: 'Salud', rubros: ['salud'] },
  { id: 'casa', nombre: 'Ropa y casa', rubros: ['ropa', 'muebles'] },
  { id: 'resto', nombre: 'Internet, ocio y otros', rubros: ['comunicaciones', 'ocio', 'otros'] },
  { id: 'educacion', nombre: 'Educación', rubros: ['educacion'] },
] as const satisfies readonly { id: string; nombre: string; rubros: readonly Rubro[] }[]
export type IdGrupo = (typeof GRUPOS)[number]['id']
export type IdGasto = IdGrupo | 'alquiler' | 'fijos'

/** Gasto que cuesta lo mismo se viva donde se viva, en la moneda en que se cobra. */
export type Fijo = { nombre: string; monto: string; moneda: MonedaVista }
export const MAX_FIJOS = 8

export type Modo = 'explorar' | 'oferta' | 'divisa'
export type MonedaVista = 'PEN' | 'USD' | 'EUR'

/** Los importes se guardan como texto, tal como se escriben. */
export type Estado = {
  modo: Modo
  /** Identificador del distrito, u `otro` si vive en otra parte de Perú. */
  origen: string
  perfil: Perfil
  neto: string
  /** `pais/XXX`. */
  destino: string
  oferta: string
  pagas: '12' | '13' | '14'
  moneda: MonedaVista
  rentaAqui: string
  rentaAlla: string
  gastos: Record<IdGrupo, string>
  /** Lo que se pagará en el destino, en su moneda. Vacío: se estima. */
  gastosAlla: Record<IdGrupo, string>
  /** Gastos que se seguirán pagando igual, en soles, al mudarse. */
  iguales: IdGrupo[]
  fijos: Fijo[]
  monedaCobro: 'USD' | 'EUR'
  netoDivisa: string
  comision: string
  alquilerEnDivisa: boolean
}

export const NETO_EJEMPLO = '4,500'
/** Alquiler de ejemplo en España, en euros. Se señala como ejemplo en la página. */
export const RENTA_EJEMPLO = '900'
const VACIOS: Record<IdGrupo, string> = { comida: '', transporte: '', salud: '', casa: '', resto: '', educacion: '' }
export const INICIAL: Estado = {
  modo: 'explorar', origen: 'lima/jesus-maria', perfil: 'sola', neto: NETO_EJEMPLO, destino: 'pais/ESP',
  oferta: '', pagas: '12', moneda: 'PEN', rentaAqui: '', rentaAlla: RENTA_EJEMPLO,
  gastos: VACIOS, gastosAlla: VACIOS,
  iguales: [], fijos: [],
  monedaCobro: 'USD', netoDivisa: '1,500', comision: '2', alquilerEnDivisa: false,
}

/** Al cambiar de destino, la oferta, el alquiler y los gastos de allá dejan de valer: son de otro lugar y otra moneda. */
export function cambiar(e: Estado, cambio: Partial<Estado>): Estado {
  const nuevo = { ...e, ...cambio }
  if (cambio.destino !== undefined && cambio.destino !== e.destino) Object.assign(nuevo, { oferta: '', rentaAlla: '', gastosAlla: VACIOS, pagas: '12' })
  if (cambio.origen !== undefined && cambio.origen !== e.origen) nuevo.rentaAqui = ''
  return nuevo
}

export type Campo = 'neto' | 'oferta' | 'rentaAqui' | 'rentaAlla' | 'netoDivisa' | 'comision' | IdGrupo | `alla-${IdGrupo}` | `fijo${number}`
export type Errores = Partial<Record<Campo, string>>

const MAXIMO = 1e9
function leerCampo(texto: string, campo: Campo, errores: Errores, { cero = false, tope = MAXIMO, decimal = false } = {}): number | null {
  if (texto.trim() === '') return null
  // En un porcentaje, «1.625» son decimales, no miles.
  const n = decimal ? (/^\s*\d+([.,]\d*)?\s*$/.test(texto) ? parseFloat(texto.replace(',', '.')) : null) : leerNumero(texto)
  if (n === null) errores[campo] = 'Escribe solo números, por ejemplo 4,500.'
  else if (n > tope) errores[campo] = decimal ? `No puede pasar del ${tope} %.` : 'Es demasiado alto. Revisa si sobran ceros.'
  else if (n === 0 && !cero) errores[campo] = 'Debe ser mayor que cero.'
  else return n
  return null
}

export type Tramo = { id: IdGasto; nombre: string; valor: number; fijo: boolean }
export type Lado = {
  nombre: string
  neto: number
  /** El mismo sueldo en la moneda del lugar. */
  netoLocal: { valor: number; moneda: string }
  tramos: Tramo[]
  total: number
  queda: Importe
  alquiler: { valor: number; margen: number | null }
}

type Lugar = { id: string; nombre: string; pais: Pais; alquiler: Alquiler | null }

function buscarLugar(id: string, d: Datos): Lugar {
  const a = d.alquileres.find((x) => x.id === id) ?? null
  const distrito = a ? undefined : DISTRITOS_SIN_ALQUILER.find((x) => x.id === id)
  const codigo = id === 'otro' || distrito ? 'PER' : id.startsWith('pais/') ? id.slice(5) : null
  const pais = d.paises.find((p) => p.codigo === (codigo ?? a?.pais))
  if (!pais) throw new Error(`Lugar desconocido: ${id}`)
  return { id, pais, alquiler: a, nombre: id === 'otro' ? 'tu ciudad' : (distrito?.nombre ?? a?.zona ?? a?.ciudad ?? pais.nombre) }
}

/** Alquiler que se usará: el escrito, el estimado o ninguno si hay que pedirlo. */
function alquilerDe(l: Lugar, escrito: number | null, perfil: Perfil, d: Datos, hoy: string) {
  if (escrito !== null) return { importe: exacto(escrito), margen: null }
  const importe = l.alquiler && estimarAlquiler(l.alquiler, l.pais, METROS[perfil], d.cambio.tasas, hoy)
  return importe && l.alquiler ? { importe, margen: MARGEN_ALQUILER[confianza(l.alquiler, hoy)] } : null
}

/** Reparte el gasto escrito de un grupo entre sus rubros, en la proporción del promedio. */
function gastosDe(e: Estado, d: Datos, errores: Errores): Gastos {
  const g = gastosDePartida(d.canasta, e.perfil)
  for (const { id, rubros } of GRUPOS) {
    const n = leerCampo(e.gastos[id], id, errores, { cero: true })
    if (n === null) continue
    Object.assign(g, repartir(n, rubros, g))
  }
  return g
}

function repartir(n: number, rubros: readonly Rubro[], pesos: Gastos): Partial<Gastos> {
  const suma = rubros.reduce((s, r) => s + pesos[r], 0)
  return Object.fromEntries(rubros.map((r) => [r, suma > 0 ? (pesos[r] * n) / suma : n / rubros.length]))
}

/** Gastos escritos para el destino. Los fijos no cuentan: ya se sabe cuánto costarán. */
function propiosDe(e: Estado, d: Datos, errores: Errores): Partial<Gastos> {
  const pesos = gastosDePartida(d.canasta, e.perfil)
  const propios: Partial<Gastos> = {}
  for (const { id, rubros } of GRUPOS) {
    if (e.iguales.includes(id)) continue
    const n = leerCampo(e.gastosAlla[id], `alla-${id}`, errores, { cero: true })
    if (n !== null) Object.assign(propios, repartir(n, rubros, pesos))
  }
  return propios
}

const rubrosFijos = (e: Estado) => GRUPOS.filter((g) => e.iguales.includes(g.id)).flatMap((g) => [...g.rubros])

/** Suma de los gastos fijos: todos en soles y, aparte, los que ya están en `moneda`. */
function fijosDe(e: Estado, d: Datos, errores: Errores) {
  let soles = 0, enMoneda = 0
  e.fijos.forEach((x, i) => {
    const n = leerCampo(x.monto, `fijo${i}`, errores, { cero: true }) ?? 0
    soles += n * tasaEntre(x.moneda, 'PEN', d.cambio.tasas)
    if (x.moneda === e.monedaCobro) enMoneda += n
  })
  return { soles, enMoneda }
}

/** Alquiler que se estimaría en ese lugar, en su moneda, para mostrarlo como referencia. */
export function alquilerEstimado(id: string, perfil: Perfil, d: Datos, hoy: string): number | null {
  return alquilerDe(buscarLugar(id, d), null, perfil, d, hoy)?.importe.valor ?? null
}

/** Gasto mensual de partida de cada grupo en soles, para mostrarlo como referencia. */
export function gastosEstimados(d: Datos, perfil: Perfil): Record<IdGrupo, number> {
  const g = gastosDePartida(d.canasta, perfil)
  return Object.fromEntries(GRUPOS.map(({ id, rubros }) => [id, rubros.reduce((s, r) => s + g[r], 0)])) as Record<IdGrupo, number>
}

/** Lo que se estima para cada grupo en el destino, en su moneda, sin contar lo escrito para allá. */
export function estimadosAlla(e: Estado, d: Datos): Record<IdGrupo, number> {
  const peru = d.paises.find((p) => p.codigo === 'PER')!
  const c = calcularCosto(gastosDe(e, d, {}), exacto(0), buscarLugar(e.destino, d).pais, peru, { iguales: rubrosFijos(e), tasas: d.cambio.tasas })
  return Object.fromEntries(GRUPOS.map(({ id, rubros }) => [id, rubros.reduce((s, r) => s + c.rubros[r].valor, 0)])) as Record<IdGrupo, number>
}

function lado(nombre: string, neto: number, queda: Importe, costo: Costo, margen: number | null, moneda: string, d: Datos, iguales: readonly IdGrupo[] = []): Lado {
  const f = tasaEntre(costo.moneda, moneda, d.cambio.tasas)
  const c = costoEn(moneda, costo, d.cambio.tasas)
  const tramos: Tramo[] = [
    { id: 'alquiler' as const, nombre: 'Alquiler', valor: c.alquiler.valor, fijo: false },
    ...GRUPOS.map((g) => ({ id: g.id, nombre: g.nombre, valor: g.rubros.reduce((s, r) => s + c.rubros[r].valor, 0), fijo: iguales.includes(g.id) })),
    { id: 'fijos' as const, nombre: 'Otros fijos', valor: c.fijos, fijo: true },
  ]
  return {
    nombre, neto: neto * f, netoLocal: { valor: neto, moneda: costo.moneda }, tramos, total: c.total.valor,
    queda: porFactor(queda, f), alquiler: { valor: c.alquiler.valor, margen },
  }
}

export type Falta = 'neto' | 'rentaAqui' | 'rentaAlla' | 'netoDivisa' | 'gastos'
/** Dentro del margen de error solo se dice «parecido» si la oferta casi coincide; si no, «quizá». */
export type Conclusion = Veredicto | 'quiza-mejor' | 'quiza-peor'
const CASI_IGUAL = 0.05

function concluir(v: Veredicto | null, oferta: number, r: ReturnType<typeof comparar>): Conclusion | null {
  if (v === null || v === 'no-cubre') return v
  // Hoy no alcanza y allá sí: es una mejora, segura solo si también cubre el alquiler más alto.
  if (r.quedaOrigen.valor < 0) return r.quedaDestino!.min >= 0 ? 'mejor' : 'quiza-mejor'
  const razon = oferta / r.sueldoParaVivirIgual.valor - 1
  return v !== 'parecido' || Math.abs(razon) <= CASI_IGUAL ? v : razon > 0 ? 'quiza-mejor' : 'quiza-peor'
}

export type Vista = { errores: Errores } & (
  | { tipo: 'incompleto'; falta: Falta | null }
  | {
      tipo: 'comparacion'
      aqui: Lado
      alla: Lado
      /** `null` si no hay oferta: el destino se dibuja con el sueldo que haría falta. */
      veredicto: Conclusion | null
      /** Con el sueldo de hoy no se cubren los gastos estimados en Perú. */
      hoyFalta: boolean
      igual: Importe
      igualLocal: { valor: number; moneda: string }
    }
  | { tipo: 'divisa'; aqui: Lado; cambio: number; minimo: Importe; escenarios: { variacion: number; cambio: number; queda: Importe }[] }
)

export function calcular(e: Estado, d: Datos, hoy: string): Vista {
  const errores: Errores = {}
  const { tasas } = d.cambio
  const origen = buscarLugar(e.origen, d)
  const peru = origen.pais
  const gastos = gastosDe(e, d, errores)
  const fijos = fijosDe(e, d, errores)
  const rentaAqui = leerCampo(e.rentaAqui, 'rentaAqui', errores, { cero: true })
  const aqui = alquilerDe(origen, rentaAqui, e.perfil, d, hoy)
  const incompleto = (falta: Falta | null): Vista => ({ tipo: 'incompleto', falta, errores })

  if (e.modo === 'divisa') {
    const neto = leerCampo(e.netoDivisa, 'netoDivisa', errores)
    const comision = leerCampo(e.comision, 'comision', errores, { cero: true, tope: 20, decimal: true }) ?? 0
    if (Object.keys(errores).length) return incompleto(null)
    if (neto === null) return incompleto('netoDivisa')
    if (!aqui) return incompleto('rentaAqui')
    const costo = calcularCosto(gastos, aqui.importe, peru, peru, { fijos: fijos.soles, tasas })
    const r = cobroEnDivisa(neto, e.monedaCobro, costo, tasas, { comision: comision / 100, alquilerEnLaMisma: e.alquilerEnDivisa, fijosEnLaMisma: fijos.enMoneda })
    const queda = r.escenarios.find((x) => x.variacion === 0)!.queda
    // Lo que de verdad llega en soles, ya descontada la comisión.
    const recibido = Math.max(costo.total.valor + queda.valor, 1)
    return {
      tipo: 'divisa', errores, cambio: r.cambio, minimo: r.cambioMinimo, escenarios: r.escenarios,
      aqui: lado(origen.nombre, recibido, queda, costo, aqui.margen, 'PEN', d),
    }
  }

  const destino = buscarLugar(e.destino, d)
  const neto = leerCampo(e.neto, 'neto', errores)
  const rentaAlla = leerCampo(e.rentaAlla, 'rentaAlla', errores, { cero: true })
  const oferta = e.modo === 'oferta' ? leerCampo(e.oferta, 'oferta', errores) : null
  const propios = propiosDe(e, d, errores)
  const alla = alquilerDe(destino, rentaAlla, e.perfil, d, hoy)
  if (Object.keys(errores).length) return incompleto(null)
  if (neto === null) return incompleto('neto')
  if (!aqui) return incompleto('rentaAqui')
  if (!alla) return incompleto('rentaAlla')

  const sinCambio = { iguales: rubrosFijos(e), propios, fijos: fijos.soles, tasas }
  const cAqui = calcularCosto(gastos, aqui.importe, peru, peru, sinCambio)
  const cAlla = calcularCosto(gastos, alla.importe, destino.pais, peru, sinCambio)
  const netoDestino = oferta === null ? undefined : promedioMensual(oferta, Number(e.pagas))
  const r = comparar({ netoOrigen: neto, netoDestino, origen: cAqui, destino: cAlla })
  // Todo a cero y hoy no alcanza: no hay sueldo con el que dibujar el mes.
  if (netoDestino === undefined && r.sueldoParaVivirIgual.valor <= 0) return incompleto('gastos')
  const sueldoAlla = netoDestino ?? r.sueldoParaVivirIgual.valor
  const quedaAlla = r.quedaDestino ?? comparar({ netoOrigen: neto, netoDestino: sueldoAlla, origen: cAqui, destino: cAlla }).quedaDestino!
  const f = tasaEntre(destino.pais.moneda, e.moneda, tasas)

  return {
    tipo: 'comparacion', errores, veredicto: concluir(r.veredicto, sueldoAlla, r), hoyFalta: r.quedaOrigen.valor < 0,
    aqui: lado(origen.nombre, neto, r.quedaOrigen, cAqui, aqui.margen, e.moneda, d, e.iguales),
    alla: lado(destino.nombre, sueldoAlla, quedaAlla, cAlla, alla.margen, e.moneda, d, e.iguales),
    igual: porFactor(r.sueldoParaVivirIgual, f),
    igualLocal: { valor: r.sueldoParaVivirIgual.valor, moneda: destino.pais.moneda },
  }
}
