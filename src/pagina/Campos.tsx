import type { ReactNode } from 'react'

type Base = { id: string; rotulo: ReactNode; className?: string }

export function CampoImporte({ id, rotulo, className, unidad, valor, alCambiar, error, ayuda, sugerencia }: Base & {
  unidad: string
  valor: string
  alCambiar: (v: string) => void
  error?: string
  ayuda?: ReactNode
  sugerencia?: string
}) {
  const notas = [error && `${id}-error`, ayuda && `${id}-ayuda`].filter(Boolean).join(' ')
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] leading-tight font-semibold">{rotulo}</label>
      <div className="control flex items-center gap-2 px-3">
        <span aria-hidden="true" className="text-tenue">{unidad}</span>
        <input
          id={id} type="text" inputMode="decimal" autoComplete="off" maxLength={16} value={valor} placeholder={sugerencia}
          onChange={(e) => alCambiar(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={notas || undefined}
          className="h-full w-full min-w-0 bg-transparent outline-none"
        />
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-[15px] leading-tight font-semibold text-error">{error}</p>}
      {ayuda && <p id={`${id}-ayuda`} className="mt-1.5 text-[15px] leading-snug text-tenue">{ayuda}</p>}
    </div>
  )
}

export function Selector({ id, rotulo, className, valor, alCambiar, children }: Base & {
  valor: string
  alCambiar: (v: string) => void
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] leading-tight font-semibold">{rotulo}</label>
      <select id={id} value={valor} onChange={(e) => alCambiar(e.target.value)} className="control px-2.5">{children}</select>
    </div>
  )
}

/** Opciones que se ven todas a la vez. Son botones de radio: las flechas cambian de una a otra. */
export function Opciones<T extends string>({ nombre, leyenda, opciones, valor, alCambiar, className = '', opcion, activa }: {
  nombre: string
  leyenda: string
  opciones: readonly (readonly [T, string])[]
  valor: T
  alCambiar: (v: T) => void
  className?: string
  opcion: string
  activa: string
}) {
  return (
    <fieldset className={`flex ${className}`}>
      <legend className="sr-only">{leyenda}</legend>
      {opciones.map(([v, texto]) => (
        <label key={v} className={`relative flex min-h-11 items-center justify-center text-center leading-tight font-semibold has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-verde ${opcion} ${v === valor ? activa : ''}`}>
          <input type="radio" name={nombre} value={v} checked={v === valor} onChange={() => alCambiar(v)} className="sr-only" />
          {texto}
        </label>
      ))}
    </fieldset>
  )
}
