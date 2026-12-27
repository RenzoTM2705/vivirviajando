/** Rutas de la web y enlace para compartir. El sueldo solo viaja si la persona lo pide, y siempre tras `#`, que no llega al servidor. */
import { DISTRITOS_SIN_ALQUILER } from './lima.ts'
import { cambiar, GRUPOS, INICIAL, MAX_FIJOS, type Datos, type Estado, type MonedaVista } from './modelo.ts'
import { slug } from './slug.ts'

export { slug }

export const RUTA_COBRO = '/cobro-en-dolares'

export function rutaDe(destino: string, d: Pick<Datos, 'paises'>): string {
  return `/pais/${slug(d.paises.find((p) => p.codigo === destino.slice(5))!.nombre)}`
}

const TEXTOS = {
  neto: 'neto', oferta: 'oferta', rentaAqui: 'alquiler-hoy', rentaAlla: 'alquiler-destino', netoDivisa: 'cobro', comision: 'comision',
} as const satisfies Partial<Record<keyof Estado, string>>
type CampoTexto = keyof typeof TEXTOS

/** Importes que usa cada situación: los de las demás no se comparten. */
const USA: Record<Estado['modo'], readonly CampoTexto[]> = {
  explorar: ['neto', 'rentaAqui', 'rentaAlla'],
  oferta: ['neto', 'rentaAqui', 'rentaAlla', 'oferta'],
  divisa: ['netoDivisa', 'comision', 'rentaAqui'],
}

/** Ruta con los datos de la comparación. Sin `conImportes` lleva solo lugar, hogar, situación y moneda. */
export function enlaceDe(e: Estado, d: Pick<Datos, 'paises'>, conImportes: boolean): string {
  const q = new URLSearchParams({ desde: e.origen, hogar: e.perfil })
  if (e.modo === 'divisa') q.set('cobra', e.monedaCobro)
  else q.set('ver', e.moneda)
  if (e.modo === 'oferta') q.set('modo', 'oferta')
  if (conImportes) {
    // Un campo vacío solo se escribe si tiene un valor de ejemplo que lo sustituiría al abrir el enlace.
    for (const c of USA[e.modo]) if (e[c].trim() || INICIAL[c]) q.set(TEXTOS[c], e[c].trim())
    if (e.modo === 'oferta') q.set('pagas', e.pagas)
    if (e.modo === 'divisa' && e.alquilerEnDivisa) q.set('alquiler-en-divisa', 'si')
    for (const { id } of GRUPOS) if (e.gastos[id].trim()) q.set(id, e.gastos[id].trim())
    if (e.modo !== 'divisa') for (const { id } of GRUPOS) if (e.gastosAlla[id].trim() && !e.iguales.includes(id)) q.set(`alla-${id}`, e.gastosAlla[id].trim())
    if (e.modo !== 'divisa' && e.iguales.length) q.set('iguales', e.iguales.join('.'))
    // El nombre puede ser personal: solo viajan el importe y la moneda.
    for (const f of e.fijos) if (f.monto.trim()) q.append('fijo', `${f.moneda}.${f.monto.trim()}`)
  }
  return `${e.modo === 'divisa' ? RUTA_COBRO : rutaDe(e.destino, d)}#${q}`
}

/** Lee lo que venga tras `#`. Lo desconocido o demasiado largo se ignora. */
export function leerEnlace(hash: string, inicial: Partial<Estado>, d: Datos): Estado | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''))
  const una = <T extends string>(clave: string, validas: readonly T[]) => validas.find((v) => v === q.get(clave))
  const texto = (clave: string) => {
    const v = q.get(clave)
    return v !== null && v.length <= 16 ? v : undefined
  }
  const origen = una('desde', ['otro', ...d.alquileres.filter((a) => a.pais === 'PER').map((a) => a.id), ...DISTRITOS_SIN_ALQUILER.map((x) => x.id)])
  if (!origen) return null
  const e: Estado = { ...cambiar(INICIAL, inicial), origen }
  e.perfil = una('hogar', ['sola', 'pareja']) ?? e.perfil
  e.moneda = una('ver', ['PEN', 'USD', 'EUR']) ?? e.moneda
  e.monedaCobro = una('cobra', ['USD', 'EUR']) ?? e.monedaCobro
  e.pagas = una('pagas', ['12', '13', '14']) ?? e.pagas
  if (e.modo !== 'divisa' && una('modo', ['oferta'])) e.modo = 'oferta'
  e.alquilerEnDivisa = q.get('alquiler-en-divisa') === 'si'
  for (const c of USA[e.modo]) e[c] = texto(TEXTOS[c]) ?? e[c]
  e.gastos = { ...e.gastos }
  e.gastosAlla = { ...e.gastosAlla }
  for (const { id } of GRUPOS) {
    e.gastos[id] = texto(id) ?? e.gastos[id]
    e.gastosAlla[id] = texto(`alla-${id}`) ?? e.gastosAlla[id]
  }
  const iguales = q.get('iguales')?.split('.') ?? []
  e.iguales = GRUPOS.map((g) => g.id).filter((id) => iguales.includes(id))
  e.fijos = q.getAll('fijo').slice(0, MAX_FIJOS).flatMap((x) => {
    const m = /^(PEN|USD|EUR)\.(.{1,16})$/.exec(x)
    return m ? [{ nombre: '', moneda: m[1] as MonedaVista, monto: m[2]! }] : []
  })
  return e
}
