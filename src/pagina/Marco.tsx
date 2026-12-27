import Link from 'next/link'
import type { ReactNode } from 'react'
import { rutaDe, RUTA_COBRO } from './enlaces.ts'

export const CAJA = 'mx-auto w-full max-w-290 px-4 sm:px-8'

export function Cabecera({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-linea">
      <div className={`${CAJA} flex min-h-16 items-center justify-between`}>
        <Link href="/" prefetch={false} className="-ml-1 py-2"><img src="/logo-animado.svg" alt="VivirViajando" width="182" height="44" className="h-11 w-auto max-[359px]:h-8" /></Link>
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
      <div className={`${CAJA} py-8 text-tenue sm:flex sm:items-start sm:gap-12`}>
        <img src="/logo-vertical.svg" alt="" width="150" height="120" loading="lazy" className="mb-4 shrink-0" />
        <div>
        <nav aria-label="Más comparaciones">
          <ul className="flex flex-wrap gap-x-6">
            {enlaces.map(([ruta, texto]) => <li key={ruta}><Link href={ruta} prefetch={false} className="inline-flex min-h-11 items-center">{texto}</Link></li>)}
          </ul>
        </nav>
        <p className="mt-3">VivirViajando hace cuentas; no recomienda mudarse ni sustituye a un asesor.</p>
        </div>
      </div>
    </footer>
  )
}
