import { describe, expect, it } from 'vitest'
import type { Alquiler } from '../src/datos/esquema.ts'
import { alquilerVigente, confianza, confirmado, rechazoAlquiler, rechazoTasa } from '../src/datos/proteccion.ts'

const HOY = '2026-12-26'
const base: Alquiler = {
  id: 'barcelona', ciudad: 'Barcelona', pais: 'ESP', moneda: 'EUR', unidad: 'vivienda', valor: 1000,
  mide: 'x', confianzaBase: 'alta', fuente: 'catalunya', fechaDato: '2026-06-30', fechaConsulta: HOY,
}
const con = (c: Partial<Alquiler>) => ({ ...base, ...c })

describe('alquileres', () => {
  it('acepta hasta el 25 % y rechaza más', () => {
    expect(rechazoAlquiler(con({ valor: 1250 }), base, HOY)).toBeNull()
    expect(rechazoAlquiler(con({ valor: 1251 }), base, HOY)?.motivo).toMatch(/salto/)
    expect(rechazoAlquiler(con({ valor: 740 }), base, HOY)?.motivo).toMatch(/salto/)
  })
  it('rechaza fechas futuras, vencidas, retrocesos y cambios de unidad', () => {
    expect(rechazoAlquiler(con({ fechaDato: '2027-01-31' }), undefined, HOY)?.motivo).toMatch(/futura/)
    expect(rechazoAlquiler(con({ fechaDato: '2025-01-01' }), undefined, HOY)?.motivo).toMatch(/vencido/)
    expect(rechazoAlquiler(con({ fechaDato: '2026-03-31' }), base, HOY)?.motivo).toMatch(/antiguo/)
    expect(rechazoAlquiler(con({ unidad: 'm2', moneda: 'USD', valor: 10 }), base, HOY)?.motivo).toMatch(/unidad/)
  })
  it('rechaza moneda, importe imposible y vigila también frente a un guardado vencido', () => {
    expect(rechazoAlquiler(con({ moneda: 'PEN' }), undefined, HOY)?.motivo).toMatch(/moneda/)
    expect(rechazoAlquiler(con({ valor: 9 }), undefined, HOY)?.motivo).toMatch(/imposible/)
    expect(rechazoAlquiler(con({ valor: 2000 }), con({ fechaDato: '2025-03-31' }), HOY)?.salto).toBe(true)
  })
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
  it('vence pasados 548 días', () => {
    expect(alquilerVigente({ fechaDato: '2025-06-26' }, HOY)).toBe(true)
    expect(alquilerVigente({ fechaDato: '2025-06-25' }, HOY)).toBe(false)
  })
  it('la confianza baja con la edad', () => {
    expect(confianza(base, HOY)).toBe('alta')
    expect(confianza(con({ fechaDato: '2025-09-30' }), HOY)).toBe('media')
    expect(confianza(con({ confianzaBase: 'baja' }), HOY)).toBe('baja')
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
