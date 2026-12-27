import { leer } from './almacen.ts'
import { FUENTES, PAISES } from './catalogo.ts'
import { ajusteAtrasado, diasEntre, problemaPais } from './proteccion.ts'

/**
 * Comprueba lo guardado como conjunto. Los errores impiden publicar; los avisos señalan
 * datos que faltan o envejecen, sin impedir que se publique el resto.
 */
export async function verificar(carpeta: string, hoy: string): Promise<{ errores: string[]; avisos: string[] }> {
  const errores: string[] = []
  const avisos: string[] = []
  const [paises, cambio, canasta] = await Promise.all([
    leer(carpeta, 'paises.json'), leer(carpeta, 'cambio.json'), leer(carpeta, 'canasta-peru.json'),
  ])
  if (!paises || !cambio || !canasta) return { errores: ['Falta algún archivo de datos'], avisos }

  const conocida = (id: string) => id in FUENTES
  const codigos = paises.map((p) => p.codigo)
  // Perú es la referencia y España, el ejemplo de la portada.
  const imprescindibles = ['PER', 'ESP']
  for (const c of imprescindibles.filter((x) => !codigos.includes(x))) errores.push(`${c}: faltan sus precios`)
  for (const c of Object.keys(PAISES).filter((x) => !codigos.includes(x) && !imprescindibles.includes(x))) avisos.push(`${c}: sin precios`)
  if (new Set(codigos).size !== codigos.length) errores.push('Hay países repetidos')
  if (new Set(paises.map((p) => p.anioAjuste)).size > 1) errores.push('Hay países de años distintos')

  const anio = paises[0]?.anioAjuste
  if (anio && ajusteAtrasado(anio, hoy)) avisos.push(`Precios por país detenidos en ${anio}`)

  if (!cambio.tasas.USD || !cambio.tasas.EUR) errores.push('Falta el dólar o el euro')
  for (const [m, t] of Object.entries(cambio.tasas)) {
    if (diasEntre(hoy, t.fechaDato) > 4) errores.push(`${m}: fecha futura`)
    if (diasEntre(t.fechaDato, hoy) > 60) avisos.push(`${m}: tipo de cambio del ${t.fechaDato}`)
  }
  for (const p of paises) {
    if (!conocida(p.fuente)) errores.push(`${p.codigo}: fuente desconocida`)
    const problema = problemaPais(p, cambio.tasas)
    if (problema) errores.push(`${p.codigo}: ${problema}`)
  }

  const suma = Object.values(canasta.rubros).reduce((a, b) => a + b, canasta.vivienda)
  if (Math.abs(suma - canasta.total) > 6) errores.push(`La canasta suma ${suma} y no ${canasta.total}`)
  return { errores, avisos }
}
