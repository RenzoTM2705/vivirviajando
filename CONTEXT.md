# CONTEXT.md

## Stack
Next.js 16, React 19, TypeScript 7, Tailwind CSS 4 (instalados, sin usar hasta la página) · zod 4 · Vitest 5 · Playwright (sin usar aún) · Node ejecuta los scripts `.ts` directamente. Hosting previsto: Vercel. Sin base de datos ni variables de entorno.

## Flujo de datos
`scripts/actualizar-datos.ts` → `src/datos/fuentes/*` leen y validan → `proteccion.ts` decide si el dato sustituye al anterior → `almacen.ts` valida y escribe `datos/*.json`. `verificar.ts` comprueba la coherencia del conjunto. La tarea mensual es `.github/workflows/datos.yml`; no funciona hasta que el repositorio esté en GitHub.

## Estructura
```text
datos/            JSON que consumirá la página
scripts/          comandos de consola
src/datos/        esquemas, catálogo de fuentes, protecciones y almacén
src/datos/fuentes una lectura por organismo
tests/muestra     copia fija de datos reales para las pruebas
```

## Decisiones técnicas
| Decisión | Motivo | Fecha |
|---|---|---|
| Una serie del BCRP por consulta, con el nombre comprobado | Con varias series, la API las devuelve en otro orden | 2026-12-26 |
| Todos los países se comparan en el último año disponible de Perú | Mezclar años daría una comparación falsa | 2026-12-26 |
| `verificar` rechaza niveles de precios imposibles | Detecta monedas mal asignadas o redenominadas | 2026-12-26 |
