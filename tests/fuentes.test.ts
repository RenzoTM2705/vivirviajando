import { describe, expect, it } from 'vitest'
import { leerAjuste, leerIcp } from '../src/datos/fuentes/banco-mundial.ts'
import { leerCambio } from '../src/datos/fuentes/cambio.ts'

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
