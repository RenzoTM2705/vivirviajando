import type { Lado } from './modelo.ts'
import { dinero } from './numeros.ts'

const COLOR = ['bg-medio', 'bg-verde']

/** Cada gasto con una barra por lugar, todas en la misma escala. Con un solo lugar se usa el verde fuerte. */
export function Gastos({ lados, moneda }: { lados: Lado[]; moneda: string }) {
  const color = (i: number) => (lados.length === 1 ? 'bg-verde' : COLOR[i])
  const maximo = Math.max(1, ...lados.flatMap((l) => l.tramos.map((t) => t.valor)))
  const filas = lados[0]!.tramos
    .map((t, i) => ({ ...t, valores: lados.map((l) => l.tramos[i]!.valor) }))
    .filter((f) => f.id === 'alquiler' || f.valores.some((v) => v > 0))
  const fila = 'grid gap-x-4 gap-y-1.5 border-t border-linea py-3 sm:grid-cols-[170px_minmax(0,1fr)]'
  return (
    <section className="entra [--espera:140ms]">
      <h2>Gastos al mes</h2>
      {lados.length > 1 && (
        <p className="mt-2 flex flex-wrap gap-x-5" aria-hidden="true">
          {lados.map((l, i) => <span key={i} className="flex items-center gap-2 first-letter:uppercase"><span className={`muestra size-3.5 rounded-[3px] ${color(i)}`} />{l.nombre}</span>)}
        </p>
      )}
      <dl className="mt-3">
        {filas.map((f) => (
          <div key={f.id} className={fila}>
            <dt className={`font-semibold ${lados.length > 1 ? 'sm:row-span-2' : ''}`}>
              {f.nombre}
              {f.fijo && f.id !== 'fijos' && lados.length > 1 && <span className="ml-2 text-[15px] font-normal text-tenue">fijo</span>}
              {f.id === 'alquiler' && lados.some((l) => l.alquiler.margen !== null) && <span className="block text-[15px] font-normal text-tenue">{lados.every((l) => l.alquiler.margen !== null) ? 'estimado' : `estimado en ${lados.find((l) => l.alquiler.margen !== null)!.nombre}`}</span>}
            </dt>
            {f.valores.map((v, i) => (
              <dd key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:col-start-2">
                <span className={`barra ${color(i)}`} style={{ width: `${(v / maximo) * 100}%` }} />
                <span className="num min-w-22 text-right"><span className="sr-only">{lados[i]!.nombre}: </span>{dinero(v, moneda)}</span>
              </dd>
            ))}
          </div>
        ))}
        <div className={`${fila} font-semibold`}>
          <dt>Total</dt>
          {lados.map((l, i) => (
            <dd key={i} className="flex flex-wrap justify-between gap-x-3 sm:col-start-2">
              <span className="first-letter:uppercase">{l.nombre}</span>
              <span className="num">{dinero(l.total, moneda)}</span>
            </dd>
          ))}
        </div>
      </dl>
    </section>
  )
}
