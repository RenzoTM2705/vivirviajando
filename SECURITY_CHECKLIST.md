# SECURITY_CHECKLIST.md

> Revisa la app como lo haría un atacante: todo lo que llega al navegador (HTML, JS, red, cookies, almacenamiento) es visible y modificable. Marca N/A con motivo lo que no aplique. Procedimiento de prueba en `SKILLS.md` §12.

## Secretos y lo que expone el cliente
- [ ] `.env*` local está ignorado; `.env.example` contiene solo nombres y placeholders.
- [ ] Sin API keys privadas, tokens, contraseñas ni service-role keys en el bundle, el HTML o `localStorage`. Las variables públicas (`VITE_`, `NEXT_PUBLIC_`) las ve cualquiera.
- [ ] Si un secreto fue committeado, se revocó/rotó; borrarlo del último commit no basta.
- [ ] Tokens y contraseñas compartidos en el chat o usados solo para publicar: revocados o rotados.
- [ ] Commits con el correo noreply de GitHub; ningún correo o dato personal del autor en el repo.
- [ ] Producción no sirve source maps públicos, `.git/`, `.env`, backups (`.bak`, `.zip`, `.sql`), listados de directorio ni rutas de debug/admin sin proteger.
- [ ] Comentarios HTML/JS, mensajes de consola y respuestas de API no revelan rutas internas, versiones, endpoints ocultos ni datos de otros usuarios.

## Autenticación y sesión
- [ ] Contraseñas con Argon2id/bcrypt mediante librería confiable; nunca cifrado reversible ni texto plano.
- [ ] Login, registro y recuperación responden igual (mensaje y tiempo) exista o no la cuenta: sin enumeración de usuarios.
- [ ] Rate limit / bloqueo progresivo en login, registro, recuperación, OTP y verificación de email.
- [ ] Tokens de recuperación y verificación: aleatorios, de un solo uso, con caducidad corta e invalidados al cambiar la contraseña. El enlace usa un dominio fijo, nunca la cabecera `Host` de la petición.
- [ ] Cookies de sesión con `Secure`, `HttpOnly` y `SameSite`; sesión regenerada al iniciar sesión e invalidada en servidor al cerrarla.
- [ ] JWT (si se usan): firma verificada con algoritmo fijo (rechazar `none`), caducidad corta, sin datos sensibles en el payload y sin roles confiados sin verificar.
- [ ] Tokens de sesión fuera de `localStorage` cuando sea posible (expuestos ante XSS).

## Autorización: IDOR / BOLA y control de acceso
- [ ] Autorización en servidor en **cada** endpoint y acción, por recurso (propiedad/tenant); ocultar un botón no protege nada.
- [ ] Conocer o adivinar un ID no da acceso: lectura, edición, borrado, descarga y exportación comprueban el dueño.
- [ ] Listados, búsquedas, filtros, paginación, acciones en lote y webhooks también filtran por dueño.
- [ ] Un recurso ajeno responde igual que uno inexistente (404), sin confirmar que existe.
- [ ] IDs públicos no secuenciales (UUID/aleatorios) como defensa adicional, nunca como sustituto de la autorización.
- [ ] Rutas y acciones de admin protegidas en servidor; un usuario normal no las alcanza llamando a la API directamente.
- [ ] RLS habilitada y políticas probadas en tablas accesibles desde cliente (p. ej. Supabase con la anon key).
- [ ] Prueba con dos usuarios (A intenta leer/modificar lo de B) y sin sesión, documentada.

## Mass assignment (CWE-915) y manipulación de datos
- [ ] El servidor acepta solo los campos editables de una lista explícita; nunca pasar `req.body` o un spread directo al ORM.
- [ ] Ignorar siempre del cliente: `role`, `isAdmin`, `ownerId`/`userId`, `price`, `total`, `status`, `isPaid`, `verified`, `credits`, timestamps.
- [ ] El dueño de un registro sale de la sesión del servidor, no del body ni de un campo oculto.
- [ ] Se devuelven solo los campos necesarios (sin hashes, tokens, emails ajenos ni campos internos).
- [ ] Validación con esquema: tipo, formato, rango y longitud; números negativos, decimales, enormes, arrays donde se espera un valor y campos de más se rechazan.

## Inyección
- [ ] SQL/NoSQL con consultas parametrizadas u ORM; nunca concatenar input. En NoSQL, rechazar objetos/operadores (`$ne`, `$gt`) donde se espera un string.
- [ ] Sin ejecutar comandos del sistema con input del usuario (`exec`, `eval`, `child_process`, plantillas de servidor).
- [ ] Rutas de archivo construidas desde input se normalizan y se limitan a un directorio permitido (path traversal `../`).

## XSS y contenido
- [ ] Sin `dangerouslySetInnerHTML`, `innerHTML`, `v-html` o equivalentes con contenido del usuario salvo sanitización aprobada (DOMPurify).
- [ ] URLs del usuario en `href`/`src` validadas (rechazar `javascript:` y `data:`).
- [ ] CSP definida y ajustada a los recursos reales; evitar `unsafe-inline` y `unsafe-eval`.
- [ ] Datos insertados en `<script>`, JSON embebido o atributos, correctamente escapados.

## Subida de archivos (y RCE)
- [ ] Tipo validado por contenido (magic bytes) contra una lista permitida; no fiarse de la extensión ni del MIME del cliente. Tamaño y número máximos.
- [ ] Nombre de archivo generado en servidor (aleatorio); nunca usar el nombre original en la ruta.
- [ ] Almacenamiento fuera de la carpeta pública/ejecutable o en un bucket; el servidor nunca ejecuta ni interpreta lo subido (`.php`, `.jsp`, `.html`, `.svg`).
- [ ] Servido con `Content-Type` correcto, `X-Content-Type-Options: nosniff` y `Content-Disposition: attachment` cuando no sea una imagen mostrada; preferible desde otro dominio o bucket.
- [ ] SVG y HTML rechazados o sanitizados (XSS); imágenes re-codificadas para eliminar payloads y metadatos (EXIF/GPS).
- [ ] Archivos comprimidos: límite de tamaño descomprimido y de entradas (zip bomb); sin rutas `../` al extraer.
- [ ] Archivos privados con URLs firmadas y caducidad, y autorización por dueño.

## Peticiones entre sitios y redirecciones
- [ ] CSRF: acciones que cambian estado con `SameSite` + token CSRF o verificación de `Origin`; nunca con GET.
- [ ] CORS restringido a orígenes concretos; nunca reflejar el `Origin` arbitrario con `credentials: true`.
- [ ] Redirecciones (`?next=`, `?redirect=`) solo a rutas internas o a una lista permitida (open redirect).
- [ ] Clickjacking: `frame-ancestors` en la CSP (o `X-Frame-Options`) salvo que se deba embeber.
- [ ] SSRF: si el servidor descarga URLs del usuario (previews, webhooks, importación), lista permitida y bloqueo de IPs internas/metadata (`127.0.0.1`, `169.254.169.254`, rangos privados).

## Lógica de negocio y abuso
- [ ] **Checkout:** precio y totales calculados en servidor desde el catálogo; cantidades enteras > 0 con límite superior.
- [ ] **Pagos:** orden pagada solo con el webhook verificado (firma) del proveedor, con idempotencia; nunca por el estado enviado por el navegador ni por la URL de éxito.
- [ ] **Cupones y créditos:** límite de usos, expiración y ámbito por usuario, validados en servidor; operaciones atómicas para evitar condiciones de carrera (doble canje con peticiones simultáneas).
- [ ] Flujos de varios pasos no se pueden saltar llamando directamente al último paso.
- [ ] Rate limiting en endpoints sensibles y costosos (envío de emails, SMS, LLM, exportaciones, búsquedas); protección anti-bot proporcional y accesible.
- [ ] **Si la app usa LLM:** separar instrucciones del sistema de los datos del usuario; tratar la salida como datos; no ejecutar herramientas ni acciones con ella sin validación (inyección de prompt); límite de coste por usuario.

## Transporte, errores y dependencias
- [ ] HTTPS forzado con HSTS; cabeceras: CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`.
- [ ] Errores sin stack traces, consultas SQL, secretos ni datos internos; páginas 404/500 propias.
- [ ] Logs sin credenciales, tokens ni datos personales innecesarios.
- [ ] Datos sensibles cifrados en tránsito y, cuando corresponda, en reposo.
- [ ] Dependencias y lockfile auditados (`pnpm audit`); revisar alertas antes de actualizar.
- [ ] Backups protegidos y restauración evaluada si se almacenan datos críticos.

## Reglas
- No prometas seguridad absoluta ni cumplimiento legal automático.
- No implementes controles que requieren backend solo en frontend.
- Las pruebas de ataque se hacen solo contra el propio proyecto (local, staging o producción propia con aprobación), nunca contra terceros.
- Escala a revisión humana los datos sensibles, pagos, autenticación, permisos y requisitos regulatorios.
- Escala también a revisión humana/aprobación el tratamiento de datos de menores, el envío de emails a usuarios y cualquier cambio en precios, reembolsos o políticas comerciales; no redactes esas políticas automáticamente.
