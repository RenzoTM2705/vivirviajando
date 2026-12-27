import { describe, expect, it } from 'vitest'
import { leerAjuste, leerIcp } from '../src/datos/fuentes/banco-mundial.ts'
import { deducirAlquiler, finDeTrimestre, leerSerie } from '../src/datos/fuentes/bcrp.ts'
import { leerCambio } from '../src/datos/fuentes/cambio.ts'
import { leerCanada } from '../src/datos/fuentes/canada.ts'
import { leerBarcelona } from '../src/datos/fuentes/catalunya.ts'
import { columnas, leerZillow } from '../src/datos/fuentes/zillow.ts'

const HOY = '2026-12-26'
const serie = (name: string, periods: [string, string][]) => ({
  config: { series: [{ name }] },
  periods: periods.map(([n, v]) => ({ name: n, values: [v] })),
})

describe('BCRP', () => {
  it('convierte trimestres y rechaza otros periodos', () => {
    expect(finDeTrimestre('T3.26')).toBe('2026-09-30')
    expect(() => finDeTrimestre('Set.26')).toThrow()
  })
  it('omite «n.d.» y usa el último trimestre común', () => {
    const v = leerSerie(serie('Venta - Lince', [['T2.26', '2400'], ['T3.26', '2600']]), 'Lince', 'venta')
    const p = leerSerie(serie('PER - Lince', [['T2.26', '20'], ['T3.26', 'n.d.']]), 'Lince', 'per')
    expect(deducirAlquiler(v, p)).toEqual({ valor: 10, fechaDato: '2026-06-30' })
  })
  it('rechaza un distrito o un tipo que no corresponde', () => {
    const d = serie('Venta - Surco', [['T3.26', '2000']])
    expect(() => leerSerie(d, 'Lince', 'venta')).toThrow(/no es de Lince/)
    expect(() => leerSerie(d, 'Surco', 'per')).toThrow(/no es de tipo per/)
  })
})

describe('Barcelona', () => {
  const f = (any: string, periode: string, renda: string) => ({ codi_territorial: '08019', any, periode, renda })
  it('ignora los acumulados y toma el último trimestre', () => {
    const r = leerBarcelona([f('2026', 'gener-juny', '1'), f('2025', 'octubre-desembre', '1160.99'), f('2026', 'abril-juny', '1140.89')], HOY)
    expect(r).toMatchObject({ valor: 1140.89, fechaDato: '2026-06-30' })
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
    const r = leerCanada([s(125, 1748), s(184, null), s(46, 1262)], HOY, (id) => void fallos.push(id))
    expect(r.map((a) => a.id)).toEqual(['toronto', 'montreal'])
    expect(fallos).toEqual(['vancouver'])
  })
})

describe('Banco Mundial', () => {
  const p = (countryiso3code: string, date: string, value: number | null) => ({ countryiso3code, date, value })
  it('compara todos los países en el último año de Perú', () => {
    const r = leerAjuste([{ pages: 1 }, [
      p('PER', '2021', 2), p('PER', '2025', 2.2), p('PER', '2026', null),
      p('ESP', '2021', 1), p('ESP', '2025', 0.9), p('ESP', '2026', 0.5), p('ARG', '2021', 43),
    ]])
    expect(r.anio).toBe(2025)
    expect(r.ajuste.get('ESP')).toBeCloseTo(0.9)
    expect(r.ajuste.has('ARG')).toBe(false)
  })
  it('rechaza una serie distinta de la pedida', () => {
    const d = { pages: 1, source: { data: [{ variable: [{ concept: 'Series', id: '1' }, { concept: 'Country', id: 'PER' }], value: 1 }] } }
    expect(() => leerIcp(d, '2')).toThrow()
  })
})

it('el cambio solo conserva las monedas pedidas', () => {
  const f = (quote: string) => ({ date: '2026-12-25', base: 'PEN', quote, rate: 0.28 })
  expect(Object.keys(leerCambio([f('USD'), f('JPY')], ['USD']))).toEqual(['USD'])
})
