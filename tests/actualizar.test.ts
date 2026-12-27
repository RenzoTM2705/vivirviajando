import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { actualizar, type Obtenedores } from '../src/datos/actualizar.ts'
import { leer } from '../src/datos/almacen.ts'
import type { Alquiler, Pais } from '../src/datos/esquema.ts'
import { verificar } from '../src/datos/verificar.ts'

const HOY = '2026-12-26'
let carpeta: string
const texto = (a: string) => readFile(join(carpeta, a), 'utf8')
const caida = () => Promise.reject(new Error('HTTP 503'))
const todoCaido: Obtenedores = { alquileres: { bcrp: caida, otra: caida }, paises: caida, cambio: caida }

beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'datos-'))
  await cp('tests/muestra', carpeta, { recursive: true })
})
afterEach(() => rm(carpeta, { recursive: true }))

it('la muestra es válida', async () => {
  expect(await verificar(carpeta, HOY)).toEqual({ errores: [], avisos: [] })
})

it('si caen todas las fuentes, no cambia nada y avisa', async () => {
  const archivos = ['alquileres.json', 'paises.json', 'cambio.json']
  const antes = await Promise.all(archivos.map(texto))
  const avisos = await actualizar(carpeta, HOY, todoCaido)
  expect(await Promise.all(archivos.map(texto))).toEqual(antes)
  expect(avisos).toHaveLength(4)
})

it('actualiza lo válido aunque otra fuente falle o traiga un salto', async () => {
  const previos = (await leer(carpeta, 'alquileres.json'))!
  const de = (id: string) => previos.find((a) => a.id === id)!
  const avisos = await actualizar(carpeta, HOY, {
    ...todoCaido,
    alquileres: {
      a: async () => [{ ...de('lima/surco'), valor: de('lima/surco').valor * 1.1 }],
      b: async () => [{ ...de('lima/lince'), valor: de('lima/lince').valor * 2 }],
    },
  })
  const nuevos = (await leer(carpeta, 'alquileres.json'))!
  expect(nuevos.find((a) => a.id === 'lima/surco')!.valor).toBe(de('lima/surco').valor * 1.1)
  expect(nuevos.find((a) => a.id === 'lima/lince')).toEqual(de('lima/lince'))
  expect(avisos.some((a) => a.startsWith('lima/lince: rechazado, salto'))).toBe(true)
})

it('un salto real entra cuando una publicación posterior lo confirma', async () => {
  const previo = (await leer(carpeta, 'alquileres.json'))!.find((a) => a.id === 'lima/lince')!
  const lectura = (valor: number, fechaDato: string): Obtenedores => ({
    ...todoCaido, alquileres: { a: async () => [{ ...previo, valor, fechaDato }] },
  })
  const valor = async () => (await leer(carpeta, 'alquileres.json'))!.find((a) => a.id === 'lima/lince')!.valor
  await actualizar(carpeta, '2026-12-26', lectura(previo.valor * 1.5, '2026-09-30'))
  await actualizar(carpeta, '2027-01-20', lectura(previo.valor * 1.5, '2026-09-30'))
  expect(await valor()).toBe(previo.valor)
  await actualizar(carpeta, '2027-02-03', lectura(previo.valor * 1.51, '2026-12-31'))
  expect(await valor()).toBe(previo.valor * 1.51)
  expect(await leer(carpeta, 'pendientes.json')).toEqual({})
})

const conPaises = async (cambiar: (p: Pais[]) => Pais[]) => {
  const previos = (await leer(carpeta, 'paises.json'))!
  const avisos = await actualizar(carpeta, HOY, { ...todoCaido, paises: async () => cambiar(structuredClone(previos)) })
  return { previos, avisos, nuevos: (await leer(carpeta, 'paises.json'))! }
}
const anio = (ps: Pais[], anioAjuste: number) => ps.map((p) => ({ ...p, anioAjuste }))

it('avanza de año solo si llegan todos los países', async () => {
  const falta = await conPaises((ps) => anio(ps, 2026).filter((p) => p.codigo !== 'CHL'))
  expect(falta.nuevos).toEqual(falta.previos)
  expect(falta.avisos.join()).toMatch(/faltan CHL/)
  const completo = await conPaises((ps) => anio(ps, 2026))
  expect(completo.nuevos.every((p) => p.anioAjuste === 2026)).toBe(true)
})

it('admite la inflación alta de un país al avanzar de año', async () => {
  const r = await conPaises((ps) => anio(ps, 2026).map((p) => (p.codigo === 'SUR' ? { ...p, ajuste: p.ajuste * 1.46 } : p)))
  expect(r.nuevos.every((p) => p.anioAjuste === 2026)).toBe(true)
})

it('avisa si los precios por país se quedan detenidos', async () => {
  expect((await verificar(carpeta, '2027-06-01')).avisos.join()).not.toMatch(/detenidos/)
  expect((await verificar(carpeta, '2028-02-01')).avisos).toContain('Precios por país detenidos en 2025')
})

it('no retrocede de año', async () => {
  const r = await conPaises((ps) => anio(ps, 2023))
  expect(r.nuevos).toEqual(r.previos)
  expect(r.avisos.join()).toMatch(/anterior a 2025/)
})

it('rechaza saltos en cualquier rubro o en el ajuste y conserva ese país', async () => {
  const r = await conPaises((ps) => ps.map((p) => {
    if (p.codigo === 'ESP') return { ...p, ppp: { ...p.ppp, restaurantes: p.ppp.restaurantes * 1.5 } }
    if (p.codigo === 'USA') return { ...p, ajuste: p.ajuste * 1.3 }
    if (p.codigo === 'PER') return { ...p, ajuste: p.ajuste * 1.01 }
    return p
  }))
  const de = (ps: Pais[], c: string) => ps.find((p) => p.codigo === c)!
  expect(de(r.nuevos, 'ESP')).toEqual(de(r.previos, 'ESP'))
  expect(de(r.nuevos, 'USA')).toEqual(de(r.previos, 'USA'))
  expect(de(r.nuevos, 'PER').ajuste).toBeCloseTo(de(r.previos, 'PER').ajuste * 1.01)
})

it('un archivo dañado detiene la actualización en vez de sobrescribirse', async () => {
  await writeFile(join(carpeta, 'alquileres.json'), '{')
  await expect(actualizar(carpeta, HOY, todoCaido)).rejects.toThrow()
  expect(await texto('alquileres.json')).toBe('{')
})

it.each([['CAN', 'USD'], ['ESP', 'USD'], ['BLZ', 'USD'], ['CHL', 'USD']])('detecta %s con la moneda %s', async (c, m) => {
  const p = (await leer(carpeta, 'paises.json'))!
  p.find((x) => x.codigo === c)!.moneda = m
  await writeFile(join(carpeta, 'paises.json'), JSON.stringify(p))
  expect((await verificar(carpeta, HOY)).errores).toEqual([`${c}: moneda inesperada (${m})`])
})

it('detecta alquileres imposibles, futuros o ausentes', async () => {
  const a = (await leer(carpeta, 'alquileres.json'))!.find((x) => x.id === 'lima/lince')!
  const con = async (c: Partial<Alquiler>) => {
    await writeFile(join(carpeta, 'alquileres.json'), JSON.stringify([{ ...a, ...c }]))
    return verificar(carpeta, HOY)
  }
  expect((await con({ moneda: 'PEN' })).errores[0]).toMatch(/moneda/)
  expect((await con({ valor: 1 })).errores[0]).toMatch(/imposible/)
  expect((await con({ fechaDato: '2030-01-01' })).errores[0]).toMatch(/futura/)
  expect((await con({})).avisos).toContain('lima/surco: sin alquiler')
})

it('avisa si el tipo de cambio es antiguo', async () => {
  const c = (await leer(carpeta, 'cambio.json'))!
  c.tasas.USD!.fechaDato = '2023-01-02'
  await writeFile(join(carpeta, 'cambio.json'), JSON.stringify(c))
  expect((await verificar(carpeta, HOY)).avisos).toEqual(['USD: tipo de cambio del 2023-01-02'])
})
