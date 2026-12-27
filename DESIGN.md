# Diseño

**Elegido por Renzo el 2026-12-26:** «El mes». La referencia es la propia página; el prototipo está en el commit `9d58e80`.

**Idea:** un almanaque de bodega. El sueldo son 30 días y cada gasto se lleva los suyos. Los días blancos son los que quedan.

## Reglas del almanaque
- Días de un gasto = gasto ÷ sueldo neto × 30. Orden fijo: alquiler, comida, transporte, salud, ropa y casa, resto.
- Un día compartido se parte en proporción. El color del número depende del gasto que ocupa el centro.
- Si no alcanza, siguen días de borde discontinuo a partir del 31 y se dice cuántos harían falta. Se dibujan 63 como máximo.
- Compara proporciones, no importes: el importe acompaña siempre a los días en la tabla.
- El almanaque es visual; la tabla da lo mismo a lectores de pantalla.

## Color
| Uso | Valor |
|---|---|
| Fondo | `#a9dcef` |
| Hojas y tabla | `#ffffff` |
| Texto y formulario | `#14286b` |
| Titular, cabecera del mes y alquiler | `#cf1b2b` |
| Comida | `#f9bd12` |
| Transporte | `#2a63c9` |
| Salud | `#1d8a50` |
| Ropa y casa | `#f59ab0` |
| Internet, ocio y otros | `#f07a1f` |
| Educación (solo si la persona la añade) | `#6b3fa0` |

El rojo sobre celeste solo se usa en letra grande. Sobre comida, ropa y resto, el número va en azul oscuro.

## Letra
- Titulares y números: Sofia Sans Extra Condensed 700 y 900.
- Texto: Sofia Sans 400 y 700, mínimo 15 px; importes con cifras de ancho fijo.
- Alojadas en el proyecto, sin pedirlas a terceros.

## Composición
- Tres situaciones como pestañas del formulario: explorar, oferta y cobro en divisa.
- Formulario arriba, resultado en una frase, dos meses lado a lado, tabla, corrección del alquiler y fuentes. En móvil, una columna.
- Esquinas rectas, sin sombras. Controles de 48 px con foco amarillo.

## Evitar
Etiquetas sobre los titulares, numeración decorativa, tarjetas, degradados y decoración de calendario que no represente un dato.

## Pendiente
Decidir con pruebas en un teléfono real si el resultado debe verse antes que el formulario.
