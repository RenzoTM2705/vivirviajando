# ¿Me conviene mudarme? Planificación de datos y producto

> Nombre: **VivirViajando** (antes, me-mudo). Fecha: 2026-12-26. Estado: Fase 0 aprobada.
>
> **Cambio del 2026-12-26:** se compara Perú con otro país, sin ciudades ni distritos, y la persona escribe los dos alquileres. Lo que este documento dice de Lima, de las demás ciudades y de sus fuentes (BCRP incluido) ya no se aplica.
>
> Gasto por persona al mes en Perú, 2025, en soles (INEI, cuadro I.11, total nacional): alimentos 228, restaurantes 102, salud 67, transporte 62, otros 35, educación 34, comunicaciones 27, muebles 27, ropa 26, ocio 25, alcohol y tabaco 1; vivienda 176; total 809. Personas por hogar: 3,2, deducido del mismo informe (4,1 en hogares pobres, 25,7 % de la población, y 3,0 en los demás).

## 1. Qué responde la página

> «Gano S/ 4.500 en Lima y me ofrecen 2.000 € en Madrid. ¿Viviría mejor?»

La persona parte de su sueldo en soles, elige un destino y su forma de vida, y obtiene:

1. Cuánto le quedaría al mes en cada ciudad.
2. Qué sueldo necesitaría en el destino para vivir igual.
3. Qué gasto pesa más en la diferencia.
4. Una imagen y un enlace para compartir la comparación.

**Acuerdos del 2026-12-26**
- Origen: Perú primero; después, cualquier país.
- Público: quien tiene una oferta y quien explora destinos.
- Perfiles: persona sola y pareja.
- Incluye a quien vive en Perú y cobra en dólares o euros.
- Español primero, inglés después.
- Todo gratuito, y datos que se actualizan solos: **ningún dato necesita revisión periódica a mano**.
- Proyecto de portfolio, sin anuncios ni gran escala.

**Fuera de alcance:** visados, vuelos, costos de la mudanza, asesoría tributaria, cuentas de usuario y comentarios.

## 2. Monedas

### Tres cosas que no se deben mezclar

| Concepto | Para qué se usa | Fuente |
|---|---|---|
| Tipo de cambio | Mostrar un importe en otra moneda | Frankfurter (USD, EUR y resto) |
| Nivel de precios (PPP) | Estimar cuánto cuesta lo mismo en otro país | Banco Mundial |
| Moneda de la ciudad | Moneda en la que se paga allí | Fija por ciudad |

Cada ciudad se calcula **en su moneda local**. La conversión se hace solo al final, para mostrarla.

### Selector

- **Por defecto: sol (S/)**, porque la página parte de Perú.
- Alternativas: **dólar (US$)** y **euro (€)**.
- El importe en la moneda local del destino siempre está visible.
- Cambiar la moneda no cambia ninguna conclusión, solo cómo se lee.

### Tipos de cambio comprobados

| 1 sol equivale a | Valor | Fecha del dato |
|---|---|---|
| Dólar | 0,2866 (S/ 3,49 por dólar) | 2026-12-25 |
| Euro | 0,26799 (S/ 3,73 por euro) | 2026-12-28, según la API |

- Frankfurter no pide clave, admite uso comercial y permite guardar los datos. Las fechas pueden diferir entre monedas, así que se guarda la de cada una.
- El BCRP queda como contraste oficial del dólar (serie `PD04640PD`, S/ 3,497 el 23 de diciembre). Devuelve `n.d.` en feriados, y hay que tomar el último día válido.
- La serie de venta del euro del BCRP (`PD04648PD`) pasó de 3,760 a 3,899 de un día a otro. No conviene como referencia principal.
- Se actualiza una vez al día. Si falla, se usa el último valor guardado y se muestra su fecha.
- Se incluye un control de «¿y si el dólar o el euro sube o baja un 10 %?».

## 3. Cobertura

La regla es: **una ciudad solo es «completa» si su alquiler se obtiene automáticamente de una fuente gratuita.** El resto del mundo se cubre como país estimado.

| Nivel | Qué ofrece | Cobertura comprobada |
|---|---|---|
| Ciudad completa | Alquiler automático + precios por rubro | Lima (12 distritos), Barcelona, Miami, Nueva York, Los Ángeles, Toronto, Vancouver y Montreal |
| País estimado | Precios por rubro; la persona escribe su alquiler | 153 economías con todos los datos necesarios |
| Sin datos suficientes | Se avisa y no se calcula | Argentina, Venezuela, Cuba, Haití, Puerto Rico y otros |

### Expansión

| Etapa | Alcance |
|---|---|
| 1. Base | Origen Perú, 8 ciudades completas y los países estimados de América |
| 2. América | Más áreas de Estados Unidos y Canadá |
| 3. Europa | Países estimados de Europa; ciudades solo donde haya fuente automática |
| 4. Mundo | Resto de las 153 economías, cualquier origen e inglés |

Las etapas 3 y 4 usan los mismos datos por país que la 1. El trabajo está en revisar y presentar, no en buscar fuentes nuevas.

**Cambio respecto al primer plan:** Madrid, Milán y Santiago pasan a país estimado. No encontré para ellas un alquiler que se actualice solo. El INE ofrece por API un índice de alquiler de Madrid, pero su último dato es de 2024 y es un índice, no un importe en euros.

## 4. Fuentes automáticas

| Dato | Fuente | Último dato visto | Estado |
|---|---|---|---|
| Tipo de cambio | Frankfurter | Diario | **Probado** |
| Alquiler en Lima, 12 distritos | API del BCRP: precio por m² ÷ PER ÷ 12 | 3.er trimestre de 2026 | **Probado** en los 12 |
| Alquiler en Barcelona | API de datos abiertos de la Generalitat (fianzas) | Abril a junio de 2026: € 1.140,89 | **Probado** |
| Alquiler en Estados Unidos | CSV de Zillow (ZORI), 719 filas de áreas | Noviembre de 2026 | **Probado** |
| Alquiler en Canadá | API de Statistics Canada (tabla 34-10-0133) | 2026 | **Probado**: un dormitorio, octubre de 2026 |
| Precios por rubro | Banco Mundial, ICP | 2021 | **Probado**, 171 economías |
| Ajuste de precios | Banco Mundial, `PA.NUS.PRVT.PP` | 2025 | **Probado**, 167 economías |

Las condiciones de uso están en [LICENCIAS.md](LICENCIAS.md). Quedan por confirmar los términos generales de Zillow.

**Numbeo queda descartado:** prohíbe extraer datos automáticamente y exige suscripción para uso comercial.

### Alquiler en Lima calculado con el BCRP (3.er trimestre de 2026)

| Distrito | Venta US$/m² | PER (años) | Alquiler US$/m² | 45 m² en soles |
|---|---:|---:|---:|---:|
| San Isidro | 2.688 | 15,7 | 14,29 | 2.243 |
| Barranco | 2.528 | 16,7 | 12,63 | 1.983 |
| Jesús María | 2.175 | 15,6 | 11,59 | 1.820 |
| Miraflores | 2.562 | 18,7 | 11,44 | 1.797 |
| Surco | 2.013 | 17,6 | 9,56 | 1.501 |
| San Miguel | 1.698 | 16,7 | 8,49 | 1.333 |

Es un alquiler **deducido** de precios de anuncio, no observado, y así debe indicarse. Los 12 distritos son de sector alto y medio: no representan toda Lima. Los otros 31 distritos de la provincia también se pueden elegir, con el alquiler que escriba la persona: no se encontró una fuente oficial y automática (2026-12-26).

### Precios por rubro (mundo = 100, año 2021)

| Rubro | Perú | España | Italia | EE. UU. | Chile | México |
|---|---:|---:|---:|---:|---:|---:|
| Alimentos | 89 | 115 | 124 | 117 | 125 | 100 |
| Restaurantes y hoteles | 69 | 111 | 146 | 142 | 102 | 84 |
| Transporte | 74 | 131 | 142 | 116 | 91 | 95 |
| Comunicaciones | 67 | 146 | 107 | 224 | 115 | 69 |
| Ocio y cultura | 63 | 104 | 109 | 115 | 97 | 79 |
| Salud | 42 | 123 | 126 | 208 | 69 | 83 |
| Ropa y calzado | 90 | 117 | 135 | 123 | 124 | 88 |

La vivienda de esta fuente no se usa: es un promedio nacional.

## 5. Lado peruano: del sueldo bruto al neto

| Parámetro 2026 | Valor |
|---|---|
| UIT | S/ 5.500 |
| Sueldo mínimo | S/ 1.230 desde el 1 de octubre; el paso a S/ 1.300 aún necesita otro decreto |
| Deducción anual | 7 UIT (S/ 38.500) |
| Tramos | 8 % hasta 5 UIT; 14 % hasta 20; 17 % hasta 35; 20 % hasta 45; 30 % el resto |
| ONP | 13 % |
| AFP | 10 % + prima de 1,37 % + comisión de cada AFP |
| Gratificaciones | 2 sueldos al año + bonificación del 9 % |

Cálculo con ONP, 14 sueldos y bonificación del 9 % en la base del impuesto, sin deducciones adicionales ni otros ingresos (`pnpm ejemplos`):

| Bruto mensual | Neto de un mes normal | Neto promedio con gratificaciones | Neto con AFP, comisión sobre el saldo |
|---:|---:|---:|---:|
| S/ 1.230 | S/ 1.070 | S/ 1.294 | S/ 1.090 |
| S/ 2.500 | S/ 2.175 | S/ 2.629 | S/ 2.216 |
| S/ 4.500 | S/ 3.746 | S/ 4.564 | S/ 3.820 |
| S/ 8.000 | S/ 6.223 | S/ 7.677 | S/ 6.354 |
| S/ 12.000 | S/ 8.987 | S/ 11.167 | S/ 9.183 |

El impuesto está repartido en 12 meses; la retención real varía de un mes a otro.

**Los impuestos no se pueden actualizar solos de forma segura.** No encontré una fuente automática de reglas por país. Por eso:
- El dato principal es el **sueldo neto**, tanto en el origen como en el destino. Así la herramienta sirve en cualquier país sin mantener impuestos.
- La calculadora peruana de bruto a neto es una ayuda opcional **con fecha de caducidad**: al terminar 2026 se desactiva sola y pide el neto, salvo que alguien confirme las reglas nuevas. Para 2027 faltan la UIT (sin decreto al 26 de diciembre de 2026) y el tope asegurable; la prima de AFP bajará a 1,12 %. Lo mismo ocurre si cambia una norma y se marca como vencida.
- En una oferta extranjera en bruto, se avisa de que hay que descontar impuestos y se enlaza al organismo oficial.
- Las gratificaciones se muestran aparte; la CTS no se suma al dinero mensual.

### Vivir en Perú cobrando en dólares o euros

- La persona indica su sueldo neto en US$ o €, y la página lo pasa a soles con el cambio del día.
- Muestra cuánto le queda y qué ocurre si la moneda sube o baja un 5 % o un 10 %.
- Indica, con su rango, el tipo de cambio a partir del cual deja de cubrir sus gastos.
- Pregunta si el alquiler se paga en soles o en la moneda del sueldo, porque cambia mucho ese límite.
- Avisa de que bancos y plataformas aplican otro cambio y comisiones.

## 6. Cómo se calcula

```text
gasto_destino(rubro) = gasto_Lima(rubro)
                       × PPP_destino(rubro, 2021) × ajuste_destino
                       ÷ (PPP_Perú(rubro, 2021) × ajuste_Perú)

ajuste_país     = PPP_hogares(2025) ÷ PPP_hogares(2021)
costo_total     = alquiler_ciudad + suma(gasto por rubro)
te_queda        = sueldo_neto − costo_total
sueldo_para_vivir_igual = costo_destino + lo_que_sobra_en_Lima × nivel_destino

nivel_destino = gastos sin alquiler en el destino ÷ los mismos gastos en Lima
```

«Vivir igual» significa pagar los mismos gastos y que lo que sobra compre lo mismo que hoy.

**Cambio en la Fase 1:** la fórmula prevista multiplicaba el costo del destino por la proporción entre sueldo y gastos. A quien ahorra mucho le exigía un sueldo exagerado, porque su ahorro crecía con el alquiler del destino. A una pareja con S/ 8.000 le pedía US$ 7.753 en Miami; ahora, US$ 5.904.

**Si hoy el sueldo no cubre los gastos en Lima**, esa falta no se traslada: el mínimo es el costo del destino, y la página debe avisarlo.

**Los dos sueldos usan la misma base:** el total neto del año entre doce, con gratificaciones o pagas extra. Mezclar un mes normal con un promedio anual favorece a uno de los lados.

### Supuestos del cálculo

| Supuesto | Valor | Motivo |
|---|---|---|
| De gasto por persona a persona sola | × 1,62 | Escala modificada de la OCDE, con 3,2 personas por hogar en Lima (ENAHO) y 0,6 menores de 14 (**supuesto**) |
| Pareja | 1,5 veces una persona sola | La misma escala |
| Educación | Empieza en 0 | El promedio incluye la de los hijos |
| Vivienda en Lima | 45 m² sola, 60 m² pareja | **Supuesto** editable |
| Margen del alquiler | ±10, 15 o 25 % según la confianza | **Supuesto** |
| Margen de los precios | ±10 % | **Supuesto** |

### Perfil de consumo

Preguntas: con quién vives, tamaño de vivienda, zona (céntrica o no), transporte (público o auto) y cuánto comes fuera. Se generan gastos de partida que la persona puede corregir uno por uno. Los valores iniciales salen de la ENAHO 2025 del INEI (`datos/canasta-lima.json`), que usa los mismos rubros que el Banco Mundial.

**Gasto por persona al mes en Lima y Callao, 2025 (soles):** alimentos 240, restaurantes 114, salud 82, transporte 80, educación 57, comunicaciones 38, otros 37, ocio 32, muebles 29, ropa 21, alcohol y tabaco 1; vivienda 282 aparte. Total: 1.014.

Es un promedio de todos los miembros del hogar, niños incluidos. No es el gasto de quien vive solo, que será mayor. La conversión está en «Supuestos del cálculo».

**Agua, luz y gas** van dentro de vivienda en las dos fuentes y no se pueden separar automáticamente. La persona los incluirá junto con su alquiler, o la página avisará de que faltan.

### Ejemplo con datos reales

Persona sola con S/ 4.500 brutos y ONP en Jesús María: S/ 4.564 netos de promedio, gratificaciones incluidas. Gasta S/ 2.910, con S/ 1.820 de alquiler, y le quedan S/ 1.654.

| Ciudad | Alquiler | Costo mensual | Neto para vivir igual | Rango |
|---|---:|---:|---:|---:|
| Barcelona | € 1.141 | € 1.516 | € 2.085 | 1.735 a 2.465 |
| Montreal | CAD 1.262 | CAD 2.043 | CAD 3.227 | 2.611 a 3.908 |
| Toronto | CAD 1.748 | CAD 2.529 | CAD 3.713 | 3.049 a 4.443 |
| Vancouver | CAD 1.842 | CAD 2.623 | CAD 3.807 | 3.133 a 4.546 |
| Los Ángeles | US$ 2.902 | US$ 3.497 | US$ 4.399 | 3.300 a 5.547 |
| Miami | US$ 2.632 | US$ 3.227 | US$ 4.129 | 3.098 a 5.210 |
| Nueva York | US$ 3.350 | US$ 3.945 | US$ 4.847 | 3.636 a 6.107 |

**Límites que la página debe explicar**
- Los alquileres no miden lo mismo. El de Estados Unidos es de cualquier tamaño y puede exagerar el de una persona sola; Canadá es de un dormitorio también para la pareja.
- Los gastos de partida son los de un habitante promedio de Lima. Quien gana más suele gastar más, y debe corregirlos.
- Los precios por rubro son nacionales: no distinguen Miami de Nueva York.
- El seguro médico de Estados Unidos puede superar mucho lo que refleja el rubro de salud.
- No incluye agua, luz ni gas.
- La escala de la OCDE cuenta el ahorro de compartir vivienda, pero aquí se aplica a gastos sin vivienda: los gastos de partida pueden desviarse.

## 7. Cómo mostrar la incertidumbre

- Los resultados llevan su **rango**. Desde el 2026-12-26 se muestran sin decimales y sin más redondeo.
- Cada dato muestra fuente, fecha y nivel de confianza:
  - **Alta:** oficial, de la ciudad y con menos de 12 meses.
  - **Media:** oficial pero nacional, o de entre 12 y 24 meses.
  - **Baja:** precio de anuncio, fuente privada o más antiguo.
- Si la diferencia entre ciudades cabe dentro del margen, el veredicto es «quizá vivas mejor» o «quizá vivas peor»; solo es «muy parecido» si la oferta casi coincide con la necesaria (±5 %). Si hoy no alcanza y allá sí, es una mejora. Si la oferta no cubre los gastos estimados, siempre es «no cubre tus gastos».
- El alquiler siempre se puede reemplazar por uno propio. Es el dato que más cambia el resultado.

## 8. Estructura de datos

- `datos/alquileres.json`, `datos/paises.json`, `datos/cambio.json` y `datos/canasta-lima.json`. `datos/pendientes.json` guarda los saltos sin confirmar. Los tipos están en `src/datos/esquema.ts`.
- Cada dato guarda su fuente, la fecha a la que corresponde y la fecha en que se leyó. La licencia y la atribución están en `src/datos/catalogo.ts`.
- Un esquema de zod valida todo al leer y al guardar.
- Los rangos que verá la persona se calcularán en la Fase 1.
- Sin base de datos ni cuentas. El sueldo se calcula en el navegador y **no se envía a ningún servidor**.
- El enlace compartido lleva ciudad y perfil, pero **no el sueldo**, salvo que la persona lo elija. En ese caso va tras `#`, que no llega al servidor.

### Actualización sin intervención

| Dato | Frecuencia | Cómo |
|---|---|---|
| Tipo de cambio | Diaria (desde la Fase 3) | El servidor lo consulta y lo guarda en caché; `datos/cambio.json` es el respaldo mensual |
| Alquileres | Revisión mensual | Tarea programada; también renueva la fecha de lectura |
| Precios y ajuste por país | Revisión mensual | La misma tarea |

**Protecciones**
1. Todo dato nuevo se valida antes de sustituir al anterior: formato, moneda, fecha y tamaño del cambio.
2. Un salto anormal se rechaza (más del 10 % en una semana o del 25 % en un plazo mayor para el cambio; más del 25 % en un alquiler o en un rubro de un país; más del 75 % en el ajuste anual) y se conserva el último valor válido.
3. Si una fuente falla, la página sigue funcionando y muestra la fecha del dato que usa.
4. Un salto en un alquiler o en el cambio se acepta si una publicación posterior, leída al menos 20 días después, lo repite. En Canadá, que publica una vez al año, eso supone esperar al año siguiente. Si es de más del doble o menos de la mitad, hay que comprobarlo a mano: si es correcto, se borra esa entrada de su archivo en `datos/` y se ejecuta `pnpm datos:actualizar`. Los saltos en países no se confirman solos.
5. Los países solo avanzan de año cuando están todos; si no, se conserva el conjunto anterior. Si se quedan más de dos años atrás, se avisa e indica qué país falta.
6. Un alquiler con más de 18 meses se marca como vencido; en la Fase 1 la ciudad bajará sola a país estimado.
7. Un fallo de la tarea genera un aviso en GitHub.

Una fuente puede cambiar de formato o desaparecer; entonces haría falta tocar código para recuperarla. Mientras tanto, la página muestra menos datos, no datos falsos.

### Subidas del dólar o del euro

- El cálculo se hace en la moneda local, así que una subida del euro no cambia un alquiler en Barcelona: cambia su equivalente en soles.
- La referencia es diaria. No sirve para operar con divisas ni sigue los cambios de cada minuto.

### Ubicación

- En la etapa 1 el origen es Perú. En la 4, el país se sugiere a partir de la conexión, sin pedir permiso de ubicación.
- Solo es una sugerencia que se puede cambiar, y no se guarda.

## 9. Páginas

| Ruta | Contenido |
|---|---|
| `/` | Sueldo en soles, destino y resultado en la misma pantalla |
| `/lima-vs-barcelona` y demás pares de ciudades completas | Comparación con datos propios, pensada para buscadores |
| `/pais/espana` | Precios por rubro y sueldo necesario según tu alquiler |
| `/cobro-en-dolares` | Vivir en Perú cobrando en US$ o € |
| `/metodologia` | Fórmulas, límites, fuentes y fechas |

La primera respuesta aparece con solo **sueldo y destino**; el resto son ajustes opcionales.

**Stack propuesto:** Next.js, TypeScript, Tailwind CSS, zod, Vitest y Playwright, en Vercel.

## 10. Fases

Cada fase necesita aprobación antes de empezar. Las fases 0 a 5 completan la etapa 1.

| Fase | Entrega | Terminada cuando |
|---|---|---|
| 0. Datos | Lectura automática de cada fuente, condiciones de uso y canasta inicial | Todos los datos de la etapa 1 se obtienen sin intervención y tienen permiso de uso |
| 1. Motor | Cálculo de costo, sueldo equivalente y cobro en divisa, sin interfaz | Las pruebas reproducen casos calculados a mano |
| 2. Diseño | Varias direcciones visuales para elegir | Una está aprobada |
| 3. Página principal | Perú y destinos, con selector S/, US$ y € | Funciona en móvil y con teclado |
| 4. Compartir y buscadores | Imagen, enlaces, páginas por par y metodología | El enlace reproduce la comparación sin revelar el sueldo: abre los mismos lugares, hogar, situación y moneda, con el sueldo de ejemplo, salvo que la persona incluya el suyo |
| 5. Publicación | Revisión, despliegue y ficha en el portfolio | Está publicada y verificada |
| Después | Etapas 2 a 4 de la sección 3 | Se aprueban una a una |

**Pruebas del motor**
- Comparar Lima con Lima da el mismo sueldo.
- Cambiar la moneda no altera el veredicto.
- Feriados, fuente caída, salto anormal y dato vencido.
- Calculadora peruana: valores alrededor de 7 UIT y de cada tramo, y desactivación al caducar.

**Regla de corte:** una ciudad sin alquiler automático o sin permiso de uso pasa a país estimado.

## 11. Decisiones pendientes

1. Nombre definitivo. No bloquea la Fase 0.
2. Dirección visual: resuelta, ver [DESIGN.md](../DESIGN.md).

## 12. Fuentes consultadas

- Tipo de cambio: [Frankfurter](https://frankfurter.dev/), [API del BCRP](https://estadisticas.bcrp.gob.pe/estadisticas/series/ayuda/api)
- Precios: [ICP 2021 por API](https://api.worldbank.org/v2/sources/90/series?format=json&per_page=200), [PPP de consumo de hogares](https://data.worldbank.org/indicator/PA.NUS.PRVT.PP). La licencia se confirmará en la Fase 0.
- Numbeo: [términos de uso](https://www.numbeo.com/common/terms_of_use.jsp)
- Peruanos en el exterior: [INEI](https://www.gob.pe/institucion/inei/noticias/1077153-mas-de-3-millones-500-mil-peruanos-viven-en-el-extranjero)
- Sueldo mínimo: [El Peruano](https://elperuano.pe/noticia/305879-desde-hoy-rige-la-nueva-rmv-sueldo-minimo-sube-a-s-1230-y-cambia-otros-conceptos-laborales)
- Tramos y UIT (fuente secundaria): [sueldominimo.pe](https://sueldominimo.pe/renta-quinta-categoria)
- Descuentos de AFP (fuente secundaria): [tsdfact](https://calculadoras.tsdfact.com/parametros.php)
- Alquiler en Lima: [mercado inmobiliario, BCRP](https://estadisticas.bcrp.gob.pe/estadisticas/series/trimestrales/mercado-inmobiliario)
- Alquiler en Barcelona: [conjunto `qww9-bvhh`, Generalitat](https://analisi.transparenciacatalunya.cat/resource/qww9-bvhh.json?nom_territori=Barcelona)
- Alquiler en Estados Unidos: [Zillow Research](https://www.zillow.com/research/data/) y [condición de atribución](https://zillowgroup.com/developers/api/public-data/real-estate-metrics)
- Alquiler en Canadá: [Statistics Canada, 34-10-0133](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410013301)
- Índice de alquiler en España: [INE, tabla 59058](https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/59058?nult=2)
- Impuestos en destino: [OCDE, Taxing Wages 2026](https://www.oecd.org/en/publications/2026/04/taxing-wages-2026_d1f39986/full-report/overview_d93131c3.html)
