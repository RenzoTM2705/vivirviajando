/** Lógica común de las propuestas: formulario, cálculo con el motor real y textos. Cada página solo dibuja. */
import alquileres from '../../datos/alquileres.json' with { type: 'json' }
import paises from '../../datos/paises.json' with { type: 'json' }
import cambio from '../../datos/cambio.json' with { type: 'json' }
import canasta from '../../datos/canasta-lima.json' with { type: 'json' }
import type { Alquiler, Canasta, Pais, Rubro } from '../../src/datos/esquema.ts'
import {
  calcularCosto, comparar, costoEn, estimarAlquiler, exacto, gastosDePartida, METROS, porFactor, tasaEntre,
  type Costo, type Perfil,
} from '../../src/motor/index.ts'

const HOY = new Date().toISOString().slice(0, 10)
const lista = alquileres as Alquiler[]
const pais = (c: string) => (paises as unknown as Pais[]).find((p) => p.codigo === c)!
const tasas = cambio.tasas as Record<string, { valor: number; fechaDato: string }>
const SIMBOLO: Record<string, string> = { PEN: 'S/', USD: 'US$', EUR: '€', CAD: 'CAD' }

const GRUPOS: { id: string; nombre: string; rubros: Rubro[] }[] = [
  { id: 'comida', nombre: 'Comida', rubros: ['alimentos', 'restaurantes', 'alcoholTabaco'] },
  { id: 'transporte', nombre: 'Transporte', rubros: ['transporte'] },
  { id: 'salud', nombre: 'Salud', rubros: ['salud'] },
  { id: 'casa', nombre: 'Ropa y casa', rubros: ['ropa', 'muebles'] },
  { id: 'resto', nombre: 'Internet, ocio y otros', rubros: ['comunicaciones', 'ocio', 'educacion', 'otros'] },
]

const estado = {
  distrito: 'lima/jesus-maria', perfil: 'sola' as Perfil, neto: 4500, ciudad: 'barcelona',
  oferta: 2600 as number | null, moneda: 'PEN', rentaAqui: null as number | null, rentaAlla: null as number | null,
}

const numero = (n: number) => Math.round(n).toLocaleString('en-US')
const redondo = (n: number) => { const p = Math.abs(n) >= 2000 ? 50 : 10; return Math.round(n / p) * p }
const dinero = (n: number, m = estado.moneda) => `${n < 0 ? '−' : ''}${SIMBOLO[m]}\u00a0${numero(Math.abs(n))}`

function calcular() {
  const a = lista.find((x) => x.id === estado.distrito)!
  const b = lista.find((x) => x.id === estado.ciudad)!
  const pa = pais(a.pais), pb = pais(b.pais)
  const metros = METROS[estado.perfil]
  const gastos = gastosDePartida(canasta as Canasta, estado.perfil)
  const estA = estimarAlquiler(a, pa, metros, tasas, HOY)
  const estB = estimarAlquiler(b, pb, metros, tasas, HOY)
  const origen = calcularCosto(gastos, estado.rentaAqui === null ? (estA ?? exacto(0)) : exacto(estado.rentaAqui), pa, pa)
  const destino = calcularCosto(gastos, estado.rentaAlla === null ? (estB ?? exacto(0)) : exacto(estado.rentaAlla), pb, pa)
  const r = comparar({ netoOrigen: estado.neto, netoDestino: estado.oferta ?? undefined, origen, destino })
  const m = estado.moneda
  const fa = tasaEntre('PEN', m, tasas), fb = tasaEntre(pb.moneda, m, tasas)
  const lado = (c: Costo, neto: number, f: number, nombre: string) => {
    const e = costoEn(m, c, tasas)
    const grupos = [
      { id: 'alquiler', nombre: 'Alquiler', valor: e.alquiler.valor },
      ...GRUPOS.map((g) => ({ id: g.id, nombre: g.nombre, valor: g.rubros.reduce((s, x) => s + e.rubros[x].valor, 0) })),
    ]
    return { nombre, neto: neto * f, total: e.total.valor, queda: neto * f - e.total.valor, grupos }
  }
  const igual = r.sueldoParaVivirIgual
  const ciudad = b.ciudad
  const conOferta = estado.oferta !== null
  const frase =
    r.veredicto === 'mejor' ? `Vivirías mejor en ${ciudad}` :
    r.veredicto === 'parecido' ? `Vivirías parecido en ${ciudad}` :
    r.veredicto === 'peor' ? `Vivirías peor en ${ciudad}` :
    r.veredicto === 'no-cubre' ? `Ese sueldo no cubre tus gastos en ${ciudad}` :
    `¿Cuánto necesitas en ${ciudad}?`
  const aqui = lado(origen, estado.neto, fa, a.zona || a.ciudad)
  // Sin oferta se dibuja el destino con el sueldo que haría falta.
  const alla = lado(destino, estado.oferta ?? igual.valor, fb, ciudad)
  return {
    aqui, alla, ciudad, conOferta, veredicto: r.veredicto ?? 'sin-oferta', frase,
    igual: porFactor(igual, fb), monedaDestino: pb.moneda,
    textos: {
      frase, ciudad, distrito: aqui.nombre,
      igual: dinero(redondo(igual.valor * fb)),
      igualLocal: dinero(redondo(igual.valor), pb.moneda),
      rango: `entre ${dinero(redondo(igual.min * fb))} y ${dinero(redondo(igual.max * fb))}`,
      aquiNeto: dinero(aqui.neto), aquiTotal: dinero(redondo(aqui.total)), aquiQueda: dinero(redondo(aqui.queda)),
      allaNeto: dinero(redondo(alla.neto)), allaTotal: dinero(redondo(alla.total)), allaQueda: dinero(redondo(alla.queda)),
      aquiQuedaRotulo: aqui.queda < 0 ? 'Te falta' : 'Te queda', allaQuedaRotulo: alla.queda < 0 ? 'Te falta' : 'Te queda',
      aquiQuedaAbs: dinero(redondo(Math.abs(aqui.queda))), allaQuedaAbs: dinero(redondo(Math.abs(alla.queda))),
      allaSueldoRotulo: conOferta ? 'Oferta' : 'Sueldo para vivir igual',
      monedaDestino: SIMBOLO[pb.moneda]!,
      mide: b.mide.toLowerCase().replace('per', 'PER'),
      fecha: new Date(`${b.fechaDato}T12:00:00`).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' }),
      cambio: `1 US$ = S/ ${(1 / tasas.USD!.valor).toFixed(2)} · 1 € = S/ ${(1 / tasas.EUR!.valor).toFixed(2)}`,
    } as Record<string, string>,
    estimadoAqui: Math.round(estA?.valor ?? 0), estimadoAlla: Math.round(estB?.valor ?? 0),
  }
}
export type Resultado = ReturnType<typeof calcular>

function iniciar(dibujar: (r: Resultado, u: { dinero: typeof dinero; redondo: typeof redondo }) => void) {
  const $ = <T extends Element>(s: string) => [...document.querySelectorAll<T>(s)]
  const opciones = (campo: string, xs: [string, string][]) =>
    $<HTMLSelectElement>(`select[data-campo="${campo}"]`).forEach((s) => s.replaceChildren(...xs.map(([v, t]) => new Option(t, v))))
  const porNombre = (x: [string, string], y: [string, string]) => x[1].localeCompare(y[1], 'es')
  opciones('distrito', lista.filter((x) => x.pais === 'PER').map((x) => [x.id, x.zona] as [string, string]).sort(porNombre))
  opciones('ciudad', lista.filter((x) => x.pais !== 'PER').map((x) => [x.id, x.ciudad] as [string, string]).sort(porNombre))
  opciones('perfil', [['sola', 'una persona'], ['pareja', 'una pareja']])

  const pintar = () => {
    const r = calcular()
    $<HTMLElement>('[data-t]').forEach((e) => { e.textContent = r.textos[e.dataset.t!] ?? '' })
    $<HTMLElement>('[data-si]').forEach((e) => { e.hidden = (e.dataset.si === 'oferta') !== r.conOferta })
    $<HTMLInputElement>('input[data-campo="rentaAqui"]').forEach((e) => { e.placeholder = String(r.estimadoAqui) })
    $<HTMLInputElement>('input[data-campo="rentaAlla"]').forEach((e) => { e.placeholder = String(r.estimadoAlla) })
    document.documentElement.dataset.veredicto = r.veredicto
    dibujar(r, { dinero, redondo })
  }
  const e = estado as Record<string, unknown>
  $<HTMLInputElement | HTMLSelectElement>('[data-campo]').forEach((c) => {
    const campo = c.dataset.campo!
    const esRadio = c.type === 'radio'
    if (esRadio) (c as HTMLInputElement).checked = c.value === e[campo]
    else c.value = String(e[campo] ?? '')
    c.addEventListener(c instanceof HTMLSelectElement || esRadio ? 'change' : 'input', () => {
      if (c.type === 'number') {
        const n = c.value === '' ? null : Number(c.value)
        const valido = n === null ? campo !== 'neto' : Number.isFinite(n) && (campo.startsWith('renta') ? n >= 0 : n > 0)
        c.toggleAttribute('aria-invalid', false)
        if (!valido) return c.setAttribute('aria-invalid', 'true')
        e[campo] = n
      } else e[campo] = c.value
      if (campo === 'ciudad') {
        // La oferta y el alquiler anteriores estaban en otra moneda.
        estado.oferta = null; estado.rentaAlla = null
        $<HTMLInputElement>('[data-campo="oferta"],[data-campo="rentaAlla"]').forEach((x) => { x.value = '' })
      }
      pintar()
    })
  })
  pintar()
}
;(globalThis as Record<string, unknown>).MM = { iniciar }
