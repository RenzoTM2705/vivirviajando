# MEMORY.md

## Identidad y Git
- Repositorio público `RenzoTM2705/vivirviajando`, sin licencia de código. Correo de commits: noreply de GitHub, verificado el 2026-12-26. Convención: `AGENTS.md`.

## Decisiones cerradas (2026-12-26)
- El origen es Perú y el destino, un país: ninguna ciudad de referencia, tampoco Lima. La persona escribe los dos alquileres. Se retiraron las ciudades, los distritos y sus fuentes (Zillow, Statistics Canada, Generalitat y BCRP).
- Los gastos de partida son el promedio nacional del INEI, no el de Lima.
- El dato principal es el sueldo neto; la calculadora peruana caduca al terminar cada año.
- Sin base de datos. El sueldo no sale del navegador. El enlace no lleva importes salvo que se pida; la imagen los lleva siempre (pedido de Renzo, 2026-12-27).
- La tarea mensual guarda los datos directamente en `main` si pasan las pruebas (aprobado el 2026-12-27).

## Por decidir
- Reglas de sueldo de 2027: la calculadora peruana se desactiva el 1 de enero hasta añadirlas en `src/motor/sueldo-peru.ts` (UIT, tope asegurable, prima 1,12 %).
- Añadir oxlint, no incluido en las dependencias aprobadas.

## Estado
- Publicado el 2026-12-27 en https://vivirviajando.vercel.app.
- En el dibujo de la imagen solo se carga la letra propia: la de reserva de Next es Arial y, donde no existe (Android, Linux), `document.fonts.load` falla.
