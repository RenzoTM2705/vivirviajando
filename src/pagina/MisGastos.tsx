import { useRef } from 'react'
import type { Errores, Estado, Fijo, IdGrupo, MonedaVista } from './modelo.ts'
import { GRUPOS, MAX_FIJOS } from './modelo.ts'

const MARCA = 'size-5'
const miles = (n: number) => Math.round(n).toLocaleString('en-US')
const FILA = 'grid items-center gap-x-2'
const DOS = 'grid-cols-[minmax(0,1fr)_116px]'
/** El nombre va en su propia línea, para que quepan cifras como 1,500,000. */
const CUATRO = 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_32px] gap-y-1'

/** Gastos de hoy y de allá, con la opción de que no cambien al mudarse, y otros gastos fijos en cualquier moneda. */
export function MisGastos({ e, errores, sugeridos, sugeridosAlla, monedaAlla, cambiar }: {
  e: Estado; errores: Errores; sugeridos: Record<IdGrupo, number>; sugeridosAlla: Record<IdGrupo, number>; monedaAlla: string; cambiar: (c: Partial<Estado>) => void
}) {
  const zona = useRef<HTMLDivElement>(null)
  const divisa = e.modo === 'divisa'
  const fila = `${FILA} ${divisa ? DOS : CUATRO}`
  const poner = (i: number, c: Partial<Fijo>) => cambiar({ fijos: e.fijos.map((x, n) => (n === i ? { ...x, ...c } : x)) })
  const enfocar = (selector: string) => requestAnimationFrame(() => zona.current?.querySelector<HTMLElement>(selector)?.focus())
  const nota = (id: string, donde = '') => errores[id as keyof Errores] && <p id={`${id}-error`} className="mt-1 text-[15px] leading-tight font-semibold text-error">{donde}{errores[id as keyof Errores]}</p>
  const importe = (id: string, valor: string, alCambiar: (v: string) => void, resto: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input id={id} type="text" inputMode="decimal" autoComplete="off" maxLength={16} value={valor} onChange={(ev) => alCambiar(ev.target.value)}
      aria-invalid={errores[id as keyof Errores] ? true : undefined} aria-describedby={errores[id as keyof Errores] ? `${id}-error` : undefined} {...resto} />
  )
  return (
    <div ref={zona} className="mt-5">
      <div className={`${fila} text-[15px] leading-tight text-tenue`} aria-hidden="true">{divisa && <span />}<span>Hoy, S/</span>{!divisa && <><span>Allá, {monedaAlla}</span><span className="text-center">Fijo</span></>}</div>
      <ul className={`mt-2.5 ${divisa ? 'space-y-2' : 'space-y-3'}`}>
        {GRUPOS.map((g) => (
          <li key={g.id}>
            <div className={fila}>
              <label htmlFor={g.id} className={`text-[15px] leading-tight font-semibold ${divisa ? '' : 'col-span-3'}`}>{g.nombre}</label>
              {importe(g.id, e.gastos[g.id], (t) => cambiar({ gastos: { ...e.gastos, [g.id]: t } }), { className: 'control px-2.5', placeholder: miles(sugeridos[g.id]), 'aria-label': `${g.nombre} hoy, en soles` })}
              {!divisa && importe(`alla-${g.id}`, e.iguales.includes(g.id) ? '' : e.gastosAlla[g.id], (t) => cambiar({ gastosAlla: { ...e.gastosAlla, [g.id]: t } }), {
                className: 'control px-2.5 disabled:border-linea disabled:bg-suave', placeholder: miles(sugeridosAlla[g.id]), disabled: e.iguales.includes(g.id), 'aria-label': `${g.nombre} allá, en ${monedaAlla}`,
              })}
              {!divisa && (
                <label className="flex h-12 items-center justify-center">
                  <input type="checkbox" className={MARCA} aria-label={`${g.nombre}: fijo, no cambia al mudarme`} checked={e.iguales.includes(g.id)}
                    onChange={(ev) => cambiar({ iguales: ev.target.checked ? [...e.iguales, g.id] : e.iguales.filter((x) => x !== g.id) })} />
                </label>
              )}
            </div>
            {nota(g.id, divisa ? '' : 'Hoy: ')}
            {!divisa && !e.iguales.includes(g.id) && nota(`alla-${g.id}`, 'Allá: ')}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[15px] text-tenue">{divisa ? 'Vacío = estimado.' : 'Vacío = estimado. Fijo = los mismos soles allá.'}</p>

      <h3 className="mt-6 text-[17px] font-bold">Otros gastos fijos</h3>
      <p className="text-[15px] text-tenue">Un préstamo, una suscripción en dólares…</p>
      <ul className="mt-2 space-y-4">
        {e.fijos.map((x, i) => (
          <li key={i}>
            <div className="grid grid-cols-[minmax(0,1fr)_76px_44px] gap-2">
              <input type="text" aria-label={`Nombre del gasto fijo ${i + 1}`} data-fijo={i} maxLength={40} autoComplete="off" placeholder="Nombre (opcional)" value={x.nombre} onChange={(ev) => poner(i, { nombre: ev.target.value })} className="control col-span-2 px-3" />
              <button type="button" aria-label={`Quitar ${x.nombre || `el gasto fijo ${i + 1}`}`} onClick={() => { cambiar({ fijos: e.fijos.filter((_, n) => n !== i) }); enfocar('[data-anadir]') }} className="flex h-12 items-center justify-center rounded-[10px] text-tenue hover:bg-suave hover:text-verde">
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
              {importe(`fijo${i}`, x.monto, (monto) => poner(i, { monto }), { className: 'control px-3', placeholder: '0', 'aria-label': `Importe al mes del gasto fijo ${i + 1}` })}
              <select aria-label={`Moneda del gasto fijo ${i + 1}`} value={x.moneda} onChange={(ev) => poner(i, { moneda: ev.target.value as MonedaVista })} className="control px-2">
                <option value="PEN">S/</option><option value="USD">US$</option><option value="EUR">€</option>
              </select>
            </div>
            {nota(`fijo${i}`)}
          </li>
        ))}
      </ul>
      <button type="button" data-anadir aria-disabled={e.fijos.length >= MAX_FIJOS} onClick={() => {
        if (e.fijos.length >= MAX_FIJOS) return
        cambiar({ fijos: [...e.fijos, { nombre: '', monto: '', moneda: 'PEN' }] })
        enfocar(`[data-fijo="${e.fijos.length}"]`)
      }} className="mt-3 min-h-12 w-full rounded-[10px] border border-verde px-4 font-semibold text-verde hover:bg-suave">
        {e.fijos.length >= MAX_FIJOS ? `Máximo ${MAX_FIJOS}` : 'Añadir gasto fijo'}
      </button>
    </div>
  )
}
