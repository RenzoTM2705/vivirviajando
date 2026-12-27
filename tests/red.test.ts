import { afterEach, expect, it, vi } from 'vitest'
import { pedirJson } from '../src/datos/red.ts'

afterEach(() => vi.unstubAllGlobals())

it('reintenta cuando el servidor responde 200 con HTML', async () => {
  const f = vi.fn().mockResolvedValueOnce(new Response('<html>')).mockResolvedValueOnce(new Response('{"a":1}'))
  vi.stubGlobal('fetch', f)
  expect(await pedirJson('https://ejemplo.test/x', { esperaMs: 1 })).toEqual({ a: 1 })
  expect(f).toHaveBeenCalledTimes(2)
})

it('se rinde tras tres intentos', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>')))
  await expect(pedirJson('https://ejemplo.test/x', { esperaMs: 1 })).rejects.toThrow(/no es JSON/)
})
