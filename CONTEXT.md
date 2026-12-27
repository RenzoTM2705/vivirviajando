# CONTEXT.md

## Stack
Next.js 16, React 19, TypeScript 7, Tailwind CSS 4 · zod 4 · Vitest 5 · Playwright (solo Chromium instalado) · Node ejecuta los scripts `.ts` directamente. Hosting previsto: Vercel. Sin base de datos ni variables de entorno.

## Flujo de datos
`scripts/actualizar-datos.ts` → `src/datos/fuentes/*` leen y validan → `proteccion.ts` decide si el dato sustituye al anterior → `almacen.ts` valida y escribe `datos/*.json`. `verificar.ts` comprueba la coherencia del conjunto. La tarea mensual es `.github/workflows/datos.yml`; no funciona hasta que el repositorio esté en GitHub.

## Estructura
```text
datos/            JSON que consumirá la página
scripts/          comandos de consola
src/datos/        esquemas, catálogo de fuentes, protecciones y almacén
src/datos/fuentes una lectura por organismo
src/app/          rutas, estilos y letras
src/pagina/       modelo de la página (sin interfaz) y componentes
e2e/              pruebas en navegador contra la build
src/motor/        cálculo puro: sin red, archivos ni fecha del sistema
tests/muestra     copia fija de datos reales para las pruebas
```

## Decisiones técnicas
| Decisión | Motivo | Fecha |
|---|---|---|
| Las series del BCRP se piden juntas y se identifican por su nombre | La API las devuelve en otro orden y, con muchas consultas seguidas, responde HTML | 2026-12-26 |
| Todos los países se comparan en el último año en que están todos | Mezclar años daría una comparación falsa | 2026-12-26 |
| «Vivir igual» = costo del destino + lo que sobra, ajustado al nivel de precios sin alquiler | La proporción simple inflaba el sueldo de quien ahorra | 2026-12-26 |
| Las reglas del sueldo peruano van por año; sin reglas, la calculadora devuelve `null` | Evita usar una UIT vencida | 2026-12-26 |
| El cambio se consulta en el servidor una vez al día (`revalidate`), moneda a moneda y con `datos/cambio.json` de respaldo | La página sigue funcionando si la fuente falla o da un dato raro | 2026-12-26 |
| Los datos compartidos van tras `#` (`src/pagina/enlaces.ts`) y el sueldo solo si la persona lo pide; la página los borra de la barra al leerlos | El servidor nunca los recibe | 2026-12-26 |
| Imágenes de los enlaces estáticas y sin importes (`public/og`) | No caducan ni necesitan servidor | 2026-12-26 |
| El dominio sale de `VERCEL_PROJECT_PRODUCTION_URL`, que Vercel define sola | Sin configurar nada a mano | 2026-12-26 |
| `RUBROS` vive en `src/datos/rubros.ts` | El navegador no carga zod | 2026-12-26 |
| La moneda de cada país se compara con el catálogo y cada rubro con un margen amplio | Detecta cambios de unidad o de moneda | 2026-12-26 |
