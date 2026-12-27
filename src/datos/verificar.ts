import { leer } from './almacen.ts'
import { FUENTES } from './catalogo.ts'
import { alquilerVigente } from './proteccion.ts'

/** Comprueba lo guardado como conjunto. Devuelve los problemas que impiden publicar. */
export async function verificar(carpeta: string, hoy: string): Promise<{ errores: string[]; avisos: string[] }> {
  const errores: string[] = []
  const avisos: string[] = []
  const [alquileres, paises, cambio, canasta] = await Promise.all([
    leer(carpeta, 'alquileres.json'), leer(carpeta, 'paises.json'),
    leer(carpeta, 'cambio.json'), leer(carpeta, 'canasta-lima.json'),
  ])
  if (!alquileres || !paises || !cambio || !canasta) return { errores: ['Falta algún archivo de datos'], avisos }

  const conocida = (id: string) => id in FUENTES
  const codigos = new Set(paises.map((p) => p.codigo))
  const peru = paises.find((p) => p.codigo === 'PER')
  if (!peru) errores.push('Falta Perú')

  const ids = new Set<string>()
  for (const a of alquileres) {
    if (ids.has(a.id)) errores.push(`${a.id}: repetido`)
    ids.add(a.id)
    if (!conocida(a.fuente)) errores.push(`${a.id}: fuente desconocida`)
    if (!codigos.has(a.pais)) errores.push(`${a.id}: sin precios de ${a.pais}`)
    if (!alquilerVigente(a, hoy)) avisos.push(`${a.id}: alquiler vencido, pasa a país estimado`)
  }

  const usd = cambio.tasas.USD?.valor
  if (!usd || !cambio.tasas.EUR) errores.push('Falta el dólar o el euro')
  for (const p of paises) {
    if (!conocida(p.fuente)) errores.push(`${p.codigo}: fuente desconocida`)
    if (peru && p.anioAjuste !== peru.anioAjuste) errores.push(`${p.codigo}: año distinto al de Perú`)
    const tasa = p.moneda === 'PEN' ? 1 : cambio.tasas[p.moneda]?.valor
    if (!tasa) errores.push(`${p.codigo}: sin tipo de cambio de ${p.moneda}`)
    else if (usd) {
      // Nivel de precios frente a EE. UU.: fuera de este margen, la moneda está mal asignada o cambió.
      const nivel = (p.ppp.alimentos * p.ajuste) / (tasa / usd)
      if (nivel < 0.2 || nivel > 2.5) errores.push(`${p.codigo}: nivel de precios imposible (${nivel.toFixed(2)})`)
    }
  }

  const suma = Object.values(canasta.rubros).reduce((a, b) => a + b, canasta.vivienda)
  if (Math.abs(suma - canasta.total) > 6) errores.push(`La canasta suma ${suma} y no ${canasta.total}`)
  return { errores, avisos }
}
