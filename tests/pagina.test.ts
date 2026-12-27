import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Cambio } from '../src/datos/esquema.ts'
import { cambioDelDia, combinarCambio } from '../src/pagina/cambio-diario.ts'
import { almanaque, calcular, cambiar, explorar, gastosEstimados, INICIAL, type Datos, type Estado, type Tramo } from '../src/pagina/modelo.ts'
import { aprox, dinero, leerNumero, redondo, textoDias } from '../src/pagina/numeros.ts'

const json = (a: string) => JSON.parse(readFileSync(`tests/muestra/${a}`, 'utf8'))
const d: Datos = {
  alquileres: json('alquileres.json'), paises: json('paises.json'), canasta: json('canasta-lima.json'), cambio: json('cambio.json'),
}
const HOY = '2026-12-26'
const con = (c: Partial<Estado>) => calcular({ ...INICIAL, ...c }, d, HOY)
function comparacion(c: Partial<Estado>) {
  const v = con(c)
  if (v.tipo !== 'comparacion') throw new Error(`Se esperaba una comparación: ${JSON.stringify(v)}`)
  return v
}

describe('números', () => {
  it.each([
    ['4500', 4500], ['4,500', 4500], ['4.500', 4500], ['1,234.50', 1234.5], ['1.234,50', 1234.5], ['1500.5', 1500.5],
    ['1500,5', 1500.5], ['1,234,567', 1234567], [' 2 000 ', 2000], ['0', 0], ['0.5', 0.5], ['12.', 12], ['4500.123', 4500.123],
  ])('lee %s', (t, n) => expect(leerNumero(t)).toBe(n))
  it.each(['', 'abc', '-5', '1e5', '4,50,0', '1,2,3', '12.345.6', 'S/ 500', '1..2'])('rechaza «%s»', (t) => expect(leerNumero(t)).toBeNull())
  it('formatea y redondea', () => {
    expect(dinero(4500, 'PEN')).toBe('S/\u00a04,500')
    expect(dinero(-6080, 'USD')).toBe('−US$\u00a06,080')
    expect(dinero(-0.2, 'PEN')).toBe('S/\u00a00')
    expect(aprox(1038625, 'COP')).toBe('COP\u00a01,040,000')
    expect([redondo(1234), redondo(4567), redondo(-6080), redondo(52_340)]).toEqual([1230, 4550, -6100, 52_300])
  })
  it('escribe los días', () => {
    expect([12.4, 3.6, 1, 0.4, 0.1, 0, 9.6].map(textoDias)).toEqual(['12 días', '3½ días', '1 día', 'medio día', 'menos de medio día', 'nada', '10 días'])
  })
})

describe('comparación', () => {
  it('sin oferta, dibuja el destino con el sueldo que haría falta', () => {
    const v = comparacion({})
    expect(v.veredicto).toBeNull()
    expect(v.alla.neto).toBeCloseTo(v.igual.valor)
    expect(v.mayorCambio.id).toBe('alquiler')
  })
  it('los días de gasto y los libres suman 30', () => {
    for (const l of [comparacion({}).aqui, comparacion({ modo: 'oferta', oferta: '2500', destino: 'miami' }).alla]) {
      expect(l.dias + l.libres.valor).toBeCloseTo(30)
      expect(l.libres.min).toBeLessThan(l.libres.max)
    }
  })
  it('el veredicto no depende de la moneda en que se muestra', () => {
    for (const oferta of ['1200', '2050', '4000']) {
      const v = (['PEN', 'USD', 'EUR'] as const).map((moneda) => comparacion({ modo: 'oferta', oferta, moneda }))
      expect(new Set(v.map((x) => x.veredicto)).size).toBe(1)
      expect(new Set(v.map((x) => x.alla.dias.toFixed(6))).size).toBe(1)
    }
  })
  it('las pagas extra se reparten en el año', () => {
    expect(comparacion({ modo: 'oferta', oferta: '1200', pagas: '14' }).alla.netoLocal.valor).toBe(1400)
  })
  it('avisa si hoy tampoco alcanza', () => {
    expect(comparacion({ neto: '1070' }).hoyFalta).toBe(true)
    expect(comparacion({}).hoyFalta).toBe(false)
  })
  it('el alquiler escrito sustituye al estimado y no lleva margen; cero es válido', () => {
    const v = comparacion({ rentaAqui: '1000', rentaAlla: '0' })
    expect(v.aqui.alquiler).toEqual({ valor: 1000, margen: null })
    expect(v.alla.alquiler).toEqual({ valor: 0, margen: null })
    expect(comparacion({}).aqui.alquiler.margen).toBe(0.25)
  })
  it('un país pide el alquiler; con él, compara', () => {
    expect(con({ destino: 'pais/MEX' })).toMatchObject({ tipo: 'incompleto', falta: 'rentaAlla' })
    expect(comparacion({ destino: 'pais/MEX', rentaAlla: '9000' }).alla.netoLocal.moneda).toBe('MXN')
    expect(con({ origen: 'otro' })).toMatchObject({ tipo: 'incompleto', falta: 'rentaAqui' })
  })
  it('todos los países de los datos se pueden comparar', () => {
    for (const p of d.paises) expect(con({ destino: `pais/${p.codigo}`, rentaAlla: '500' }).tipo).toBe('comparacion')
  })
  it('una ciudad con el alquiler vencido pide el alquiler', () => {
    expect(calcular(INICIAL, d, '2030-01-01')).toMatchObject({ tipo: 'incompleto' })
  })
  it('los gastos corregidos sustituyen a los estimados', () => {
    const v = comparacion({ gastos: { ...INICIAL.gastos, comida: '900', educacion: '300' } })
    const de = (id: string) => v.aqui.tramos.find((t) => t.id === id)!.valor
    expect(de('comida')).toBeCloseTo(900)
    expect(de('educacion')).toBeCloseTo(300)
    expect(de('salud')).toBeCloseTo(gastosEstimados(d, 'sola').salud)
  })
  it('dentro del margen no afirma lo que no puede asegurar', () => {
    const v = (c: Partial<Estado>) => comparacion({ modo: 'oferta', ...c }).veredicto
    const { igualLocal } = comparacion({})
    expect(v({ oferta: igualLocal.valor.toFixed(2) })).toBe('parecido')
    expect(v({ oferta: (igualLocal.valor * 0.9).toFixed(2) })).toBe('quiza-peor')
    expect(v({ oferta: (igualLocal.valor * 1.1).toFixed(2) })).toBe('quiza-mejor')
    expect(v({ oferta: '4000' })).toBe('mejor')
    expect(v({ oferta: '900' })).toBe('no-cubre')
  })
  it('si hoy no alcanza y allá sí, es una mejora', () => {
    const { alla } = comparacion({ neto: '1070' })
    expect(comparacion({ neto: '1070', modo: 'oferta', oferta: String(alla.netoLocal.valor + 1) }).veredicto).toBe('quiza-mejor')
    expect(comparacion({ neto: '1070', modo: 'oferta', oferta: '4000' }).veredicto).toBe('mejor')
  })
  it('con todos los gastos a cero y déficit hoy no falla', () => {
    const gastos = { comida: '0', transporte: '0', salud: '0', casa: '0', resto: '0', educacion: '0' }
    for (const modo of ['explorar', 'oferta'] as const) {
      expect(con({ modo, gastos, rentaAqui: '5000', rentaAlla: '0' })).toMatchObject({ tipo: 'incompleto', falta: 'gastos' })
    }
  })
  it('señala cada campo mal escrito', () => {
    expect(con({ neto: 'mil' }).errores.neto).toMatch(/números/)
    expect(con({ neto: '0' }).errores.neto).toMatch(/mayor/)
    expect(con({ neto: '99999999999' }).errores.neto).toMatch(/ceros/)
    expect(con({ neto: '' })).toMatchObject({ falta: 'neto', errores: {} })
    expect(con({ gastos: { ...INICIAL.gastos, salud: 'x' } }).errores.salud).toBeTruthy()
    // Un error en un campo que este modo no usa no bloquea el resultado.
    expect(con({ oferta: 'x' }).tipo).toBe('comparacion')
  })
  it('cambiar de destino borra la oferta y el alquiler anteriores', () => {
    const e = cambiar({ ...INICIAL, oferta: '2500', rentaAlla: '900', pagas: '14', rentaAqui: '800' }, { destino: 'miami' })
    expect(e).toMatchObject({ destino: 'miami', oferta: '', rentaAlla: '', pagas: '12', rentaAqui: '800' })
    expect(cambiar({ ...INICIAL, rentaAqui: '800' }, { origen: 'otro' }).rentaAqui).toBe('')
  })
})

it('explorar ordena las ciudades y coincide con la comparación', () => {
  const l = explorar(INICIAL, d, HOY)
  expect(l).toHaveLength(7)
  expect(l.map((x) => x.igual.valor)).toEqual(l.map((x) => x.igual.valor).sort((a, b) => a - b))
  expect(l.find((x) => x.id === 'miami')!.igual).toEqual(comparacion({ destino: 'miami' }).igual)
})

describe('cobro en divisa', () => {
  it('muestra soles recibidos, límite y escenarios', () => {
    const v = con({ modo: 'divisa' })
    if (v.tipo !== 'divisa') throw new Error('modo')
    expect(v.aqui.neto).toBeCloseTo(1500 * 0.98 * v.cambio)
    expect(v.escenarios).toHaveLength(5)
    expect(v.minimo.min).toBeLessThan(v.minimo.max)
  })
  it('la comisión nunca aumenta lo recibido', () => {
    const recibe = (comision: string) => {
      const v = con({ modo: 'divisa', netoDivisa: '300', alquilerEnDivisa: true, comision })
      return v.tipo === 'divisa' ? v.aqui.neto : NaN
    }
    expect(recibe('10')).toBeLessThanOrEqual(recibe('0'))
  })
  it('limita la comisión y no exige el sueldo en soles', () => {
    expect(con({ modo: 'divisa', comision: '50' }).errores.comision).toMatch(/20/)
    expect(con({ modo: 'divisa', comision: '1.625' }).tipo).toBe('divisa')
    expect(con({ modo: 'divisa', neto: '' }).tipo).toBe('divisa')
  })
})

describe('almanaque', () => {
  const t = (dias: number, id: Tramo['id'] = 'alquiler'): Tramo => ({ id, nombre: id, valor: 1, dias })
  it('reparte los días en orden y parte los compartidos', () => {
    const c = almanaque([t(1.5), t(1, 'comida')])
    expect(c).toHaveLength(30)
    expect(c[0]!.partes).toEqual([{ id: 'alquiler', de: 0, a: 1 }])
    expect(c[1]!.partes).toEqual([{ id: 'alquiler', de: 0, a: 0.5 }, { id: 'comida', de: 0.5, a: 1 }])
    expect(c[2]!.partes).toEqual([{ id: 'comida', de: 0, a: 0.5 }])
    expect(c[3]!.partes).toEqual([])
  })
  it('si no alcanza, sigue tras el día 30 con un máximo', () => {
    expect(almanaque([t(40)]).filter((c) => c.extra)).toHaveLength(10)
    expect(almanaque([t(400)])).toHaveLength(63)
  })
})

describe('cambio del día', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })
  const respaldo: Cambio = { ...d.cambio, tasas: { USD: { valor: 0.3, fechaDato: '2026-12-20' }, EUR: { valor: 0.25, fechaDato: '2026-12-20' } } }
  it('sustituye cada moneda por separado y descarta saltos', () => {
    const r = combinarCambio(respaldo, { USD: { valor: 0.31, fechaDato: HOY }, EUR: { valor: 0.5, fechaDato: HOY } }, HOY)
    expect(r.tasas).toEqual({ USD: { valor: 0.31, fechaDato: HOY }, EUR: respaldo.tasas.EUR })
  })
  it('si la fuente falla, usa el guardado', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('fetch', async () => new Response('caído', { status: 503 }))
    expect(await cambioDelDia(respaldo, HOY)).toBe(respaldo)
    vi.stubGlobal('fetch', async () => new Response('<html>'))
    expect(await cambioDelDia(respaldo, HOY)).toBe(respaldo)
  })
})
