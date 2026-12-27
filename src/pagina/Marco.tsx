import Link from 'next/link'
import type { ReactNode } from 'react'
import { rutaDe, RUTA_COBRO } from './enlaces.ts'

export const CAJA = 'mx-auto w-full max-w-290 px-4 sm:px-8'

export function Cabecera({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-linea">
      <div className={`${CAJA} flex min-h-16 items-center justify-between`}>
        <Link href="/" prefetch={false} className="py-2 text-xl font-bold tracking-tight text-verde no-underline">me-mudo</Link>
        {children}
      </div>
    </header>
  )
}

export function Pie({ ciudades }: { ciudades: { id: string; ciudad: string }[] }) {
  const enlaces = [
    ...ciudades.map((c) => [rutaDe(c.id, { paises: [] }), `Lima o ${c.ciudad}`] as const),
    [RUTA_COBRO, 'Cobrar en dólares'] as const, ['/metodologia', 'Cómo se calcula'] as const,
  ]
  return (
    <footer className="border-t border-linea">
      <div className={`${CAJA} py-6 text-tenue`}>
        <nav aria-label="Más comparaciones">
          <ul className="flex flex-wrap gap-x-6">
            {enlaces.map(([ruta, texto]) => <li key={ruta}><Link href={ruta} prefetch={false} className="inline-flex min-h-11 items-center">{texto}</Link></li>)}
          </ul>
        </nav>
        <p className="mt-3">me-mudo hace cuentas; no recomienda mudarse ni sustituye a un asesor.</p>
      </div>
    </footer>
  )
}
