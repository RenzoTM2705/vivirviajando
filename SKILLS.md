# SKILLS.md

> Procedimientos repetibles. Lee solo la sección que necesites. Ejecuta los pasos aplicables y registra los omitidos con su motivo.

## 1. Iniciar un proyecto
1. Crear la carpeta `<nombre-kebab>` y copiar la plantilla (lista en el `README.md` de la bóveda).
2. `git init -b main`; comprobar `git config user.email` = noreply de GitHub; commit inicial `chore: estructura inicial y plantilla de trabajo`; `git switch -c develop`.
3. Rellenar `PROJECT_BRIEF.md`; marcar lo desconocido como `Por definir`.
4. Fase 0: inspeccionar, proponer stack, roadmap (`docs/IMPLEMENTATION_PLAN.md` si hay más de una fase) y preguntas abiertas. Sin código de producto. Esperar aprobación.
5. Tras aprobar: scaffold con `pnpm create …` en `feat/base-proyecto`, completar `CONTEXT.md` y sustituir la tabla de comandos de `AGENTS.md` por los scripts reales.
6. Si tiene servidor de desarrollo, registrar en `.claude/launch.json` de la carpeta de proyectos una configuración con un puerto que no use otro proyecto y `--strictPort`.

## 2. Implementar una página o sección
1. Revisar brief, rutas, `docs/UX.md` y componentes reutilizables.
2. Definir propósito, CTA y jerarquía (H1, secciones por intención) antes de los estilos.
3. Estructura semántica con los tokens existentes; estados de carga/vacío/error/éxito.
4. Metadatos y enlaces internos si es indexable.
5. Verificar teclado, foco, contraste, alt y móvil/tablet/escritorio en el navegador.
6. lint, typecheck, tests, build; revisar el diff.

## 3. Implementar un formulario
1. Campos mínimos, propósito, destinatario y mensaje de éxito.
2. Validación en cliente (UX) y servidor (seguridad).
3. Labels; errores con `aria-describedby` y `aria-invalid`.
4. Loading, bloqueo de doble envío y conservación de datos ante error.
5. Anti-spam proporcional (honeypot, rate limit).
6. Probar vacío, inválido, éxito, fallo de red y teclado.

## 4. Revisar una feature o PR
1. Comparar con requisitos y alcance.
2. Errores, casos límite, accesibilidad, responsive.
3. Sin secretos, correo personal ni dependencias no aprobadas.
4. Ejecutar checks y reportar resultados reales.
5. Hallazgos por severidad: CRÍTICO, ALTO, MEDIO, BAJO.

## 5. Implementar un endpoint o API
1. Contrato primero: método, ruta, request/response, códigos, auth y permisos.
2. Validación con esquema en servidor y lista explícita de campos aceptados (sin `req.body` directo al ORM); el dueño sale de la sesión; autorización por recurso, también en listados.
3. Errores consistentes sin internals (recurso ajeno = 404); logs sin secretos ni PII.
4. Límite de payload y rate limiting en rutas sensibles o costosas.
5. Tests: feliz, inválido, sin auth, sin permisos, límites, **usuario A sobre recurso de B** y campos prohibidos en el body (`role`, `ownerId`, `price`); servicios externos mockeados.
6. Actualizar `CONTEXT.md` y `.env.example` si cambian contrato o variables.

## 6. Cambiar el esquema / migración
1. Revisar esquema y datos; backup confirmado antes de cualquier cambio destructivo (con aprobación).
2. Migración pequeña, versionada y reversible; constraints e índices explícitos.
3. Probar en copia/staging; aplicar y revertir si es viable. Tras el primer despliegue con datos reales, las migraciones solo añaden, salvo aprobación expresa.
4. Actualizar RLS, tipos generados y seeds; documentar en `CONTEXT.md`.

## 7. Cerrar una fase
1. Pasar los checklists aplicables y la verificación de `AGENTS.md`.
2. Commit final en la rama y revisión independiente: quien hizo el cambio no lo revisa. En Claude Code, lanzar un subagente nuevo, que no edite, con los requisitos, el diff y §9; en otro entorno, una sesión nueva con §9. Si toca login, datos de usuario, pagos o API, añadir `/code-review medium`.
3. Registrar el resultado en `QA_REPORT.md` y corregir los hallazgos CRÍTICO y ALTO antes del merge; los demás se corrigen o pasan a pendientes.
4. `git switch develop && git merge --no-ff <rama>`; build en verde.
5. Actualizar el estado de la fase en `docs/IMPLEMENTATION_PLAN.md` y `MEMORY.md` (solo si hay decisiones nuevas).
6. Entregar el informe de 8 puntos y esperar aprobación. Push solo si está autorizado.

## 8. Traspaso entre sesiones o modelos
1. Detener la implementación e inspeccionar el estado real (`git status`, diff, tests).
2. `CURRENT_TASK.md`: objetivo, fase, hecho, pendiente, archivos y próxima acción.
3. `HANDOFF.md`: cambios, decisiones, problemas, pruebas reales (y las no ejecutadas), restricciones.
4. Corregir contradicciones entre docs y repo antes de transferir.
5. Al retomar: leer `HANDOFF.md`, comprobar el repo y seguir desde la próxima acción.

## 9. Auditoría QA
1. Leer requisitos, criterios de aceptación y el `QA_REPORT.md` anterior.
2. Revisar el diff y los archivos afectados, no solo la descripción.
3. Ejecutar checks y registrar resultados reales o el motivo de no ejecutarlos.
4. Si el cambio toca auth, datos de usuario, API o subida de archivos: pasar `SECURITY_CHECKLIST.md` y las pruebas de §12 que apliquen.
5. Clasificar: CRÍTICO (seguridad grave, pérdida de datos), ALTO (función principal rota), MEDIO (comportamiento parcial), BAJO (presentación/mantenibilidad).
6. Estado: APROBADO, APROBADO CON OBSERVACIONES o RECHAZADO; registrar en `QA_REPORT.md`. QA no toca código.

## 10. Publicar (GitHub + hosting)
Requiere autorización explícita en cada paso.
1. Revisar que no haya secretos ni correo personal en el historial: `git log --all --format='%ae %ce' | sort -u` debe mostrar solo el noreply. Si aparece otro correo en commits **no publicados**, reescribir con aprobación antes del primer push.
2. Crear el repo (`gh repo create <usuario>/<repo> --public|--private --source . --remote origin`); push de `main` y `develop`.
3. README con descripción, captura, stack, comandos, licencias/atribuciones y enlace de producción.
4. Desplegar (p. ej. Vercel) con variables de entorno en el panel, nunca en el repo; ignorar `.vercel/`. Si el hosting está conectado a Git, cada push a `main` publica: la autorización del push debe incluir el despliegue.
5. Verificar la URL publicada (consola, 404, cabeceras, caché) y, en teléfonos reales, los flujos principales. Registrar la URL en `MEMORY.md`.
6. Recordar al usuario que revoque los tokens temporales usados para publicar.
7. Si el proyecto es indexable, pasar `SEO_LAUNCH_CHECKLIST.md`; si es privado, usar `noindex`.

## 11. Registrar una decisión
Contexto → opciones → decisión → consecuencias. Arquitectura en `CONTEXT.md`; restricción o excepción estable en `MEMORY.md`.

## 12. Prueba de seguridad (vista del atacante)
Solo contra el propio proyecto: local o staging; producción con aprobación. Preparar dos cuentas de prueba (A y B) y una sin sesión. Registrar cada prueba con resultado en `QA_REPORT.md`.
1. **Lo que expone el navegador:** buscar en el bundle, el HTML y las respuestas de red claves, tokens, endpoints internos y datos ajenos; revisar `localStorage`, `sessionStorage` y cookies (flags `Secure`/`HttpOnly`/`SameSite`).
2. **Archivos expuestos:** pedir `/.git/HEAD`, `/.env`, `/*.map`, `/backup.zip`, `/admin`, `/api/docs`; deben dar 404 o pedir auth. Repetir en el hosting: los servidores de Vite (`dev` y `preview`) responden 200 con `index.html` a rutas inexistentes. Revisar cabeceras con `curl -I` (CSP, HSTS, `nosniff`, `frame-ancestors`).
3. **IDOR:** con A, repetir cada petición de B cambiando el ID (ver, editar, borrar, descargar, listar); repetir sin sesión. Esperado: 401/404, nunca datos.
4. **Mass assignment:** reenviar peticiones de creación/edición añadiendo `role`, `isAdmin`, `ownerId`, `price`, `status`. Esperado: ignorados o rechazados.
5. **Manipulación:** cantidades negativas, decimales o enormes; precio/total alterado; saltar pasos del flujo; doble envío simultáneo de cupones o pagos.
6. **Inyección y XSS:** en cada campo y parámetro probar `'"><img src=x onerror=alert(1)>`, `' OR 1=1--`, `{"$ne":null}`, `../../etc/passwd` y `javascript:alert(1)` en URLs; nada debe ejecutarse ni filtrar errores internos.
7. **Subida de archivos:** `.php`/`.html`/`.svg` renombrados a `.jpg`, archivo enorme, nombre con `../`; comprobar que no se ejecutan, cómo se sirven y que no son accesibles por otro usuario.
8. **Autenticación:** respuestas de login/recuperación con email existente y no existente (deben coincidir); muchos intentos seguidos (rate limit); reutilizar o caducar un token de recuperación; la sesión deja de valer tras logout.
9. **Redirecciones y CSRF:** `?next=https://otro-dominio` no debe redirigir fuera; una acción que cambia estado desde otro origen debe fallar.
10. Clasificar hallazgos (CRÍTICO…BAJO), corregir en `fix/<nombre>` y repetir la prueba que falló.
