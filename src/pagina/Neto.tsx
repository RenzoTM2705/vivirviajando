import { useState } from 'react'
import { COMISIONES_AFP, sueldoNetoPeru, type Pension } from '../motor/sueldo-peru.ts'
import { CampoImporte, Selector } from './Campos.tsx'
import { dinero, leerNumero } from './numeros.ts'

const AFP = Object.keys(COMISIONES_AFP) as (keyof typeof COMISIONES_AFP)[]

/** Ayuda opcional para pasar de bruto a neto. Se desactiva si no hay reglas confirmadas para el año. */
export function CalculadoraNeto({ hoy, alUsar }: { hoy: string; alUsar: (neto: string) => void }) {
  const [bruto, setBruto] = useState('')
  const [pension, setPension] = useState('onp')
  const [usado, setUsado] = useState(false)
  const anio = hoy.slice(0, 4)
  if (!sueldoNetoPeru(1000, { tipo: 'onp' }, hoy)) {
    return <p>Todavía no tenemos las reglas de {anio} para calcularlo. Escribe el neto que aparece en tu boleta.</p>
  }
  const n = leerNumero(bruto)
  const error = bruto.trim() && (n === null || n <= 0 || n > 1e7) ? 'Escribe solo números, por ejemplo 4,500.' : undefined
  const p: Pension = pension === 'onp' ? { tipo: 'onp' } : { tipo: 'afp', comisionSueldo: COMISIONES_AFP[pension as keyof typeof COMISIONES_AFP] ?? 0 }
  const r = n && !error ? sueldoNetoPeru(n, p, hoy) : null
  return (
    <div>
      <div className="grid gap-4">
        <CampoImporte id="bruto" rotulo="Sueldo bruto al mes" unidad="S/" valor={bruto} error={error} alCambiar={(v) => { setBruto(v); setUsado(false) }} />
        <Selector id="pension" rotulo="Pensión" valor={pension} alCambiar={(v) => { setPension(v); setUsado(false) }}>
          <option value="onp">ONP</option>
          <option value="saldo">AFP, comisión sobre el saldo</option>
          {AFP.map((a) => <option key={a} value={a}>AFP {a}, comisión sobre el sueldo</option>)}
        </Selector>
      </div>
      {r && (
        <div className="mt-4" aria-live="polite">
          <p>Un mes normal: <strong className="num">{dinero(r.netoMensual, 'PEN')}</strong>. Repartiendo las gratificaciones en el año: <strong className="num">{dinero(r.netoPromedio, 'PEN')}</strong>.</p>
          <button type="button" onClick={() => { alUsar(Math.round(r.netoPromedio).toLocaleString('en-US')); setUsado(true) }} className="boton mt-3">
            Usar {dinero(r.netoPromedio, 'PEN')} como sueldo neto
          </button>
          {usado && <p className="mt-2 font-semibold">Listo: ya está en tu sueldo.</p>}
        </div>
      )}
      <p className="mt-3 text-[15px] text-tenue">Para planilla del régimen general en {anio}, con EsSalud y 12 meses trabajados. No incluye la CTS.</p>
    </div>
  )
}
