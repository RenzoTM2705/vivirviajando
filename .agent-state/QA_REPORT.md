# QA_REPORT.md

Fase 0, revisión independiente con un subagente que no edita (2026-12-26).

| Revisión | Resultado |
|---|---|
| Primera, `3bc1929` | RECHAZADO: 2 ALTOS, 6 MEDIOS, 3 BAJOS |
| Segunda, `8f8bfe6` | APROBADO CON OBSERVACIONES: 2 MEDIOS, 2 BAJOS |

Las observaciones de la segunda se corrigieron después, con pruebas; esa última corrección no pasó por una tercera revisión.

**Abierto:** condiciones del INEI (`docs/LICENCIAS.md`) y prueba de la tarea mensual en GitHub.

Fase 1, revisión independiente con un subagente que no edita (2026-12-26): **APROBADO CON OBSERVACIONES**, 5 MEDIOS y 2 BAJOS. Recalculó aparte los ejemplos y coincidieron.

Se corrigieron todos, con pruebas, salvo el tope asegurable trimestral y la escala de la OCDE, que quedan documentados. Se simularon 14 errores en una copia temporal y las pruebas los detectan todos. Estas correcciones no pasaron por una segunda revisión.

Fase 3, revisión independiente con un subagente que no edita (2026-12-26): **APROBADO CON OBSERVACIONES**, 3 ALTOS, 5 MEDIOS y 9 BAJOS. Recalculó aparte las cifras y coincidieron. Se corrigieron todos y se repitieron las pruebas (120 unitarias, 23 en Chromium de escritorio y móvil emulado); las correcciones no pasaron por una segunda revisión.

**Sin probar:** teléfono real, Firefox, Safari, lector de pantalla y renovación diaria del cambio en el hosting.

Fase 4 y rediseño «Clara», revisión independiente con un subagente que no edita (2026-12-26): **APROBADO CON OBSERVACIONES**, 4 MEDIOS y 9 BAJOS; ningún importe se filtró sin marcar la casilla. Se corrigieron todos salvo que el logotipo, en la portada, no reinicia lo elegido. Se repitieron las pruebas (129 unitarias, 33 en Chromium); las correcciones no pasaron por una segunda revisión.

**Sin probar:** menú de compartir real y vista previa en aplicaciones de chat, además de lo pendiente de la Fase 3.

Fase 5, revisión independiente (2026-12-26): **APROBADO CON OBSERVACIONES**, 2 MEDIOS y 8 BAJOS, sin secretos ni correos personales. Corregidos en código los que lo necesitaban; las correcciones no pasaron por una segunda revisión. Quedan por decidir la licencia del código y las condiciones de Zillow e INEI.

**Sin probar:** las tareas en GitHub, el despliegue en Vercel y la renovación diaria del cambio.

Logotipo, 43 distritos y transiciones, revisión independiente (2026-12-26): **APROBADO CON OBSERVACIONES**, 1 MEDIO (secciones en blanco al imprimir) y 4 BAJOS, todos corregidos sin segunda revisión.

Origen Perú sin distritos, revisión independiente (2026-12-27): **APROBADO CON OBSERVACIONES**, 3 BAJOS, todos corregidos sin segunda revisión.
