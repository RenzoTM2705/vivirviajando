import { describe, expect, it } from 'vitest'
import type { Alquiler } from '../src/datos/esquema.ts'
import { alquilerVigente, confianza, rechazoAlquiler, rechazoTasa } from '../src/datos/proteccion.ts'

const HOY = '2026-12-26'
const base: Alquiler = {
  id: 'barcelona', ciudad: 'Barcelona', pais: 'ESP', moneda: 'EUR', unidad: 'vivienda', valor: 1000,
  mide: 'x', confianzaBase: 'alta', fuente: 'catalunya', fechaDato: '2026-06-30', fechaConsulta: HOY,
}
const con = (c: Partial<Alquiler>) => ({ ...base, ...c })

describe('alquileres', () => {
  it('acepta hasta el 25 % y rechaza más', () => {
    expect(rechazoAlquiler(con({ valor: 1250 }), base, HOY)).toBeNull()
    expect(rechazoAlquiler(con({ valor: 1251 }), base, HOY)).toMatch(/salto/)
    expect(rechazoAlquiler(con({ valor: 740 }), base, HOY)).toMatch(/salto/)
  })
  it('rechaza fechas futuras, vencidas, retrocesos y cambios de unidad', () => {
    expect(rechazoAlquiler(con({ fechaDato: '2027-01-31' }), undefined, HOY)).toMatch(/futura/)
    expect(rechazoAlquiler(con({ fechaDato: '2025-01-01' }), undefined, HOY)).toMatch(/vencido/)
    expect(rechazoAlquiler(con({ fechaDato: '2026-03-31' }), base, HOY)).toMatch(/antiguo/)
    expect(rechazoAlquiler(con({ unidad: 'm2' }), base, HOY)).toMatch(/unidad/)
  })
  it('un guardado vencido no bloquea el dato nuevo', () => {
    expect(rechazoAlquiler(con({ valor: 2000 }), con({ fechaDato: '2025-03-31' }), HOY)).toBeNull()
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
    expect(rechazoTasa(t(0.31, '2026-12-25'), t(0.28, '2026-12-24'), HOY)).toMatch(/salto/)
    expect(rechazoTasa(t(0.31, '2026-12-25'), t(0.28, '2026-11-25'), HOY)).toBeNull()
    expect(rechazoTasa(t(0.4, '2026-12-25'), t(0.28, '2026-11-25'), HOY)).toMatch(/salto/)
  })
  it('admite el siguiente día hábil y rechaza tasas viejas', () => {
    expect(rechazoTasa(t(0.28, '2026-12-28'), undefined, HOY)).toBeNull()
    expect(rechazoTasa(t(0.28, '2027-01-15'), undefined, HOY)).toMatch(/futura/)
    expect(rechazoTasa(t(0.28, '2026-10-01'), undefined, HOY)).toMatch(/antigua/)
  })
})
