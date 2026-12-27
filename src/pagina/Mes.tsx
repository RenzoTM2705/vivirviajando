import { almanaque, MAX_DIAS, type Celda, type IdGasto, type Lado } from './modelo.ts'
import { aprox, dinero, textoDias } from './numeros.ts'

/** Clases escritas enteras para que Tailwind las encuentre. */
export const FONDO: Record<IdGasto, string> = {
  alquiler: 'bg-alquiler', comida: 'bg-comida', transporte: 'bg-transporte', salud: 'bg-salud', casa: 'bg-casa', resto: 'bg-resto', educacion: 'bg-educacion',
}
const CON_TEXTO_BLANCO = new Set<IdGasto>(['alquiler', 'transporte', 'salud', 'educacion'])

function Dia({ dia, extra, partes }: Celda) {
  if (extra) return <li className="dia grid aspect-5/4 place-items-center border-2 border-dashed border-rojo text-rojo">{dia}</li>
  const centro = partes.find((p) => p.de <= 0.5 && p.a >= 0.5)
  const color = centro ? (CON_TEXTO_BLANCO.has(centro.id) ? 'text-hoja' : 'text-tinta') : partes.length ? 'text-tinta' : 'text-rojo'
  return (
    <li className={`dia relative isolate grid aspect-5/4 place-items-center border-[1.5px] border-tinta bg-hoja ${color}`}>
      {partes.map((p) => (
        <span key={p.id} className={`absolute inset-y-0 -z-10 ${FONDO[p.id]}`} style={{ left: `${p.de * 100}%`, right: `${(1 - p.a) * 100}%` }} />
      ))}
      {dia}
    </li>
  )
}

function resumen({ libres, dias }: Lado): string {
  if (libres.valor < -0.25) return `Necesitarías ${textoDias(dias) === '30 días' ? 'algo más de 30 días' : textoDias(dias)} de sueldo para pagar el mes`
  if (libres.valor < 0.25) return 'El sueldo se va justo en los gastos'
  return `${libres.valor < 1.25 ? 'Te queda' : 'Te quedan'} ${textoDias(libres.valor)} de sueldo para ti`
}

export function Mes({ lado, moneda, rotulo }: { lado: Lado; moneda: string; rotulo: string }) {
  const { netoLocal: local, queda, alquiler } = lado
  return (
    <section className="bg-hoja px-3 pb-4 sm:px-4.5 sm:pb-5">
      <header className="-mx-3 mb-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5 bg-rojo px-3 py-2.5 text-hoja sm:-mx-4.5 sm:mb-3.5 sm:px-4.5">
        <h2 className="text-[34px] first-letter:uppercase sm:text-[38px]">{lado.nombre}</h2>
        <p className="min-w-0 leading-tight sm:text-right">
          <span className="block text-[15px]">{rotulo}</span>
          <strong className="num">{aprox(lado.neto, moneda)}</strong>
          {local.moneda !== moneda && <span className="num"> ({aprox(local.valor, local.moneda)})</span>}
        </p>
      </header>
      {/* La tabla da los mismos datos a quien no ve el dibujo. */}
      <ol aria-hidden="true" className="grid grid-cols-7 gap-1 font-titular text-[clamp(24px,3vw,38px)] leading-none font-bold">
        {almanaque(lado.tramos).map((c) => <Dia key={c.dia} {...c} />)}
      </ol>
      {lado.dias > MAX_DIAS && <p className="mt-2">El almanaque se corta en el día {MAX_DIAS}.</p>}
      <p className="mt-4 text-balance font-titular text-[30px] leading-[1.05] font-black text-rojo">{resumen(lado)}</p>
      <p className="mt-1.5">
        {queda.valor < 0 ? 'Faltan' : 'Son'} <strong className="num">{aprox(Math.abs(queda.valor), moneda)}</strong> al mes
        {Math.abs(queda.max - queda.min) > 1 && (queda.min < 0
          ? <>. Según el alquiler real, el mes cerraría entre <span className="num">{aprox(queda.min, moneda)}</span> y <span className="num">{aprox(queda.max, moneda)}</span></>
          : <>, entre <span className="num">{aprox(queda.min, moneda)}</span> y <span className="num">{aprox(queda.max, moneda)}</span></>)}.{' '}
        {alquiler.margen === null
          ? <>Con tu alquiler de <span className="num">{dinero(alquiler.valor, moneda)}</span>.</>
          : <>Alquiler estimado con un margen del {Math.round(alquiler.margen * 100)}&nbsp;%.</>}
      </p>
    </section>
  )
}

export function TablaGastos({ lados, moneda }: { lados: Lado[]; moneda: string }) {
  const filas = lados[0]!.tramos.map((t, i) => ({ ...t, celdas: lados.map((l) => l.tramos[i]!) })).filter((f) => f.id === 'alquiler' || f.celdas.some((c) => c.valor > 0))
  const base = 'px-2 py-2.5 sm:px-4.5'
  const celda = `${base} text-right`
  return (
    <table className="mt-7 w-full table-fixed border-collapse bg-hoja">
      <caption className="bg-cielo pb-3 text-left font-titular text-[32px] leading-none font-black">Días de sueldo que se lleva cada gasto</caption>
      <thead>
        <tr>
          <th scope="col" className={`${base} text-left`}>Gasto</th>
          {lados.map((l, i) => <th key={i} scope="col" className={`${celda} first-letter:uppercase`}>{l.nombre}</th>)}
        </tr>
      </thead>
      <tbody>
        {filas.map((f) => (
          <tr key={f.id} className="border-t-[1.5px] border-tinta/25">
            <th scope="row" className={`${base} text-left`}>
              <span className="flex items-center gap-2.5"><span className={`muestra size-4.5 shrink-0 border-[1.5px] border-tinta ${FONDO[f.id]}`} />{f.nombre}</span>
            </th>
            {f.celdas.map((c, i) => (
              <td key={i} className={celda}>{textoDias(c.dias)}<span className="num block text-[15px]">{aprox(c.valor, moneda)}</span></td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t-[3px] border-tinta font-bold">
          <th scope="row" className={`${base} text-left`}>Total de gastos</th>
          {lados.map((l, i) => (
            <td key={i} className={celda}>{textoDias(l.dias)}<span className="num block text-[15px]">{aprox(l.tramos.reduce((s, t) => s + t.valor, 0), moneda)}</span></td>
          ))}
        </tr>
      </tfoot>
    </table>
  )
}
