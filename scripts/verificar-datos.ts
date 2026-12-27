import { verificar } from '../src/datos/verificar.ts'

const { errores, avisos } = await verificar('datos', new Date().toISOString().slice(0, 10))
for (const a of avisos) console.warn(`AVISO ${a}`)
for (const e of errores) console.error(`ERROR ${e}`)
if (errores.length > 0) process.exitCode = 1
else console.log('Datos válidos.')
