/** Imprime casos con los datos reales para juzgar si los resultados son creíbles. */
import { leer } from '../src/datos/almacen.ts'
import {
  calcularCosto, cobroEnDivisa, comparar, exacto, gastosDePartida, gastosQueMasCambian,
  sueldoNetoPeru, tasaEntre, type Importe, type Perfil,
} from '../src/motor/index.ts'

const hoy = new Date().toISOString().slice(0, 10)
const [paises, cambio, canasta] = await Promise.all([
  leer('datos', 'paises.json'), leer('datos', 'cambio.json'), leer('datos', 'canasta-peru.json'),
])
if (!paises || !cambio || !canasta) throw new Error('Faltan datos: ejecuta pnpm datos:actualizar')
const { tasas } = cambio
const pais = (c: string) => paises.find((p) => p.codigo === c)!
const n = (x: number) => Math.round(x).toLocaleString('es-PE')
const rango = (i: Importe) => `${n(i.valor)} (${n(i.min)} a ${n(i.max)})`
const enPeru = (renta: number, perfil: Perfil) => calcularCosto(gastosDePartida(canasta, perfil), exacto(renta), pais('PER'), pais('PER'))

// Los alquileres son ejemplos: la página pide los de cada persona.
for (const [perfil, neto, renta] of [['sola', 4564, 1200], ['pareja', 8000, 1800]] as const) {
  const peru = enPeru(renta, perfil)
  console.log(`\n${perfil.toUpperCase()}, S/ ${n(neto)} netos de promedio: gasta S/ ${rango(peru.total)}, alquiler ${n(peru.alquiler.valor)}, quedan ${n(neto - peru.total.valor)}`)
  // Sin alquileres del destino, se supone el doble del de Perú.
  for (const id of ['ESP', 'USA', 'CAN', 'CHL', 'MEX', 'BRA']) {
    const p = pais(id)
    const c = calcularCosto(gastosDePartida(canasta, perfil), exacto(2 * peru.alquiler.valor * tasaEntre('PEN', p.moneda, tasas)), p, pais('PER'))
    const r = comparar({ netoOrigen: neto, origen: peru, destino: c })
    const top = gastosQueMasCambian(peru, c, tasas)[0]!
    console.log(`  ${id.padEnd(12)} ${c.moneda} gasto ${n(c.total.valor)} | alquiler ${n(c.alquiler.valor)} | neto para vivir igual ${rango(r.sueldoParaVivirIgual)} | S/ ${n(r.sueldoParaVivirIgual.valor * tasaEntre(c.moneda, 'PEN', tasas))} | más cambia: ${top.concepto}`)
  }
}

console.log('\nPAÍS ESTIMADO, persona sola, sin alquiler')
for (const c of ['ESP', 'CHL', 'MEX', 'COL', 'ECU', 'BRA', 'USA']) {
  const k = calcularCosto(gastosDePartida(canasta, 'sola'), exacto(0), pais(c), pais('PER'))
  console.log(`  ${pais(c).nombre.padEnd(16)} ${k.moneda} ${n(k.total.valor)} | S/ ${n(k.total.valor * tasaEntre(k.moneda, 'PEN', tasas))}`)
}

const peru = enPeru(1200, 'sola')
for (const alquilerEnLaMisma of [false, true]) {
  const r = cobroEnDivisa(1500, 'USD', peru, tasas, { comision: 0.02, alquilerEnLaMisma })
  const m = r.cambioMinimo
  console.log(`\nVIVE EN PERÚ Y COBRA US$ 1.500 (2 % de comisión), alquiler en ${alquilerEnLaMisma ? 'dólares' : 'soles'}: deja de alcanzar por debajo de S/ ${m.valor.toFixed(2)} por dólar (${m.min.toFixed(2)} a ${m.max.toFixed(2)})`)
  for (const e of r.escenarios) console.log(`  ${(e.variacion * 100).toFixed(0).padStart(4)} %  S/ ${e.cambio.toFixed(2)}  quedan ${rango(e.queda)}`)
}

console.log('\nBRUTO → NETO EN PERÚ (ONP | AFP saldo)')
for (const b of [1230, 2500, 4500, 8000, 12_000]) {
  const o = sueldoNetoPeru(b, { tipo: 'onp' }, hoy)
  const a = sueldoNetoPeru(b, { tipo: 'afp', comisionSueldo: 0 }, hoy)
  console.log(o && a ? `  ${n(b)} → ${n(o.netoMensual)} | ${n(a.netoMensual)} (con gratificaciones ${n(o.netoPromedio)} | ${n(a.netoPromedio)})` : '  Calculadora desactivada: faltan las reglas de este año')
}
