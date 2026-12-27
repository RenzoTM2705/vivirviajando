import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { RUBROS, type Alquiler, type Cambio, type Canasta, type Pais, type Rubro } from '../src/datos/esquema.ts'
import {
  adultosEquivalentes, calcularCosto, cobroEnDivisa, comparar, costoEn, estimarAlquiler, exacto,
  gastosDePartida, gastosQueMasCambian, METROS, promedioMensual, sueldoNetoPeru, tasaEntre, type Gastos,
} from '../src/motor/index.ts'

const HOY = '2026-12-26'
const muestra = <T>(a: string): T => JSON.parse(readFileSync(`tests/muestra/${a}`, 'utf8')) as T
const canasta = muestra<Canasta>('canasta-lima.json')

// Números redondos para que cada resultado se pueda comprobar a mano.
const todos = (n: number) => Object.fromEntries(RUBROS.map((r) => [r, n])) as Record<Rubro, number>
const pais = (codigo: string, moneda: string, ppp: number, ajuste: number): Pais => ({
  codigo, nombre: codigo, moneda, ppp: todos(ppp), anioPpp: 2021, ajuste, anioAjuste: 2025, fuente: 'x', fechaConsulta: HOY,
})
const PERU = pais('PER', 'PEN', 2, 1)
const ESPANA = pais('ESP', 'EUR', 0.5, 1.2)
const tasas: Cambio['tasas'] = { EUR: { valor: 0.25, fechaDato: HOY }, USD: { valor: 0.3, fechaDato: HOY } }
const gastos: Gastos = { ...todos(0), alimentos: 800, transporte: 200 }
const lima = calcularCosto(gastos, exacto(1000), PERU, PERU) // 1000 + 1000 = 2000 soles
const bcn = calcularCosto(gastos, exacto(700), ESPANA, PERU) // 1000 × 0,5 × 1,2 ÷ 2 = 300; + 700 = 1000 €

describe('monedas', () => {
  it('cruza monedas a través del sol', () => {
    expect(tasaEntre('EUR', 'PEN', tasas)).toBe(4)
    expect(tasaEntre('EUR', 'USD', tasas)).toBeCloseTo(1.2)
    expect(tasaEntre('CLP', 'CLP', tasas)).toBe(1)
    expect(() => tasaEntre('CLP', 'PEN', tasas)).toThrow(/CLP/)
  })
})

describe('gastos de partida', () => {
  it('aplica la escala de la OCDE', () => {
    expect(adultosEquivalentes(1, 0)).toBe(1)
    expect(adultosEquivalentes(2, 0)).toBe(1.5)
    expect(adultosEquivalentes(4, 2)).toBeCloseTo(2.1)
  })
  it('una persona sola gasta más que el promedio y una pareja, 1,5 veces lo de una', () => {
    const sola = gastosDePartida(canasta, 'sola')
    // 3,2 ÷ (1 + 0,5 × 1,6 + 0,3 × 0,6) = 3,2 ÷ 1,98 = 1,616; 240 × 1,616 = 388
    expect(sola.alimentos).toBe(388)
    expect(sola.educacion).toBe(0)
    expect(gastosDePartida(canasta, 'pareja').alimentos).toBe(582)
  })
})

describe('costo', () => {
  it('coincide con el cálculo a mano', () => {
    expect(lima.total.valor).toBe(2000)
    expect(bcn.total.valor).toBeCloseTo(1000)
    expect(bcn.total.min).toBeCloseTo(970)
    expect(bcn.total.max).toBeCloseTo(1030)
  })
  it('rechaza años distintos y gastos no válidos', () => {
    expect(() => calcularCosto(gastos, exacto(1), { ...ESPANA, anioAjuste: 2026 }, PERU)).toThrow(/años/)
    expect(() => calcularCosto({ ...gastos, ocio: -1 }, exacto(1), ESPANA, PERU)).toThrow(/ocio/)
    expect(() => calcularCosto({ ...gastos, ocio: NaN }, exacto(1), ESPANA, PERU)).toThrow(/ocio/)
  })
  it('estima el alquiler por m² o completo, y no usa uno vencido', () => {
    const a: Alquiler = {
      id: 'lima/lince', ciudad: 'Lima', zona: 'Lince', pais: 'PER', moneda: 'USD', unidad: 'm2', valor: 12,
      mide: 'x', confianzaBase: 'baja', fuente: 'bcrp', fechaDato: '2026-09-30', fechaConsulta: HOY,
    }
    const r = estimarAlquiler(a, PERU, 45, tasas, HOY)! // 12 × 45 = 540 $ ÷ 0,3 = 1800 soles, ±25 %
    expect(r.valor).toBeCloseTo(1800)
    expect(r.min).toBeCloseTo(1350)
    const b: Alquiler = { ...a, id: 'barcelona', pais: 'ESP', moneda: 'EUR', unidad: 'vivienda', valor: 1100, confianzaBase: 'alta' }
    expect(estimarAlquiler(b, ESPANA, 45, tasas, HOY)!.max).toBeCloseTo(1210)
    expect(estimarAlquiler({ ...b, fechaDato: '2025-01-01' }, ESPANA, 45, tasas, HOY)).toBeNull()
    expect(() => estimarAlquiler(b, PERU, 45, tasas, HOY)).toThrow()
  })
})

describe('comparación', () => {
  it('coincide con el cálculo a mano', () => {
    const r = comparar({ netoOrigen: 3000, netoDestino: 1700, origen: lima, destino: bcn })
    expect(r.quedaOrigen.valor).toBe(1000)
    expect(r.quedaDestino!.valor).toBeCloseTo(700)
    // Sobran 1000 soles, que en España equivalen a 300 €: 1000 + 300. Máximo: 1030 + 330.
    expect(r.sueldoParaVivirIgual.valor).toBeCloseTo(1300)
    expect(r.sueldoParaVivirIgual.min).toBeCloseTo(1240)
    expect(r.sueldoParaVivirIgual.max).toBeCloseTo(1360)
    expect(r.veredicto).toBe('mejor')
  })
  it('dentro del margen, el veredicto es «parecido»', () => {
    const v = (n: number) => comparar({ netoOrigen: 3000, netoDestino: n, origen: lima, destino: bcn }).veredicto
    expect([v(1230), v(1250), v(1350), v(1370)]).toEqual(['peor', 'parecido', 'parecido', 'mejor'])
  })
  it('Lima con Lima pide el mismo sueldo', () => {
    expect(comparar({ netoOrigen: 3000, origen: lima, destino: lima }).sueldoParaVivirIgual.valor).toBe(3000)
  })
  it('si hoy falta dinero, pide al menos cubrir el destino', () => {
    const r = comparar({ netoOrigen: 1070, netoDestino: 990, origen: lima, destino: bcn })
    expect(r.quedaOrigen.valor).toBe(-930)
    expect(r.sueldoParaVivirIgual).toEqual(bcn.total)
    expect(r.veredicto).toBe('no-cubre')
  })
  it('no llama «parecido» a un sueldo que no cubre los gastos', () => {
    const caro = calcularCosto(gastos, { valor: 700, min: 400, max: 1000 }, ESPANA, PERU)
    const v = (n: number) => comparar({ netoOrigen: 2100, netoDestino: n, origen: lima, destino: caro }).veredicto
    expect([v(990), v(1010)]).toEqual(['no-cubre', 'parecido'])
  })
  it('más alquiler en destino solo suma esa diferencia, también a quien ahorra mucho', () => {
    const caro = calcularCosto(gastos, exacto(1700), ESPANA, PERU)
    const pide = (destino: typeof bcn) => comparar({ netoOrigen: 20_000, origen: lima, destino }).sueldoParaVivirIgual.valor
    expect(pide(caro) - pide(bcn)).toBeCloseTo(1000)
  })
  it('funciona sin gastos escritos', () => {
    const nada = todos(0)
    const r = comparar({
      netoOrigen: 3000, origen: calcularCosto(nada, exacto(1000), PERU, PERU), destino: calcularCosto(nada, exacto(700), ESPANA, PERU),
    })
    expect(r.sueldoParaVivirIgual.valor).toBeCloseTo(700 + 600)
  })
  it.each(['PEN', 'USD', 'EUR'])('mostrar todo en %s no cambia el veredicto', (m) => {
    const r = comparar({
      netoOrigen: 3000 * tasaEntre('PEN', m, tasas), netoDestino: 1700 * tasaEntre('EUR', m, tasas),
      origen: costoEn(m, lima, tasas), destino: costoEn(m, bcn, tasas),
    })
    expect(r.veredicto).toBe('mejor')
    expect(r.sueldoParaVivirIgual.valor * tasaEntre(m, 'EUR', tasas)).toBeCloseTo(1300)
  })
  it('ordena los gastos que más cambian', () => {
    // Alquiler: 700 € = 2800 − 1000 = 1800. Alimentos: 240 € = 960 − 800 = 160.
    const [a, b] = gastosQueMasCambian(lima, bcn, tasas)
    expect(a).toEqual({ concepto: 'alquiler', diferencia: 1800 })
    expect(b!.concepto).toBe('alimentos')
    expect(b!.diferencia).toBeCloseTo(160)
  })
  it('rechaza sueldos no válidos', () => {
    for (const n of [0, -1, NaN, Infinity]) expect(() => comparar({ netoOrigen: n, origen: lima, destino: bcn })).toThrow()
  })
  it('reparte las pagas en doce meses', () => expect(promedioMensual(1200, 14)).toBe(1400))
})

describe('cobro en otra moneda', () => {
  const conRango = calcularCosto(gastos, { valor: 1000, min: 800, max: 1200 }, PERU, PERU)
  it('coincide con el cálculo a mano', () => {
    const r = cobroEnDivisa(750, 'EUR', conRango, tasas) // 750 × 4 = 3000 soles
    expect(r.escenarios.map((e) => Math.round(e.queda.valor))).toEqual([700, 850, 1000, 1150, 1300])
    expect(r.escenarios[2]!.queda).toEqual({ valor: 1000, min: 800, max: 1200 })
    expect(r.cambioMinimo.valor).toBeCloseTo(2000 / 750)
    expect(r.cambioMinimo.min).toBeCloseTo(1800 / 750)
    expect(r.cambioMinimo.max).toBeCloseTo(2200 / 750)
  })
  it('descuenta la comisión también del cambio mínimo', () => {
    const r = cobroEnDivisa(750, 'EUR', lima, tasas, { comision: 0.02 })
    expect(r.escenarios[2]!.queda.valor).toBeCloseTo(940)
    expect(r.cambioMinimo.valor).toBeCloseTo(2000 / 735)
    expect(() => cobroEnDivisa(750, 'EUR', lima, tasas, { comision: 1 })).toThrow()
  })
  it('con el alquiler en la misma moneda, solo el resto depende del cambio', () => {
    // 1000 soles = 250 €: quedan 500 € para 1000 soles de gastos.
    const r = cobroEnDivisa(750, 'EUR', lima, tasas, { alquilerEnLaMisma: true })
    expect(r.cambioMinimo.valor).toBeCloseTo(2)
    expect(r.escenarios.map((e) => Math.round(e.queda.valor))).toEqual([800, 900, 1000, 1100, 1200])
    expect(cobroEnDivisa(200, 'EUR', lima, tasas, { alquilerEnLaMisma: true }).cambioMinimo.valor).toBe(Infinity)
  })
})

// Los casos anteriores usan precios uniformes. Estos distinguen rubros, años y extremos.
describe('datos desiguales', () => {
  const peru: Pais = { ...PERU, ajuste: 1.25, ppp: { ...todos(2), alimentos: 4 } }
  const fuera: Pais = { ...ESPANA, ajuste: 1.5, ppp: { ...todos(1), transporte: 3 } }
  const rango = { valor: 1000, min: 750, max: 1250 }
  const o = calcularCosto(gastos, rango, peru, peru)
  const d = calcularCosto(gastos, { valor: 700, min: 630, max: 770 }, fuera, peru)
  it('usa el precio de cada rubro y el ajuste de los dos países', () => {
    expect(d.rubros.alimentos.valor).toBeCloseTo(240) // 800 × (1 × 1,5) ÷ (4 × 1,25)
    expect(d.rubros.transporte.valor).toBeCloseTo(360) // 200 × (3 × 1,5) ÷ (2 × 1,25)
    expect(d.nivel.valor).toBeCloseTo(0.6) // 600 ÷ 1000, ponderado por gasto
  })
  it('cada extremo sale del lado correcto', () => {
    const r = comparar({ netoOrigen: 3000, netoDestino: 2000, origen: o, destino: d })
    expect(r.quedaOrigen).toEqual({ valor: 1000, min: 750, max: 1250 })
    expect(r.quedaDestino!.min).toBeCloseTo(2000 - 770 - 660)
    expect(r.quedaDestino!.max).toBeCloseTo(2000 - 630 - 540)
    expect(r.sueldoParaVivirIgual.valor).toBeCloseTo(1300 + 600)
    expect(r.sueldoParaVivirIgual.min).toBeCloseTo(1170 + 750 * 0.54)
    expect(r.sueldoParaVivirIgual.max).toBeCloseTo(1430 + 1250 * 0.66)
  })
  it('ordena por tamaño aunque la diferencia sea negativa', () => {
    const barato = calcularCosto(gastos, exacto(0), ESPANA, PERU)
    expect(gastosQueMasCambian(lima, barato, tasas)[0]).toEqual({ concepto: 'alquiler', diferencia: -1000 })
  })
  it('rechaza alquileres, superficies y años no válidos', () => {
    const malos = [NaN, -500, Infinity].map(exacto).concat({ valor: 5, min: 6, max: 7 })
    for (const m of malos) expect(() => calcularCosto(gastos, m, ESPANA, PERU)).toThrow(/Alquiler/)
    expect(() => calcularCosto(gastos, exacto(1), { ...ESPANA, anioPpp: 2024 }, PERU)).toThrow(/años/)
    const a: Alquiler = {
      id: 'x', ciudad: 'x', zona: 'x', pais: 'PER', moneda: 'USD', unidad: 'm2', valor: 12,
      mide: 'x', confianzaBase: 'media', fuente: 'bcrp', fechaDato: '2026-09-30', fechaConsulta: HOY,
    }
    for (const m of [NaN, 0, -45]) expect(() => estimarAlquiler(a, PERU, m, tasas, HOY)).toThrow(/superficie/)
    expect(estimarAlquiler(a, PERU, METROS.sola, tasas, HOY)!.max).toBeCloseTo(1800 * 1.15)
    expect(METROS.pareja).toBeGreaterThan(METROS.sola)
  })
})

describe('sueldo neto en Perú', () => {
  const onp = (b: number) => sueldoNetoPeru(b, { tipo: 'onp' }, HOY)!
  it('coincide con el cálculo a mano', () => {
    // 4500 × 14,18 = 63 810 − 38 500 = 25 310 × 8 % = 2024,80 ÷ 12 = 168,73
    expect(onp(4500).impuestoMensual).toBeCloseTo(168.73, 2)
    expect(onp(4500).netoMensual).toBeCloseTo(4500 - 585 - 168.73, 2)
    expect(onp(4500).netoPromedio).toBeCloseTo(4500 - 585 - 168.73 + (4500 * 2.18) / 12, 2)
    // 12 000 × 14,18 = 170 160 − 38 500 = 131 660: 27 500 al 8 %, 82 500 al 14 %, 21 660 al 17 %
    expect(onp(12_000).impuestoMensual * 12).toBeCloseTo(2200 + 11_550 + 3682.2, 1)
    // 30 000 × 14,18 = 425 400 − 38 500 = 386 900: 2200 + 11 550 + 14 025 + 11 000 + 139 400 al 30 %
    expect(onp(30_000).impuestoMensual * 12).toBeCloseTo(38_775 + 41_820, 1)
  })
  it('no paga impuesto hasta 7 UIT y empieza justo después', () => {
    const limite = 38_500 / 14.18
    expect(onp(limite).impuestoMensual).toBeCloseTo(0, 6)
    expect(onp(limite + 1).impuestoMensual).toBeCloseTo((14.18 * 0.08) / 12, 6)
  })
  it('es continuo al cruzar cada tramo', () => {
    for (const uit of [5, 20, 35, 45]) {
      const b = (38_500 + uit * 5500) / 14.18
      expect(onp(b + 0.01).impuestoMensual - onp(b - 0.01).impuestoMensual).toBeLessThan(0.01)
    }
  })
  it('AFP: aporte, prima con tope y comisión', () => {
    const afp = (b: number, comisionSueldo = 0) => sueldoNetoPeru(b, { tipo: 'afp', comisionSueldo }, HOY)!
    expect(afp(1230).netoMensual).toBeCloseTo(1090.15, 2)
    expect(afp(1230, 0.0147).netoMensual).toBeCloseTo(1072.07, 2)
    expect(afp(20_000).descuentoPension).toBeCloseTo(2000 + 12_732.7 * 0.0137, 2)
  })
  it('se desactiva sin reglas para el año', () => {
    expect(sueldoNetoPeru(4500, { tipo: 'onp' }, '2026-12-31')).not.toBeNull()
    expect(sueldoNetoPeru(4500, { tipo: 'onp' }, '2027-01-01')).toBeNull()
  })
})
