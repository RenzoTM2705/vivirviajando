import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Cambio } from '../src/datos/esquema.ts'
import { cambioDelDia, combinarCambio } from '../src/pagina/cambio-diario.ts'
import { enlaceDe, leerEnlace, rutaDe, slug } from '../src/pagina/enlaces.ts'
import { calcular, cambiar, estimadosAlla, gastosEstimados, GRUPOS, INICIAL, type Datos, type Estado } from '../src/pagina/modelo.ts'
import { detalleDe, preguntaDe } from '../src/pagina/titular.ts'
import { dinero, leerNumero } from '../src/pagina/numeros.ts'

const json = (a: string) => JSON.parse(readFileSync(`tests/muestra/${a}`, 'utf8'))
const d: Datos = {
  paises: json('paises.json'), canasta: json('canasta-peru.json'), cambio: json('cambio.json'),
}
const HOY = '2026-12-26'
const con = (c: Partial<Estado>) => calcular({ ...INICIAL, ...c }, d)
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
  it('formatea sin decimales y sin más redondeo', () => {
    expect(dinero(4500, 'PEN')).toBe('S/\u00a04,500')
    expect(dinero(-6080, 'USD')).toBe('−US$\u00a06,080')
    expect(dinero(-0.2, 'PEN')).toBe('S/\u00a00')
    expect(dinero(1038625.4, 'COP')).toBe('COP\u00a01,038,625')
  })
})

describe('comparación', () => {
  it('sin oferta, dibuja el destino con el sueldo que haría falta', () => {
    const v = comparacion({})
    expect(v.veredicto).toBeNull()
    expect(v.alla.neto).toBeCloseTo(v.igual.valor)
  })
  it('los gastos y lo que queda suman el sueldo', () => {
    for (const l of [comparacion({}).aqui, comparacion({ modo: 'oferta', oferta: '2500', destino: 'pais/USA' }).alla]) {
      expect(l.total + l.queda.valor).toBeCloseTo(l.neto)
    }
  })
  it('el veredicto no depende de la moneda en que se muestra', () => {
    for (const oferta of ['1200', '2050', '4000']) {
      const v = (['PEN', 'USD', 'EUR'] as const).map((moneda) => comparacion({ modo: 'oferta', oferta, moneda }))
      expect(new Set(v.map((x) => x.veredicto)).size).toBe(1)
      expect(new Set(v.map((x) => (x.alla.total / x.alla.neto).toFixed(6))).size).toBe(1)
    }
  })
  it('solo lo estimado para allá lleva margen', () => {
    const { aqui, alla } = comparacion({ modo: 'oferta', oferta: '2500', destino: 'pais/USA' })
    expect(aqui.queda.min).toBe(aqui.queda.max)
    expect(alla.queda.min).toBeLessThan(alla.queda.max)
  })
  it('las pagas extra se reparten en el año', () => {
    expect(comparacion({ modo: 'oferta', oferta: '1200', pagas: '14' }).alla.netoLocal.valor).toBe(1400)
  })
  it('avisa si hoy tampoco alcanza', () => {
    expect(comparacion({ neto: '1070' }).hoyFalta).toBe(true)
    expect(comparacion({}).hoyFalta).toBe(false)
  })
  it('usa los alquileres escritos; cero es válido y sin escribir los pide', () => {
    const v = comparacion({ rentaAqui: '1000', rentaAlla: '0' })
    expect([v.aqui, v.alla].map((l) => l.tramos.find((t) => t.id === 'alquiler')!.valor)).toEqual([1000, 0])
    for (const modo of ['explorar', 'oferta', 'divisa'] as const) expect(con({ modo, rentaAqui: '' })).toMatchObject({ tipo: 'incompleto', falta: 'rentaAqui' })
  })
  it('se parte de Perú, con el gasto promedio nacional', () => {
    const v = comparacion({})
    expect(v.aqui.nombre).toBe('Perú')
    // Una persona: 1,616 veces el promedio. Transporte 62 → 100; salud 67 → 108.
    expect(gastosEstimados(d, 'sola')).toMatchObject({ transporte: 100, salud: 108, educacion: 0 })
  })
  it('un país pide el alquiler; con él, compara', () => {
    expect(con({ destino: 'pais/MEX', rentaAlla: '' })).toMatchObject({ tipo: 'incompleto', falta: 'rentaAlla' })
    expect(comparacion({ destino: 'pais/MEX', rentaAlla: '9000' }).alla.netoLocal.moneda).toBe('MXN')
  })
  it('todos los países de los datos se pueden comparar', () => {
    for (const p of d.paises) expect(con({ destino: `pais/${p.codigo}`, rentaAlla: '500' }).tipo).toBe('comparacion')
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
    expect(v({ oferta: (igualLocal.valor * 0.945).toFixed(2) })).toBe('quiza-peor')
    expect(v({ oferta: (igualLocal.valor * 1.055).toFixed(2) })).toBe('quiza-mejor')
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
    const e = cambiar({ ...INICIAL, oferta: '2500', rentaAlla: '900', gastosAlla: { ...INICIAL.gastosAlla, comida: '300' }, pagas: '14', rentaAqui: '800' }, { destino: 'pais/USA' })
    expect(e).toMatchObject({ destino: 'pais/USA', oferta: '', rentaAlla: '', gastosAlla: INICIAL.gastosAlla, pagas: '12', rentaAqui: '800' })
  })
})

describe('cobro en divisa', () => {
  it('muestra soles recibidos, límite y escenarios', () => {
    const v = con({ modo: 'divisa' })
    if (v.tipo !== 'divisa') throw new Error('modo')
    expect(v.aqui.neto).toBeCloseTo(1500 * 0.98 * v.cambio)
    expect(v.escenarios).toHaveLength(5)
    expect(v.minimo * 1500 * 0.98).toBeCloseTo(v.aqui.total)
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

describe('compartir', () => {
  const PROPIO: Estado = {
    ...INICIAL, perfil: 'pareja', moneda: 'EUR', neto: '7,654', oferta: '3210', pagas: '14', rentaAqui: '1987', rentaAlla: '876',
    netoDivisa: '2345', comision: '3.5', monedaCobro: 'EUR', alquilerEnDivisa: true, gastos: { ...INICIAL.gastos, comida: '543', educacion: '0' },
    gastosAlla: { ...INICIAL.gastosAlla, transporte: '765' }, iguales: ['salud', 'resto'], fijos: [{ nombre: 'Préstamo secreto', monto: '654', moneda: 'PEN' }, { nombre: '', monto: '21.5', moneda: 'EUR' }],
  }
  const abrir = (e: Estado, con: boolean) => {
    const [ruta, hash] = enlaceDe(e, d, con).split('#')
    const inicial = e.modo === 'divisa' ? { modo: 'divisa' as const } : { destino: e.destino }
    return { ruta, hash: hash!, leido: leerEnlace(`#${hash}`, inicial)! }
  }
  const MODOS = ['explorar', 'oferta', 'divisa'] as const

  it.each(MODOS)('con importes, el enlace reproduce la misma cuenta (%s)', (modo) => {
    for (const destino of modo === 'divisa' ? ['pais/ESP'] : ['pais/USA', 'pais/MEX']) {
      const e = { ...PROPIO, modo, destino }
      expect(calcular(abrir(e, true).leido, d)).toEqual(calcular(e, d))
    }
  })
  it('lo escrito para allá no viaja si el gasto es fijo', () => {
    const e = { ...PROPIO, gastosAlla: { ...PROPIO.gastosAlla, salud: '777' } }
    expect(abrir(e, true).hash).not.toContain('777')
  })
  it('el nombre de un gasto fijo no viaja en el enlace', () => {
    expect(decodeURIComponent(abrir(PROPIO, true).hash)).not.toMatch(/secreto/)
    expect(leerEnlace('#hogar=sola&fijo=BTC.5&fijo=USD.&iguales=x.salud', {})).toMatchObject({ fijos: [], iguales: ['salud'] })
  })
  it('una comisión borrada no vuelve al valor de ejemplo', () => {
    const e = { ...PROPIO, modo: 'divisa' as const, comision: '' }
    expect(abrir(e, true).leido.comision).toBe('')
  })
  it.each(MODOS)('un alquiler borrado no vuelve al de ejemplo (%s)', (modo) => {
    const e = { ...PROPIO, modo, destino: 'pais/ESP', rentaAqui: '', rentaAlla: '' }
    const { leido } = abrir(e, true)
    expect(leido.rentaAqui).toBe('')
    if (modo !== 'divisa') expect(leido.rentaAlla).toBe('')
  })
  it.each(MODOS)('sin importes, no aparece ninguno en el enlace (%s)', (modo) => {
    const { ruta, hash, leido } = abrir({ ...PROPIO, modo }, false)
    for (const n of ['7,654', '7%2C654', '3210', '14', '1987', '876', '2345', '3.5', '543', '765', '654', '21.5', 'fijo', 'iguales']) expect(ruta + hash).not.toContain(n)
    expect(leido).toMatchObject({ perfil: 'pareja', modo, neto: INICIAL.neto })
  })
  it('los importes van tras #, que no llega al servidor', () => {
    expect(abrir({ ...PROPIO, modo: 'oferta' }, true).ruta).toBe('/pais/espana')
  })
  it('ignora lo que no reconoce', () => {
    expect(leerEnlace('', {})).toBeNull()
    expect(leerEnlace('#neto=5', {})).toBeNull()
    const e = leerEnlace(`#hogar=tribu&ver=BTC&pagas=99&neto=${'9'.repeat(50)}&comida=<b>`, {})!
    expect(e).toMatchObject({ perfil: 'sola', moneda: 'PEN', pagas: '12', neto: INICIAL.neto })
    expect(calcular(e, d).errores.comida).toBeTruthy()
  })
  it('las rutas son únicas y legibles', () => {
    const rutas = d.paises.map((p) => rutaDe(`pais/${p.codigo}`, d))
    expect(new Set(rutas).size).toBe(rutas.length)
    for (const r of rutas) expect(r).toMatch(/^\/pais\/[a-z0-9-]+$/)
    expect(slug('República Dominicana')).toBe('republica-dominicana')
  })
  it('la pregunta que acompaña al enlace no lleva cifras', () => {
    for (const modo of MODOS) expect(preguntaDe({ ...PROPIO, modo }, 'España')).not.toMatch(/\d/)
  })
  it('la imagen lleva la cifra de cada situación', () => {
    const oferta = { ...INICIAL, modo: 'oferta' as const, oferta: '2000' }
    const v = comparacion(oferta)
    expect(detalleDe(v, oferta)).toBe(`Para vivir igual: ${dinero(v.igual.valor, 'PEN')}, entre ${dinero(v.igual.min, 'PEN')} y ${dinero(v.igual.max, 'PEN')}`)
    expect(detalleDe(con({}), INICIAL)).toMatch(/^Entre S/)
    const divisa = { ...INICIAL, modo: 'divisa' as const }
    expect(detalleDe(con(divisa), divisa)).toMatch(/^Cobras US\$\s1,500, con el dólar a S\/\s3\.\d{3}\. Alcanza si no baja de S\/\s1\.\d{3}$/)
  })
  it('los grupos no chocan con los demás nombres del enlace', () => {
    for (const { id } of GRUPOS) expect(['hogar', 'ver', 'modo', 'cobra', 'neto', 'oferta', 'pagas', 'iguales', 'fijo']).not.toContain(id)
  })
})

describe('cifras mostradas', () => {
  it('lo mostrado cuadra: sueldo menos gastos es lo que queda, con 1 de diferencia como mucho', () => {
    const n = (x: number) => Math.round(x)
    for (const moneda of ['PEN', 'USD', 'EUR'] as const) {
      for (const destino of ['pais/ESP', 'pais/USA', 'pais/CAN']) {
        const v = comparacion({ neto: '675', moneda, destino })
        for (const l of [v.aqui, v.alla]) expect(Math.abs(n(l.neto) - n(l.total) - n(l.queda.valor))).toBeLessThanOrEqual(1)
      }
    }
    expect(comparacion({ neto: '675' }).aqui.neto).toBe(675)
  })
})

describe('gastos que no cambian al mudarse', () => {
  const tramo = (l: { tramos: { id: string; valor: number }[] }, id: string) => l.tramos.find((t) => t.id === id)!.valor
  it('marcado como fijo, cuesta los mismos soles en el destino', () => {
    const gastos = { ...INICIAL.gastos, resto: '81' }
    const v = comparacion({ gastos, iguales: ['resto'] })
    expect(tramo(v.alla, 'resto')).toBeCloseTo(81)
    expect(tramo(comparacion({ gastos }).alla, 'resto')).not.toBeCloseTo(81)
  })
  it('los otros fijos se suman igual en los dos lados, en su moneda', () => {
    const v = comparacion({ fijos: [{ nombre: 'a', monto: '100', moneda: 'PEN' }, { nombre: '', monto: '20', moneda: 'USD' }] })
    const suma = 100 + 20 / d.cambio.tasas.USD!.valor
    expect(tramo(v.aqui, 'fijos')).toBeCloseTo(suma)
    expect(tramo(v.alla, 'fijos')).toBeCloseTo(suma)
    const antes = comparacion({})
    expect(v.aqui.queda.valor).toBeCloseTo(antes.aqui.queda.valor - suma)
    expect(v.alla.total).toBeCloseTo(antes.alla.total + suma)
  })
  it('con todo fijo, los gastos sin alquiler son idénticos y no llevan margen', () => {
    const v = comparacion({ iguales: GRUPOS.map((g) => g.id), rentaAqui: '0', rentaAlla: '0' })
    expect(v.alla.total).toBeCloseTo(v.aqui.total)
    expect(v.alla.queda.max - v.alla.queda.min).toBeCloseTo(0)
  })
  it('marcar fijo un gasto que allá cuesta más nunca sube el sueldo necesario', () => {
    for (const g of GRUPOS) {
      const antes = comparacion({ neto: '6000' }), v = comparacion({ neto: '6000', iguales: [g.id] })
      expect(v.igual.valor - antes.igual.valor).toBeCloseTo(v.alla.total - antes.alla.total)
    }
  })
  it('si todo se paga en la moneda del sueldo, el cambio no importa', () => {
    const gastos = { comida: '0', transporte: '0', salud: '0', casa: '0', resto: '0', educacion: '0' }
    const v = con({ modo: 'divisa', rentaAqui: '0', gastos, fijos: [{ nombre: '', monto: '1500', moneda: 'USD' }] })
    expect(v).toMatchObject({ tipo: 'divisa', minimo: 0 })
  })
  it('señala un importe mal escrito y no cuenta uno vacío', () => {
    expect(con({ fijos: [{ nombre: '', monto: 'x', moneda: 'PEN' }] }).errores.fijo0).toBeTruthy()
    expect(comparacion({ fijos: [{ nombre: '', monto: '', moneda: 'USD' }] }).igual).toEqual(comparacion({}).igual)
  })
  it('un fijo en la moneda del sueldo se paga antes de cambiar y no pierde comisión', () => {
    const v = (moneda: 'PEN' | 'USD', monto: string) => {
      const x = con({ modo: 'divisa', comision: '10', fijos: [{ nombre: '', monto, moneda }] })
      if (x.tipo !== 'divisa') throw new Error('modo')
      return x
    }
    const cambio = v('USD', '0').cambio
    const enDolares = v('USD', '100'), enSoles = v('PEN', String(Number((100 * cambio).toFixed(6))))
    expect(enDolares.aqui.queda.valor - enSoles.aqui.queda.valor).toBeCloseTo(100 * cambio * 0.1, 2)
    // Si el dólar baja, el pago en dólares también baja en soles.
    expect(enDolares.escenarios[0]!.queda.valor).toBeGreaterThan(enSoles.escenarios[0]!.queda.valor)
  })
})

describe('gastos escritos para el destino', () => {
  const de = (v: ReturnType<typeof comparacion>, id: string) => v.alla.tramos.find((t) => t.id === id)!.valor
  const alla = (c: Partial<Estado['gastosAlla']>) => ({ ...INICIAL.gastosAlla, ...c })
  it('sustituyen al estimado, en la moneda del destino, sin tocar lo de hoy', () => {
    const v = comparacion({ moneda: 'EUR', gastosAlla: alla({ comida: '310', educacion: '50' }) })
    expect(de(v, 'comida')).toBeCloseTo(310)
    expect(de(v, 'educacion')).toBeCloseTo(50)
    expect(v.aqui).toEqual(comparacion({ moneda: 'EUR' }).aqui)
  })
  it('sin escribir nada coincide con lo que se sugiere', () => {
    const v = comparacion({ moneda: 'EUR' }), s = estimadosAlla(INICIAL, d)
    for (const { id } of GRUPOS) expect(de(v, id)).toBeCloseTo(s[id])
  })
  it('un gasto fijo manda sobre lo escrito, aunque esté mal escrito', () => {
    const v = comparacion({ iguales: ['salud'], gastosAlla: alla({ salud: 'x' }) })
    expect(de(v, 'salud')).toBeCloseTo(gastosEstimados(d, 'sola').salud)
    expect(con({ gastosAlla: alla({ salud: 'x' }) }).errores['alla-salud']).toBeTruthy()
  })
  it('cobrando en divisa no intervienen', () => {
    expect(con({ modo: 'divisa', gastosAlla: alla({ salud: 'x' }) }).tipo).toBe('divisa')
  })
})
