# CONTEXT.md

> Arquitectura y decisiones técnicas estables. Se actualiza cuando cambian el stack, los módulos, las integraciones o la arquitectura; no por cada ajuste.

## Propósito
[1–3 frases: qué se construye, para quién y qué problema resuelve. El alcance detallado está en `PROJECT_BRIEF.md`.]

## Stack
| Capa | Elección y versión |
|---|---|
| Framework | [definir] |
| Lenguaje | [definir] |
| Estilos/UI | [definir] |
| Routing | [definir o N/A] |
| Formularios/validación | [definir o N/A] |
| Backend/API | [definir o N/A] |
| Base de datos | [definir o N/A] |
| Testing | [unitarios / e2e] |
| Hosting/deploy | [definir] |
| Analítica | [N/A o pendiente de consentimiento] |

## Arquitectura
[Flujo y capas. Ej.: rutas → componentes → hooks/estado → servicios → API.]
[Si hay base de datos: entidades principales, relaciones y flujo de migraciones.]

## Estructura de carpetas
```text
src/
  [solo las carpetas que existan de verdad, con una línea de propósito cada una]
docs/
  [IMPLEMENTATION_PLAN.md, UX.md, LICENCIAS.md… solo los que existan]
```

## Variables de entorno
| Variable | Uso | Pública (cliente) | Obligatoria |
|---|---|:-:|:-:|
| [NOMBRE] | [uso] | [Sí/No] | [Sí/No] |

Solo nombres y propósito, nunca valores. Mantener `.env.example` sincronizado.

## Decisiones técnicas
| Decisión | Motivo | Fecha |
|---|---|---|
| [decisión] | [razón] | [YYYY-MM-DD] |

## Requisitos no funcionales
- Responsive móvil/tablet/escritorio · WCAG 2.2 AA · imágenes optimizadas y JS mínimo · validación en servidor · metadatos por ruta si es indexable.
- [Solo si hay backend] logs útiles sin datos sensibles, health check y alertas básicas.
