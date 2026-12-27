/** Cliente genérico: nunca incluye datos personales. */
const CABECERAS = { 'User-Agent': 'comparador-costo-vida/1.0' }

type Opciones = { cuerpo?: unknown; intentos?: number; esperaMs?: number; limiteMs?: number }

async function pedir<T>(url: string, o: Opciones, leer: (texto: string) => T): Promise<T> {
  const { cuerpo, intentos = 3, esperaMs = 3000, limiteMs = 30_000 } = o
  let ultimo: unknown
  for (let i = 0; i < intentos; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, esperaMs * i))
    try {
      const r = await fetch(url, {
        method: cuerpo === undefined ? 'GET' : 'POST',
        headers: cuerpo === undefined ? CABECERAS : { ...CABECERAS, 'Content-Type': 'application/json' },
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
        signal: AbortSignal.timeout(limiteMs),
      })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return leer(await r.text())
    } catch (e) {
      ultimo = e
    }
  }
  throw new Error(`Sin respuesta válida de ${new URL(url).host}: ${String(ultimo)}`)
}

export const pedirTexto = (url: string, o: Opciones = {}) => pedir(url, o, (t) => t)

/** Algunos servidores responden 200 con una página HTML: se trata como fallo y se reintenta. */
export const pedirJson = (url: string, o: Opciones = {}): Promise<unknown> =>
  pedir(url, o, (t) => {
    try {
      return JSON.parse(t) as unknown
    } catch {
      throw new Error('la respuesta no es JSON')
    }
  })

/** Ejecuta tareas con un máximo de peticiones simultáneas. */
export async function enGrupos<T, R>(lista: readonly T[], tope: number, f: (x: T) => Promise<R>): Promise<R[]> {
  const salida: R[] = new Array(lista.length)
  let i = 0
  await Promise.all(
    Array.from({ length: Math.min(tope, lista.length) }, async () => {
      while (i < lista.length) {
        const n = i++
        salida[n] = await f(lista[n]!)
      }
    }),
  )
  return salida
}
