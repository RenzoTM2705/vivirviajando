import { describe, expect, it } from 'vitest'
import { confirmado, rechazoTasa } from '../src/datos/proteccion.ts'

const HOY = '2026-12-26'
describe('saltos', () => {
  it('confirma un salto con otra lectura parecida, 20 días después y hasta el doble', () => {
    const pend = { valor: 1300, fechaDato: '2026-06-30', fechaConsulta: '2026-11-26' }
    const lectura = (valor: number, fechaDato = '2026-09-30') => ({ valor, fechaDato })
    expect(confirmado(lectura(1320), 1000, pend, HOY)).toBe(true)
    expect(confirmado(lectura(1320, '2026-06-30'), 1000, pend, HOY)).toBe(false)
    expect(confirmado(lectura(1320), 1000, { ...pend, fechaConsulta: '2026-12-10' }, HOY)).toBe(false)
    expect(confirmado(lectura(1600), 1000, pend, HOY)).toBe(false)
    expect(confirmado(lectura(2100), 1000, { ...pend, valor: 2100 }, HOY)).toBe(false)
    expect(confirmado(lectura(1320), 1000, undefined, HOY)).toBe(false)
  })
})

describe('tipo de cambio', () => {
  const t = (valor: number, fechaDato: string) => ({ valor, fechaDato })
  it('limita el salto según los días transcurridos', () => {
    expect(rechazoTasa(t(0.31, '2026-12-25'), t(0.28, '2026-12-24'), HOY)?.motivo).toMatch(/salto/)
    expect(rechazoTasa(t(0.31, '2026-12-25'), t(0.28, '2026-11-25'), HOY)).toBeNull()
    expect(rechazoTasa(t(0.4, '2026-12-25'), t(0.28, '2026-11-25'), HOY)?.motivo).toMatch(/salto/)
  })
  it('tampoco acepta cualquier valor tras meses sin leer', () => {
    expect(rechazoTasa(t(0.84, '2026-12-25'), t(0.28, '2026-09-01'), HOY)?.motivo).toMatch(/salto/)
  })
  it('admite el siguiente día hábil y rechaza tasas viejas', () => {
    expect(rechazoTasa(t(0.28, '2026-12-28'), undefined, HOY)).toBeNull()
    expect(rechazoTasa(t(0.28, '2027-01-15'), undefined, HOY)?.motivo).toMatch(/futura/)
    expect(rechazoTasa(t(0.28, '2026-10-01'), undefined, HOY)?.motivo).toMatch(/antigua/)
  })
})
