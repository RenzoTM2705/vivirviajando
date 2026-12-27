import { actualizar } from '../src/datos/actualizar.ts'

const hoy = new Date().toISOString().slice(0, 10)
const avisos = await actualizar('datos', hoy)
for (const a of avisos) console.error(`AVISO ${a}`)
console.log(avisos.length === 0 ? 'Datos actualizados.' : `Actualizado con ${avisos.length} avisos; se conserva lo anterior.`)
process.exitCode = avisos.length === 0 ? 0 : 1
