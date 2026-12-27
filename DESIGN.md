# Diseño

**Elegido el 2026-12-26:** «Clara», por ser la más simple. Antes se construyó «El mes» (commit `c10e58e`) y se empezó «Micro», que no llegó a terminarse. La referencia es la propia página.

**Idea:** una herramienta que se entiende a la primera. Lo que escribes a la izquierda, la respuesta a la derecha; todo lo demás se aparta.

## Color
| Uso | Valor |
|---|---|
| Fondo | `#ffffff` |
| Texto | `#17211d` |
| Texto secundario | `#56625c` |
| Acento: marca, selección, foco, botón y barra del destino | `#0b6b4d` |
| Barra del lugar de hoy | `#6d9b86` |
| Panel del resultado y fila elegida | `#e3f1ea` |
| Líneas | `#d5ddd8` |
| Errores | `#b3261e` |

Un solo acento. El veredicto se dice con palabras, no con color.

## Letra
Onest (variable, 400 a 700), alojada en el proyecto. Texto de 16 px, notas de 15 px como mínimo, secciones de 22 px y titular de 28 a 42 px.

## Composición
- Tres situaciones como pestañas: explorar, oferta y cobro en divisa.
- Formulario a la izquierda (320 px) y resultado a la derecha. En móvil, una columna: datos, resultado, gastos, ajustes, ciudades y notas.
- El único panel con fondo es el del resultado. El resto se separa con espacio y líneas finas.
- El resultado son números: un titular con la cifra y una tabla «Sueldo, Gastos, Te queda» con un lugar por columna. Las frases solo aparecen si cambian cómo se lee la cifra.
- Los ajustes menos usados van plegados; si contienen un error, se abren solos.
- Barras de gasto en la misma escala, siempre con su importe escrito.
- Controles de 48 px, radio de 10 px y foco verde. Sin sombras.
- Logotipo propio, vectorizado, con el nombre dibujado con las formas del original: `public/logo.svg` (horizontal), `logo-animado.svg` (cabecera, el avión llega una vez), `logo-vertical.svg` (pie) e `icon.svg`. Es la única ilustración.
- Movimiento: entrada de los bloques al abrir una página, del resultado al cambiar de lugar, situación o moneda, de las secciones inferiores al desplazarse, y de barras, pestañas y plegables. Dura menos de 1 s, no mueve nada mientras se escribe salvo las barras, y se apaga con movimiento reducido.

## Evitar
Etiquetas sobre los titulares, numeración decorativa, tarjetas, degradados, ilustraciones y más de un color de acento.

## Pendiente
Decidir con pruebas en un teléfono real si el resultado debe verse antes que el formulario.
