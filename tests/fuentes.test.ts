import { describe, expect, it } from 'vitest'
import { leerAjuste, leerIcp } from '../src/datos/fuentes/banco-mundial.ts'
import { deducirAlquiler, finDeTrimestre, leerSeries } from '../src/datos/fuentes/bcrp.ts'
import { leerCambio } from '../src/datos/fuentes/cambio.ts'
import { leerCanada } from '../src/datos/fuentes/canada.ts'
import { leerBarcelona } from '../src/datos/fuentes/catalunya.ts'
import { columnas, leerZillow } from '../src/datos/fuentes/zillow.ts'

const HOY = '2026-12-26'
const VENTA = 'Venta de departamentos por distrito (dólares corrientes por m2) - '
const PER = 'Indicador Precio de Venta/Alquiler Anual  - PER - '
const serie = (nombres: string[], periods: [string, ...string[]][]) => ({
  config: { series: nombres.map((name) => ({ name })) },
  periods: periods.map(([name, ...values]) => ({ name, values })),
})

describe('BCRP', () => {
  it('convierte trimestres y rechaza otros periodos', () => {
    expect(finDeTrimestre('T3.26')).toBe('2026-09-30')
    expect(() => finDeTrimestre('Set.26')).toThrow()
  })
  it('asigna cada columna por su nombre, sin fiarse del orden', () => {
    const d = leerSeries(serie([`${VENTA}La Molina `, `${VENTA}Lince`], [['T3.26', '1592', '2322']]), 'venta')
    expect(d.get('Lince')!.get('2026-09-30')).toBe(2322)
    expect(d.get('La Molina')!.get('2026-09-30')).toBe(1592)
  })
  it('omite «n.d.» y usa el último trimestre común', () => {
    const v = leerSeries(serie([`${VENTA}Lince`], [['T2.26', '2400'], ['T3.26', '2600']]), 'venta')
    const p = leerSeries(serie([`${PER}Lince`], [['T2.26', '20'], ['T3.26', 'n.d.']]), 'per')
    expect(deducirAlquiler(v.get('Lince')!, p.get('Lince')!)).toEqual({ valor: 10, fechaDato: '2026-06-30' })
  })
  it('una serie renombrada no descarta los demás distritos', () => {
    const d = leerSeries(serie(['Otro nombre', `${VENTA}Lince`], [['T3.26', '1', '2322']]), 'venta')
    expect([...d]).toEqual([['Lince', new Map([['2026-09-30', 2322]])]])
  })
  it('rechaza otro tipo de serie, otra unidad o columnas de menos', () => {
    expect(() => leerSeries(serie([`${VENTA}Surco`], [['T3.26', '1']]), 'per')).toThrow(/Ninguna serie/)
    expect(() => leerSeries(serie(['Venta de departamentos por distrito (soles por m2) - Surco'], [['T3.26', '1']]), 'venta')).toThrow()
    expect(() => leerSeries(serie([`${VENTA}Surco`, `${VENTA}Lince`], [['T3.26', '1']]), 'venta')).toThrow(/columnas/)
  })
})

describe('Barcelona', () => {
  const f = (any: string, periode: string, renda: string) => ({ codi_territorial: '08019', any, periode, renda })
  it('ignora los acumulados y toma el último trimestre', () => {
    const r = leerBarcelona([f('2026', 'gener-juny', '1'), f('2025', 'octubre-desembre', '1160.99'), f('2026', 'abril-juny', '1140.89')], HOY)
    expect(r).toMatchObject({ valor: 1140.89, fechaDato: '2026-06-30' })
  })
  it('una fila incompleta no invalida las demás', () => {
    const r = leerBarcelona([{ codi_territorial: '08019', any: '2026', periode: 'juliol-setembre' }, f('2026', 'abril-juny', '1140')], HOY)
    expect(r.fechaDato).toBe('2026-06-30')
  })
  it('falla sin trimestres', () => expect(() => leerBarcelona([], HOY)).toThrow())
})

describe('Zillow', () => {
  const csv = 'RegionID,RegionName,2026-10-31,2026-11-30\r\n1,"Miami, FL",2600.4,2631.6\r\n2,"Miami, OK",850,\r\n'
  it('respeta comillas', () => expect(columnas('1,"a, ""b""",2')).toEqual(['1', 'a, "b"', '2']))
  it('distingue áreas homónimas y salta meses vacíos', () => {
    expect(leerZillow(csv, 'Miami, FL')).toEqual({ valor: 2632, fechaDato: '2026-11-30' })
    expect(leerZillow(csv, 'Miami, OK')).toEqual({ valor: 850, fechaDato: '2026-10-31' })
  })
  it('falla si no está el área o cambia el formato', () => {
    expect(() => leerZillow(csv, 'Lima')).toThrow()
    expect(() => leerZillow('<html>', 'Miami, FL')).toThrow(/formato/)
  })
})

describe('Canadá', () => {
  it('avisa del área sin importe y conserva las demás', () => {
    const s = (area: number, value: number | null) => ({
      status: 'SUCCESS',
      object: { coordinate: `${area}.4.2.0.0.0.0.0.0.0`, vectorDataPoint: [{ refPerRaw: '2026-10-01', value }] },
    })
    const fallos: string[] = []
    const r = leerCanada([s(125, 1748), { ...s(184, 1), status: 'FAILED' }, s(46, 1262)], HOY, (id) => void fallos.push(id))
    expect(r.map((a) => a.id)).toEqual(['toronto', 'montreal'])
    expect(fallos).toEqual(['vancouver'])
  })
})

describe('Banco Mundial', () => {
  const p = (countryiso3code: string, date: string, value: number | null) => ({ countryiso3code, date, value })
  it('usa el último año en que están todos los países pedidos', () => {
    const filas = [
      p('PER', '2021', 2), p('PER', '2025', 2.2), p('PER', '2026', 2.3),
      p('ESP', '2021', 1), p('ESP', '2025', 0.9), p('ESP', '2026', null),
    ]
    const r = leerAjuste([{ pages: 1 }, filas], ['PER', 'ESP'])
    expect(r.anio).toBe(2025)
    expect(r.faltanEnElSiguiente).toEqual(['ESP'])
    expect(r.ajuste.get('PER')).toBeCloseTo(1.1)
    expect(leerAjuste([{ pages: 1 }, [...filas, p('ESP', '2026', 0.8)].filter((f) => f.value)], ['PER', 'ESP']).anio).toBe(2026)
    expect(() => leerAjuste([{ pages: 1 }, filas], ['PER', 'ARG'])).toThrow()
  })
  it('rechaza una serie distinta de la pedida', () => {
    const d = { pages: 1, source: { data: [{ variable: [{ concept: 'Series', id: '1' }, { concept: 'Country', id: 'PER' }], value: 1 }] } }
    expect(() => leerIcp(d, '2')).toThrow()
  })
})

it('el cambio solo conserva las monedas pedidas', () => {
  const f = (quote: string) => ({ date: '2026-12-25', base: 'PEN', quote, rate: 0.28 })
  expect(Object.keys(leerCambio([f('USD'), f('JPY')], ['USD']))).toEqual(['USD'])
  expect(Object.keys(leerCambio([f('USD'), { ...f('XXX'), rate: 0 }], ['USD']))).toEqual(['USD'])
})
