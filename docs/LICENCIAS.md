# Fuentes y condiciones de uso

Revisado el 2026-12-26. El texto que debe mostrar la página está en `src/datos/catalogo.ts` (`atribucion`).

| Fuente | Dato | Condición | Comprobado en |
|---|---|---|---|
| Frankfurter | Tipo de cambio | Uso libre, incluido comercial; permite guardar los datos; citar es opcional | [frankfurter.dev](https://frankfurter.dev/) |
| BCRP | Precio de venta y PER por distrito | Reproducción sin autorización expresa, citando la fuente | [Condiciones de uso](https://estadisticas.bcrp.gob.pe/estadisticas/series/ayuda/condiciones-de-uso) |
| Generalitat de Catalunya | Alquiler en Barcelona | Llicència oberta: no alterar ni desnaturalizar, citar la fuente y la fecha de actualización | [Llicències](https://administraciodigital.gencat.cat/ca/dades/dades-obertes/informacio-practica/llicencies/) |
| Statistics Canada | Alquiler en Canadá | Open Licence: aviso «Adapted from…» con nombre y fecha del producto, sin sugerir respaldo | [Open Licence](https://www.statcan.gc.ca/en/terms-conditions/open-licence) |
| Banco Mundial | Precios por rubro y ajuste | CC BY 4.0, sin sugerir respaldo | [ICP 2021](https://datacatalog.worldbank.org/search/dataset/0066092/international-comparison-program-2021) |
| Zillow Research | Alquiler en Estados Unidos | Uso público gratuito con atribución clara | [Real Estate Metrics](https://www.zillowgroup.com/developers/api/public-data/real-estate-metrics/) |
| INEI | Canasta de Lima | Se citan cifras sueltas con su fuente | [Informe 2016-2025](https://www.gob.pe/institucion/inei/informes-publicaciones/8088591-peru-evolucion-de-la-pobreza-monetaria-2016-2025) |

## Por confirmar antes de publicar

- **Zillow:** su página de datos declara el uso gratuito, pero remite a unos términos generales que no se pudieron leer (la web muestra un control antirrobots). Una guía externa afirma que una versión de 2019 pedía atribución y uso no comercial; este proyecto cumpliría ambas. Hay que leerlos a mano. Si no lo permiten, las tres ciudades pasan a país estimado.
- **INEI:** no se encontró una licencia expresa y al menos un libro suyo prohíbe reproducir la obra. Aquí solo se citan 13 cifras con su fuente. Alternativa si no se acepta: el gasto por rubro de Perú del Banco Mundial (CC BY 4.0), que es nacional y de 2021.

## Alternativas descartadas

- **Numbeo:** prohíbe extraer datos automáticamente.
- **Census Bureau (EE. UU.):** daría alquiler por dormitorios, pero su API ya exige clave. Es el mejor reemplazo de Zillow si se acepta registrar una clave gratuita.
- **HUD (EE. UU.):** su web no respondió con contenido a las consultas automáticas.

## Letras

Sofia Sans y Sofia Sans Extra Condensed, de Google Fonts, con SIL Open Font License 1.1 (permite alojarlas y usarlas en la web). Archivos en `src/app/letras/`.
