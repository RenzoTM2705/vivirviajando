import { FUENTES } from '../datos/catalogo.ts'

/** La licencia de Canadá pide la fecha dentro de su frase; en las demás va al final. */
export function atribucion(f: string, fecha?: string): string {
  const { atribucion: a } = FUENTES[f as keyof typeof FUENTES]
  return a.includes('{fecha}') ? a.replace('{fecha}', fecha ?? '') : [a, fecha].filter(Boolean).join(', ')
}

export function Fuente({ f, fecha }: { f: string; fecha?: string }) {
  return <a href={FUENTES[f as keyof typeof FUENTES].url} target="_blank" rel="noreferrer">{atribucion(f, fecha)}<span className="sr-only"> (se abre en otra pestaña)</span></a>
}
