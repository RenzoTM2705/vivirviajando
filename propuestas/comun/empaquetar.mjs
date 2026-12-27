// Genera comun/nucleo.js para que cada propuesta se abra con doble clic, sin servidor.
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
const aqui = (r) => fileURLToPath(new URL(r, import.meta.url))
const deVitest = createRequire(createRequire(aqui('../../package.json')).resolve('vitest/package.json'))
const { build } = createRequire(deVitest.resolve('vite/package.json'))('vite')
await build({ configFile: false, logLevel: 'warn', build: {
  outDir: aqui('.'), emptyOutDir: false, copyPublicDir: false,
  lib: { entry: aqui('nucleo.ts'), formats: ['iife'], name: 'nucleo', fileName: () => 'nucleo.js' },
} })
