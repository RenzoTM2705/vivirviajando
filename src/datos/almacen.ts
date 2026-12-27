import { readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { z } from 'zod'
import { FUENTES } from './catalogo.ts'
import { esquemaAlquiler, esquemaCambio, esquemaCanasta, esquemaFuente, esquemaPais, esquemaPendientes } from './esquema.ts'

export const ESQUEMAS = {
  'alquileres.json': z.array(esquemaAlquiler),
  'paises.json': z.array(esquemaPais),
  'cambio.json': esquemaCambio,
  'canasta-lima.json': esquemaCanasta,
  'pendientes.json': esquemaPendientes,
}
type Archivo = keyof typeof ESQUEMAS
type Contenido<A extends Archivo> = z.infer<(typeof ESQUEMAS)[A]>

z.record(z.string(), esquemaFuente).parse(FUENTES)

/** `null` solo si el archivo aún no existe; si está dañado, falla. */
export async function leer<A extends Archivo>(carpeta: string, archivo: A): Promise<Contenido<A> | null> {
  let texto: string
  try {
    texto = await readFile(join(carpeta, archivo), 'utf8')
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
  return ESQUEMAS[archivo].parse(JSON.parse(texto)) as Contenido<A>
}

/** Valida antes de escribir y reemplaza de una vez, para no dejar archivos a medias. */
export async function guardar<A extends Archivo>(carpeta: string, archivo: A, datos: Contenido<A>) {
  const valido = ESQUEMAS[archivo].parse(datos)
  const destino = join(carpeta, archivo)
  await writeFile(`${destino}.tmp`, `${JSON.stringify(valido, null, 2)}\n`)
  await rename(`${destino}.tmp`, destino)
}
