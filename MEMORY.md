# MEMORY.md

## Identidad y Git
- Sin remoto. Correo de commits: noreply de GitHub, verificado el 2026-12-26. Convención: `AGENTS.md`.

## Decisiones cerradas (2026-12-26)
- El origen es Perú y el destino, un país: ninguna ciudad de referencia, tampoco Lima. La persona escribe los dos alquileres. Se retiraron las ciudades, los distritos y sus fuentes (Zillow, Statistics Canada, Generalitat y BCRP).
- Los gastos de partida son el promedio nacional del INEI, no el de Lima.
- El dato principal es el sueldo neto; la calculadora peruana caduca al terminar cada año.
- Sin base de datos. El sueldo no sale del navegador. El enlace no lleva importes salvo que se pida; la imagen los lleva siempre (pedido de Renzo, 2026-12-27).

## Por decidir
- INEI: confirmar sus condiciones antes de publicar (`docs/LICENCIAS.md`).
- Probar la tarea mensual en GitHub.
- Reglas de sueldo de 2027: la calculadora peruana se desactiva el 1 de enero hasta añadirlas en `src/motor/sueldo-peru.ts` (UIT, tope asegurable, prima 1,12 %).
- Si la tarea mensual puede hacer commits directos en `main`, que por norma solo recibe cierres aprobados (Fase 5).
- Añadir oxlint, no incluido en las dependencias aprobadas.

## Estado
- Fases 0 y 1 con código terminado; falta confirmar las condiciones del INEI. No publicado.
