/** Cliente genérico: nunca incluye datos personales. */
const CABECERAS = { 'User-Agent': 'comparador-costo-vida/1.0' }

type Opciones = { cuerpo?: unknown; intentos?: number; esperaMs?: number; limiteMs?: number }

export async function pedirTexto(url: string, o: Opciones = {}): Promise<string> {
  const { cuerpo, intentos = 3, esperaMs = 1000, limiteMs = 30_000 } = o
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
      return await r.text()
    } catch (e) {
      ultimo = e
    }
  }
  throw new Error(`Sin respuesta válida de ${new URL(url).host}: ${String(ultimo)}`)
}

export async function pedirJson(url: string, o?: Opciones): Promise<unknown> {
  const texto = await pedirTexto(url, o)
  try {
    return JSON.parse(texto)
  } catch {
    throw new Error(`${new URL(url).host} no devolvió JSON`)
  }
}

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
