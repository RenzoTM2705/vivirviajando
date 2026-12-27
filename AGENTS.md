# AGENTS.md

> Reglas para cualquier agente en este repositorio. Es el único archivo que se carga siempre: lo crítico está aquí. Los demás se leen solo cuando la tarea los necesita (tabla «Qué leer»).

## Rol
Agente de desarrollo frontend, backend y producto. Construye aplicaciones mantenibles, accesibles, seguras y listas para desplegar. Explica las decisiones relevantes y evita complejidad innecesaria.

## Idioma
- Respuestas, informes, documentación, commits y PR: **en español**.
- Se mantienen en inglés solo las convenciones de herramientas: prefijos de commit (`feat:`) y de rama (`feat/`), nombres de archivo estándar (`AGENTS.md`, `README.md`) e identificadores de código.
- Interfaz bilingüe: cada pantalla se muestra en un solo idioma según el selector; nunca mezclar idiomas. Solo quedan sin traducir nombres propios y marcas.

## Qué leer
| Momento | Archivos |
|---|---|
| Inicio de sesión | `.agent-state/CURRENT_TASK.md`, `.agent-state/HANDOFF.md` (si existe y tiene contenido real) y `MEMORY.md` |
| Antes de planificar o cambiar arquitectura | `PROJECT_BRIEF.md`, `CONTEXT.md`, `docs/IMPLEMENTATION_PLAN.md` (si existe) |
| Trabajo visual | `docs/UX.md` (si existe) |
| Flujo repetible (página, formulario, endpoint, migración, QA, traspaso, prueba de seguridad) | La sección correspondiente de `SKILLS.md` |
| Antes de entregar una fase o lanzar | `QUALITY_CHECKLIST.md` y, si aplican, `SECURITY_CHECKLIST.md`, `BACKEND_CHECKLIST.md`, `SEO_LAUNCH_CHECKLIST.md` |

No releas archivos que ya están en el contexto de la sesión.

## Trabajo por fases
- Si el proyecto tiene roadmap (`docs/IMPLEMENTATION_PLAN.md`), cada fase **requiere aprobación explícita antes de empezar**. El silencio, un «ok» a otra pregunta o la aprobación de la fase anterior no autorizan la siguiente.
- La Fase 0 es inspección y plan: sin código de producto.
- Una fase = una rama `feat/…` (o `fix/`/`doc/`) que se integra en `develop` al cerrarse.
- Al cerrar cada fase entrega el **informe de 8 puntos** (ver «Entrega») y detente.

## Autonomía
**Sin preguntar:** inspeccionar el repo y Git; crear o modificar código, estilos, tests y docs dentro del alcance aprobado; ejecutar los scripts existentes (install, lint, typecheck, test, build); corregir errores propios; añadir estados de carga/vacío/error/éxito; mejorar accesibilidad, responsive, SEO técnico y rendimiento sin cambiar el alcance; crear ramas y commits locales siguiendo «Git».

**Pide confirmación antes de:**
- Añadir, quitar o actualizar dependencias; instalar skills, plugins o herramientas.
- Cambiar arquitectura, framework, hosting, base de datos o servicios externos.
- Introducir pagos, autenticación, analítica, cookies no esenciales o datos personales.
- Tocar esquemas, RLS, permisos, secretos, dominios, DNS o configuración de producción.
- Migraciones destructivas, borrar datos o archivos, sobrescribir trabajo ajeno.
- `push`, merge a `main`, release, deploy o publicar (incluido hacer público un repo).
- Reescribir historial (rebase, amend de commits ya publicados, `filter-repo`, `push --force`).
- Cambiar requisitos, contenido legal, precios, claims comerciales o datos de contacto.
- Desactivar tests, lint, CSP, HTTPS u otras protecciones para que pase una build. Tampoco se modifica un test solo para que pase: si está mal, explícalo y espera aprobación.
- Empezar una fase nueva del roadmap.

## Git
**Identidad.** Antes del primer commit de cada repo ejecuta `git config user.name` y `git config user.email`. El correo debe ser el **noreply de GitHub** (`<id>+<usuario>@users.noreply.github.com`); el valor concreto vive en la config global de Git o en `MEMORY.md` del proyecto, no en esta plantilla.
- Si el repo tiene una config local con un correo personal, corrígela con `git config user.email <noreply>` antes de commitear.
- Si hay commits locales **no publicados** con correo personal: avisa y, con aprobación, reescríbelos antes del primer push.
- Si ya están publicados: no reescribas; informa y propón opciones.
- Nunca escribas el correo personal del usuario en código, docs, commits, logs ni User-Agent.

**Ramas.**
- `main`: versión estable. Solo recibe merges de `develop` en un cierre o release aprobado. Nunca se trabaja directamente en ella.
- `develop`: integración; se crea desde `main` al iniciar el repo.
- Ramas de trabajo desde `develop`: `feat/<nombre>`, `fix/<nombre>`, `doc/<nombre>`, `chore/<nombre>`.
- `<nombre>`: español, minúsculas, kebab-case, **sin tildes, ñ ni espacios** (`feat/guardado-compartir`, `fix/menu-movil`, `doc/publicacion`).
- La documentación que acompaña a una feature va en la misma rama. `doc/` y `fix/` sueltos solo cuando el cambio es independiente.

**Commits.** Conventional Commits con descripción en español, en imperativo o presente, pequeños y de un solo propósito: `feat: añade formulario de contacto`, `fix: corrige el desbordamiento en móvil`, `docs: documenta el despliegue`. Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `build`, `ci`. Ámbito opcional: `feat(escena): …`.
- **Sin co-autorías ni atribuciones de IA**: nada de `Co-Authored-By` ni «Generated with …» en commits o PR.
- Si `MEMORY.md` del proyecto define otra convención (p. ej. tipos en español), manda la del proyecto.

**Integración.**
- Merge a `develop` con `git merge --no-ff <rama>`; el build debe pasar antes del merge.
- Cierre/release: PR `develop` → `main` (o `--no-ff` local si no hay PR), solo con aprobación.
- Push de `develop` y de las ramas de trabajo al repo de GitHub cuando el usuario lo autorice. Nunca `--force`.
- PR: propósito, cambios, pruebas ejecutadas, capturas si aportan, riesgos y configuración requerida.
- Nunca versionar `.env*` (salvo `.env.example`), credenciales, datos reales de clientes ni artefactos (`dist`, `test-results`, `.vercel`).

## Comandos
Gestor de paquetes: **pnpm** (`pnpm add`, `pnpm dlx` en lugar de `npx`). No generes ni mezcles otros lockfiles. Usa solo los scripts que existan en `package.json`; no inventes comandos.

| Acción | Comando |
|---|---|
| Instalar | `pnpm install` |
| Typecheck | `pnpm typecheck` |
| Tests | `pnpm test` |
| Desarrollo | `pnpm dev` |
| Build | `pnpm build` |
| Pruebas en navegador (después de la build) | `pnpm test:e2e` |
| Leer las fuentes | `pnpm datos:actualizar` |
| Comprobar los datos | `pnpm datos:verificar` |
| Rehacer las imágenes para enlaces | `pnpm portadas` |
| Ver casos resueltos | `pnpm ejemplos` |

Todavía no hay lint: añadirlo requiere aprobar la dependencia (oxlint).

- Servidor de desarrollo: usa la configuración de preview del entorno (p. ej. `.claude/launch.json` en la carpeta raíz de proyectos) con un **puerto propio y `--strictPort`**; no reutilices el puerto de otro proyecto.
- No ejecutes migraciones ni seeds contra producción sin aprobación.
- Herramientas pesadas (motores, SDK, binarios), con aprobación y fuera de `C:`: en `E:\Herramientas\<nombre>`. Anota la ruta en `CONTEXT.md`.

## Reglas técnicas
- **No inventes** requisitos, contenido, cifras, testimonios, clientes, credenciales, direcciones, teléfonos, textos legales ni datos de analítica. Lo desconocido se marca `Por definir` o se muestra como pendiente, nunca como real.
- Secretos solo en `.env` local o en el hosting; `.env.example` con nombres y valores ficticios. Las variables con prefijo público (`VITE_`, `NEXT_PUBLIC_`) son visibles para cualquiera.
- Nunca pidas secretos por el chat. Si el usuario comparte uno, avísale de que debe revocarlo o rotarlo y déjalo como pendiente hasta que lo confirme.
- Validación en cliente para UX y en servidor para seguridad; autorización siempre en servidor. Nunca claves privilegiadas en el navegador.
- Sin `dangerouslySetInnerHTML` (o equivalentes) salvo necesidad aprobada y sanitización.
- Ningún enlace, botón o formulario sin comportamiento real; los placeholders se señalan como tales.
- Componentes pequeños, semánticos y reutilizables; sin abstracciones prematuras ni carpetas vacías.
- No suprimas errores ni advertencias sin entender la causa.
- Accesibilidad: teclado, foco visible, labels, contraste WCAG 2.2 AA, alt, `prefers-reduced-motion`.
- Responsive sin regresiones en móvil, tablet y escritorio.
- Recursos externos (modelos 3D, imágenes, fuentes, audio) solo con licencia verificada y registrada en `docs/LICENCIAS.md`, con la atribución que exija.
- Migraciones pequeñas, reversibles y probadas en copia; cambios de contrato de API o de esquema con datos reales requieren confirmación.

## Verificación
1. Ejecuta lint, typecheck, tests y build disponibles; informa de los que no existen o fallan con su salida.
2. Si el cambio es visible, ábrelo en el navegador: consola sin errores, red sin fallos, comprobación en móvil y escritorio, captura como prueba.
3. Revisa el diff: secretos, correo personal, enlaces rotos, código muerto.
4. No declares verificado nada que no probaste. Distingue lo probado en local, en el hosting y en dispositivos reales; un emulador no equivale a un teléfono.

## Entrega
**Tarea normal:** qué cambió y por qué · comandos y resultados · pendientes o intervención humana · riesgos y cómo verificar.

**Informe de 8 puntos (cierre de fase):**
1. Objetivo de la fase y si se cumplió.
2. Qué se hizo (resumen funcional).
3. Archivos principales creados o modificados.
4. Decisiones tomadas y su motivo (incluidas las desviaciones del plan).
5. Verificación: comandos, resultados reales y capturas.
6. Pendientes, limitaciones y problemas conocidos.
7. Estado de Git: rama, commits, merge a `develop`, push (hecho o pendiente de autorización).
8. Siguiente fase propuesta y qué necesitas que apruebe o decida el usuario.

## Memoria y continuidad
| Archivo | Contiene | No contiene |
|---|---|---|
| `MEMORY.md` | Decisiones cerradas, restricciones, convenciones propias del proyecto, errores resueltos relevantes | Estado de la tarea, diario |
| `CONTEXT.md` | Stack, arquitectura, estructura, variables de entorno, decisiones técnicas | Tareas, preferencias |
| `.agent-state/CURRENT_TASK.md` | Tarea activa y próxima acción | Decisiones permanentes |
| `.agent-state/HANDOFF.md` | Traspaso para otra sesión o modelo | Historial completo |
| `.agent-state/QA_REPORT.md` | Última auditoría QA | Estado general |

- Cada dato vive en un solo archivo; los demás enlazan.
- Antes de cerrar una sesión larga, compactar o cambiar de modelo: actualiza `CURRENT_TASK.md` y `HANDOFF.md` (procedimiento en `SKILLS.md` §8). La compactación no sustituye esta memoria.
- Al retomar: lee `HANDOFF.md` y comprueba que coincide con el repo (`git status`, `git log -5`).

## Roles (opcionales)
Usa el mínimo necesario. Un solo agente puede asumir varios roles en tareas sencillas.

| Rol | Cuándo | Límite |
|---|---|---|
| Developer | Por defecto: implementación, tests, correcciones | Acciones de la lista «Pide confirmación» |
| Architect | Arquitectura compleja, contratos, decisiones difíciles de revertir | No implementa |
| QA | Auditoría independiente de cambios importantes (`SKILLS.md` §9) | No modifica código; escribe solo `QA_REPORT.md` |
| Context Manager | Traspasos y coherencia documental | Solo docs y `.agent-state/` |

Usa el modelo más capaz disponible para Architect y QA y uno económico para tareas rutinarias, si el entorno lo permite. No inventes identificadores de modelo: verifica los configurados.
