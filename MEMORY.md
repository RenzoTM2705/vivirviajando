# MEMORY.md

## Identidad y Git
- Sin remoto. Correo de commits: noreply de GitHub, verificado el 2026-12-26. Convención: `AGENTS.md`.

## Decisiones cerradas (2026-12-26)
- El destino es siempre un país y la persona escribe el alquiler de allá. Se retiraron las 7 ciudades y sus fuentes (Zillow, Statistics Canada y Generalitat).
- El dato principal es el sueldo neto; la calculadora peruana caduca al terminar cada año.
- Sin base de datos. El sueldo no sale del navegador.

## Por decidir
- INEI: confirmar sus condiciones antes de publicar (`docs/LICENCIAS.md`).
- Probar la tarea mensual en GitHub: no se sabe si el BCRP responde a sus servidores.
- Reglas de sueldo de 2027: la calculadora peruana se desactiva el 1 de enero hasta añadirlas en `src/motor/sueldo-peru.ts` (UIT, tope asegurable, prima 1,12 %).
- Si la tarea mensual puede hacer commits directos en `main`, que por norma solo recibe cierres aprobados (Fase 5).
- Añadir oxlint, no incluido en las dependencias aprobadas.

## Estado
- Fases 0 y 1 con código terminado; falta confirmar las condiciones del INEI. No publicado.
