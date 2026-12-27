/** Imprime casos con los datos reales para juzgar si los resultados son creíbles. */
import { leer } from '../src/datos/almacen.ts'
import {
  calcularCosto, cobroEnDivisa, comparar, estimarAlquiler, exacto, gastosDePartida, gastosQueMasCambian,
  METROS, sueldoNetoPeru, tasaEntre, type Importe, type Perfil,
} from '../src/motor/index.ts'

const hoy = new Date().toISOString().slice(0, 10)
const [alquileres, paises, cambio, canasta] = await Promise.all([
  leer('datos', 'alquileres.json'), leer('datos', 'paises.json'), leer('datos', 'cambio.json'), leer('datos', 'canasta-lima.json'),
])
if (!alquileres || !paises || !cambio || !canasta) throw new Error('Faltan datos: ejecuta pnpm datos:actualizar')
const { tasas } = cambio
const pais = (c: string) => paises.find((p) => p.codigo === c)!
const n = (x: number) => Math.round(x).toLocaleString('es-PE')
const rango = (i: Importe) => `${n(i.valor)} (${n(i.min)} a ${n(i.max)})`
const costoCiudad = (id: string, perfil: Perfil) => {
  const a = alquileres.find((x) => x.id === id)!
  const p = pais(a.pais)
  const alquiler = estimarAlquiler(a, p, METROS[perfil], tasas, hoy)
  return alquiler && calcularCosto(gastosDePartida(canasta, perfil), alquiler, p, pais('PER'))
}

for (const [perfil, neto, zona] of [['sola', 4564, 'lima/jesus-maria'], ['pareja', 8000, 'lima/surco']] as const) {
  const lima = costoCiudad(zona, perfil)!
  console.log(`\n${perfil.toUpperCase()}, S/ ${n(neto)} netos de promedio, ${zona}: gasta S/ ${rango(lima.total)}, alquiler ${n(lima.alquiler.valor)}, quedan ${n(neto - lima.total.valor)}`)
  // Sin alquileres del destino, se supone el doble del de Lima.
  for (const id of ['ESP', 'USA', 'CAN', 'CHL', 'MEX', 'BRA']) {
    const p = pais(id)
    const c = calcularCosto(gastosDePartida(canasta, perfil), exacto(2 * lima.alquiler.valor * tasaEntre('PEN', p.moneda, tasas)), p, pais('PER'))
    const r = comparar({ netoOrigen: neto, origen: lima, destino: c })
    const top = gastosQueMasCambian(lima, c, tasas)[0]!
    console.log(`  ${id.padEnd(12)} ${c.moneda} gasto ${n(c.total.valor)} | alquiler ${n(c.alquiler.valor)} | neto para vivir igual ${rango(r.sueldoParaVivirIgual)} | S/ ${n(r.sueldoParaVivirIgual.valor * tasaEntre(c.moneda, 'PEN', tasas))} | más cambia: ${top.concepto}`)
  }
}

console.log('\nPAÍS ESTIMADO, persona sola, sin alquiler')
for (const c of ['ESP', 'CHL', 'MEX', 'COL', 'ECU', 'BRA', 'USA']) {
  const k = calcularCosto(gastosDePartida(canasta, 'sola'), exacto(0), pais(c), pais('PER'))
  console.log(`  ${pais(c).nombre.padEnd(16)} ${k.moneda} ${n(k.total.valor)} | S/ ${n(k.total.valor * tasaEntre(k.moneda, 'PEN', tasas))}`)
}

const lima = costoCiudad('lima/jesus-maria', 'sola')!
for (const alquilerEnLaMisma of [false, true]) {
  const r = cobroEnDivisa(1500, 'USD', lima, tasas, { comision: 0.02, alquilerEnLaMisma })
  const m = r.cambioMinimo
  console.log(`\nVIVE EN LIMA Y COBRA US$ 1.500 (2 % de comisión), alquiler en ${alquilerEnLaMisma ? 'dólares' : 'soles'}: deja de alcanzar por debajo de S/ ${m.valor.toFixed(2)} por dólar (${m.min.toFixed(2)} a ${m.max.toFixed(2)})`)
  for (const e of r.escenarios) console.log(`  ${(e.variacion * 100).toFixed(0).padStart(4)} %  S/ ${e.cambio.toFixed(2)}  quedan ${rango(e.queda)}`)
}

console.log('\nBRUTO → NETO EN PERÚ (ONP | AFP saldo)')
for (const b of [1230, 2500, 4500, 8000, 12_000]) {
  const o = sueldoNetoPeru(b, { tipo: 'onp' }, hoy)
  const a = sueldoNetoPeru(b, { tipo: 'afp', comisionSueldo: 0 }, hoy)
  console.log(o && a ? `  ${n(b)} → ${n(o.netoMensual)} | ${n(a.netoMensual)} (con gratificaciones ${n(o.netoPromedio)} | ${n(a.netoPromedio)})` : '  Calculadora desactivada: faltan las reglas de este año')
}
