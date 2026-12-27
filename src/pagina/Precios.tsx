import Link from 'next/link'
import { alquilerEstimado, calcular, cambiar, GRUPOS, INICIAL, NETO_EJEMPLO, type Datos } from './modelo.ts'
import { aprox, dinero, leerNumero } from './numeros.ts'

/** Diferencia de precio de cada grupo frente a Perú, en porcentaje. */
export function diferencias(destino: string, d: Datos, hoy: string) {
  const v = calcular({ ...cambiar(INICIAL, { destino }), rentaAqui: '0', rentaAlla: '0' }, d, hoy)
  if (v.tipo !== 'comparacion') return []
  return GRUPOS.flatMap((g) => {
    const de = (l: typeof v.aqui) => l.tramos.find((t) => t.id === g.id)!.valor
    return de(v.aqui) > 0 ? [{ nombre: g.nombre, porcentaje: Math.round((de(v.alla) / de(v.aqui) - 1) * 100) }] : []
  })
}

const FILA = 'border-t border-linea'
const CELDA = 'num py-2.5 pl-3 text-right'

/** Contenido propio de cada destino, generado en el servidor. */
export function Precios({ destino, nombre, pais, datos, hoy }: { destino: string; nombre: string; pais: string; datos: Datos; hoy: string }) {
  const lista = diferencias(destino, datos, hoy)
  const { moneda } = datos.paises.find((p) => p.nombre === pais)!
  const base = alquilerEstimado(INICIAL.origen, 'sola', datos, hoy)
  const tasa = datos.cambio.tasas[moneda]?.valor
  // Alquileres de ejemplo redondos, en torno a lo que cuesta un departamento en Jesús María.
  const ejemplos = destino.startsWith('pais/') && base && tasa
    ? [0.5, 1, 1.5, 2].map((f) => Number((base * tasa * f).toPrecision(1)))
    : []
  const filas = [...new Set(ejemplos)].flatMap((renta) => {
    const v = calcular({ ...cambiar(INICIAL, { destino }), rentaAlla: String(renta) }, datos, hoy)
    return v.tipo === 'comparacion' ? [{ renta, igual: v.igualLocal.valor, soles: v.igual.valor }] : []
  })
  return (
    <section className="asoma mt-12 grid items-start gap-x-16 gap-y-10 md:grid-cols-2">
      <div>
        <h2>Precios en {pais} frente a Perú</h2>
        <table className="mt-3 w-full border-collapse border-b border-linea">
          <thead className="sr-only"><tr><th scope="col">Gasto</th><th scope="col">Diferencia</th></tr></thead>
          <tbody>
            {lista.map((x) => (
              <tr key={x.nombre} className={FILA}>
                <th scope="row" className="py-2.5 text-left font-semibold">{x.nombre}</th>
                <td className={CELDA}>{x.porcentaje === 0 ? 'Casi igual' : `${Math.abs(x.porcentaje)}\u00a0% ${x.porcentaje > 0 ? 'más caro' : 'más barato'}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-tenue">Promedios nacionales al cambio de hoy, con un margen del 10&nbsp;%. <Link href="/metodologia" prefetch={false}>Cómo se calcula</Link>.</p>
      </div>
      {filas.length > 0 && (
        <div>
          <h2>Sueldo necesario según el alquiler</h2>
          <table className="mt-3 w-full border-collapse border-b border-linea">
            <thead><tr><th scope="col" className="py-2.5 text-left font-semibold">Si pagas de alquiler</th><th scope="col" className="py-2.5 pl-3 text-right font-semibold">Necesitas ganar</th></tr></thead>
            <tbody>
              {filas.map((x) => (
                <tr key={x.renta} className={FILA}>
                  <th scope="row" className="num py-2.5 text-left font-normal">{dinero(x.renta, moneda)}</th>
                  <td className={CELDA}>{aprox(x.igual, moneda)}{moneda !== 'PEN' && <span className="text-tenue"> ({aprox(x.soles, 'PEN')})</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-tenue">Neto al mes para que una persona viva como en Jesús María ganando {dinero(leerNumero(NETO_EJEMPLO)!, 'PEN')}. Los alquileres son ejemplos, no promedios de {nombre}.</p>
        </div>
      )}
    </section>
  )
}
