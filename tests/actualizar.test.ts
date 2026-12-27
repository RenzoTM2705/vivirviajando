import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { actualizar, type Obtenedores } from '../src/datos/actualizar.ts'
import { leer } from '../src/datos/almacen.ts'
import { verificar } from '../src/datos/verificar.ts'

const HOY = '2026-12-26'
let carpeta: string
const texto = (a: string) => readFile(join(carpeta, a), 'utf8')
const caida = () => Promise.reject(new Error('HTTP 503'))
const todoCaido: Obtenedores = { alquileres: { bcrp: caida, zillow: caida }, paises: caida, cambio: caida }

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
      a: async () => [{ ...de('miami'), valor: de('miami').valor + 10 }],
      b: async () => [{ ...de('barcelona'), valor: de('barcelona').valor * 2 }],
    },
  })
  const nuevos = (await leer(carpeta, 'alquileres.json'))!
  expect(nuevos.find((a) => a.id === 'miami')!.valor).toBe(de('miami').valor + 10)
  expect(nuevos.find((a) => a.id === 'barcelona')).toEqual(de('barcelona'))
  expect(avisos.some((a) => a.startsWith('barcelona: rechazado, salto'))).toBe(true)
})

it('no mezcla países de años distintos', async () => {
  const previos = (await leer(carpeta, 'paises.json'))!
  const nuevos = previos.filter((p) => p.codigo !== 'CHL').map((p) => ({ ...p, anioAjuste: 2026 }))
  await actualizar(carpeta, HOY, { ...todoCaido, paises: async () => nuevos })
  const r = (await leer(carpeta, 'paises.json'))!
  expect(r.some((p) => p.codigo === 'CHL')).toBe(false)
  expect(new Set(r.map((p) => p.anioAjuste))).toEqual(new Set([2026]))
})

it('un archivo dañado detiene la actualización en vez de sobrescribirse', async () => {
  await writeFile(join(carpeta, 'alquileres.json'), '{')
  await expect(actualizar(carpeta, HOY, todoCaido)).rejects.toThrow()
  expect(await texto('alquileres.json')).toBe('{')
})

it('detecta una moneda mal asignada', async () => {
  const p = (await leer(carpeta, 'paises.json'))!
  p.find((x) => x.codigo === 'CHL')!.moneda = 'USD'
  await writeFile(join(carpeta, 'paises.json'), JSON.stringify(p))
  expect((await verificar(carpeta, HOY)).errores[0]).toMatch(/CHL: nivel de precios imposible/)
})
