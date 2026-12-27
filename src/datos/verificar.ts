import { leer } from './almacen.ts'
import { DISTRITOS_LIMA, FUENTES, PAISES } from './catalogo.ts'
import { ajusteAtrasado, alquilerVigente, diasEntre, problemaAlquiler, problemaPais } from './proteccion.ts'

const IDS_ESPERADOS = DISTRITOS_LIMA.map((d) => `lima/${d[1]}`)

/**
 * Comprueba lo guardado como conjunto. Los errores impiden publicar; los avisos señalan
 * datos que faltan o envejecen, sin impedir que se publique el resto.
 */
export async function verificar(carpeta: string, hoy: string): Promise<{ errores: string[]; avisos: string[] }> {
  const errores: string[] = []
  const avisos: string[] = []
  const [alquileres, paises, cambio, canasta] = await Promise.all([
    leer(carpeta, 'alquileres.json'), leer(carpeta, 'paises.json'),
    leer(carpeta, 'cambio.json'), leer(carpeta, 'canasta-lima.json'),
  ])
  if (!alquileres || !paises || !cambio || !canasta) return { errores: ['Falta algún archivo de datos'], avisos }

  const conocida = (id: string) => id in FUENTES
  const ids = alquileres.map((a) => a.id)
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) errores.push(`${id}: repetido`)
  for (const id of ids.filter((x) => !IDS_ESPERADOS.includes(x))) errores.push(`${id}: distrito fuera del catálogo`)
  for (const id of IDS_ESPERADOS.filter((x) => !ids.includes(x))) avisos.push(`${id}: sin alquiler`)
  for (const a of alquileres) {
    if (!conocida(a.fuente)) errores.push(`${a.id}: fuente desconocida`)
    const problema = problemaAlquiler(a, hoy)
    if (problema) errores.push(`${a.id}: ${problema}`)
    if (!alquilerVigente(a, hoy)) avisos.push(`${a.id}: alquiler vencido, se pedirá a la persona`)
  }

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
