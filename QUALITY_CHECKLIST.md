# QUALITY_CHECKLIST.md

> Checklist base. Marca N/A con motivo. No declares algo verificado si no lo probaste.

## Funcionalidad
- [ ] Todas las rutas esperadas cargan.
- [ ] Enlaces internos/externos funcionan y no llevan a placeholders.
- [ ] Botones tienen acción clara; no hay controles decorativos engañosos.
- [ ] Formularios validan, muestran errores por campo y error global.
- [ ] Formularios muestran loading, evitan doble envío y confirman éxito.
- [ ] Estados loading, vacío, error y éxito cubiertos donde corresponda.
- [ ] Página 404 personalizada y navegación de retorno.
- [ ] Página de gracias si el flujo de conversión la requiere.
- [ ] No queda contenido de prueba, lorem ipsum ni datos ficticios visibles.

## Diseño y responsive
- [ ] Diseño coherente con brief, jerarquía visual y CTA principal claro.
- [ ] Sin patrones genéricos de IA (gradientes decorativos, badges falsos, glassmorphism sin propósito, lorem ipsum) salvo intención explícita.
- [ ] Breakpoints probados en móvil, tablet y escritorio.
- [ ] No hay overflow horizontal ni contenido cortado.
- [ ] Imágenes optimizadas, proporciones correctas y lazy loading donde convenga.
- [ ] Favicon personalizado y recursos de marca correctos.

## Accesibilidad
- [ ] Navegación completa con teclado y foco visible.
- [ ] HTML semántico, landmarks y orden de encabezados lógico.
- [ ] Inputs con labels; errores accesibles.
- [ ] Contraste suficiente (objetivo WCAG 2.2 AA).
- [ ] Imágenes informativas con alt útil; decorativas con alt vacío.
- [ ] No depender solo del color; respetar reduced motion.
- [ ] Iconos interactivos tienen nombre accesible.

## Compartir
- [ ] Título y meta description por página; imagen Open Graph válida.

## Seguridad, backend y SEO
- [ ] Sin secretos en repo, bundle ni logs; sin correo personal en commits (`git log --format='%ae' | sort -u`).
- [ ] `SECURITY_CHECKLIST.md`, `BACKEND_CHECKLIST.md` y `SEO_LAUNCH_CHECKLIST.md` pasados si aplican, o N/A con motivo.
- [ ] Si hay auth, datos de usuario, API o subida de archivos: pruebas de `SKILLS.md` §12 ejecutadas y registradas en `QA_REPORT.md`.

## Operación y lanzamiento
- [ ] Analítica y eventos de conversión aprobados y probados; consentimiento configurado cuando aplique.
- [ ] Teléfono, correo, WhatsApp y redes enlazan a destinos reales y funcionan en móvil.
- [ ] Pruebas en navegadores objetivo y en al menos un teléfono real; lo probado solo en emulador queda como pendiente.
- [ ] Los tests e2e se ejecutan contra la build actual, no contra un servidor que quedó abierto (en Playwright, `reuseExistingServer: false`).
- [ ] Consola sin errores relevantes; requests sin fallos inesperados.
- [ ] Caché configurada para assets apropiados.
- [ ] Backups, monitoreo y alertas definidos si hay backend/datos críticos.
- [ ] CI básica (lint, tests, build en cada push) configurada si el repo lo soporta.
- [ ] Certificado TLS y renovación automática confirmados por plataforma.

## Cierre
- [ ] Hallazgos CRÍTICOS y ALTOS de QA corregidos o aceptados explícitamente.
- [ ] Texto visible en un solo idioma por vista (si la interfaz es bilingüe).
- [ ] Recursos de terceros registrados en `docs/LICENCIAS.md` con su atribución; autor y origen comprobados en la fuente (los bancos de imágenes pueden contener material generado con IA mal etiquetado).
- [ ] `.agent-state/` actualizado si la tarea queda a medias o cambia de sesión.
