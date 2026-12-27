import { FUENTES } from '../datos/catalogo.ts'

export const atribucion = (f: string, fecha?: string) => [FUENTES[f as keyof typeof FUENTES].atribucion, fecha].filter(Boolean).join(', ')

export function Fuente({ f, fecha }: { f: string; fecha?: string }) {
  return <a href={FUENTES[f as keyof typeof FUENTES].url} target="_blank" rel="noreferrer">{atribucion(f, fecha)}<span className="sr-only"> (se abre en otra pestaña)</span></a>
}
