import { FUENTES } from '../datos/catalogo.ts'

export const atribucion = (f: keyof typeof FUENTES) => FUENTES[f].atribucion

export function Fuente({ f }: { f: keyof typeof FUENTES }) {
  return <a href={FUENTES[f].url} target="_blank" rel="noreferrer">{atribucion(f)}<span className="sr-only"> (se abre en otra pestaña)</span></a>
}
