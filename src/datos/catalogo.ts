import type { Rubro } from './esquema.ts'

export const FUENTES = {
  frankfurter: {
    nombre: 'Frankfurter',
    url: 'https://frankfurter.dev/',
    licencia: 'Uso libre, también comercial; se permite guardar los datos',
    atribucion: 'Tipos de cambio: Frankfurter (frankfurter.dev)',
  },
  bcrp: {
    nombre: 'Banco Central de Reserva del Perú',
    url: 'https://estadisticas.bcrp.gob.pe/estadisticas/series/ayuda/condiciones-de-uso',
    licencia: 'Reproducción permitida citando la fuente',
    atribucion: 'Fuente: BCRP. Alquiler deducido por esta web a partir del precio de venta y el PER',
  },
  catalunya: {
    nombre: 'Generalitat de Catalunya, fianzas de alquiler (Incasòl)',
    url: 'https://administraciodigital.gencat.cat/ca/dades/dades-obertes/informacio-practica/llicencies/',
    licencia: "Llicència oberta d'ús d'informació - Catalunya",
    atribucion: 'Generalitat de Catalunya. Departament de Territori, Habitatge i Transició Ecològica',
  },
  zillow: {
    nombre: 'Zillow Research (ZORI)',
    url: 'https://www.zillow.com/research/data/',
    licencia: 'Uso público gratuito con atribución, según Zillow',
    atribucion: 'Datos de alquiler: Zillow Observed Rent Index (ZORI), Zillow',
  },
  statcan: {
    nombre: 'Statistics Canada, tabla 34-10-0133-01 (CMHC)',
    url: 'https://www.statcan.gc.ca/en/terms-conditions/open-licence',
    licencia: 'Statistics Canada Open Licence',
    // La licencia exige este texto; `{fecha}` se sustituye por la del dato.
    atribucion: 'Adapted from Statistics Canada, table 34-10-0133-01, {fecha}. This does not constitute an endorsement by Statistics Canada of this product',
  },
  bancoMundial: {
    nombre: 'Banco Mundial, ICP 2021 y WDI',
    url: 'https://datacatalog.worldbank.org/search/dataset/0066092/international-comparison-program-2021',
    licencia: 'CC BY 4.0',
    atribucion:
      'Fuente: Banco Mundial, International Comparison Program 2021 y World Development Indicators, CC BY 4.0 (creativecommons.org/licenses/by/4.0). Datos modificados: esta web actualiza los precios de 2021 al último año disponible',
  },
  inei: {
    nombre: 'INEI, Evolución de la Pobreza Monetaria 2016-2025, cuadro I.11',
    url: 'https://www.gob.pe/institucion/inei/informes-publicaciones/8088591-peru-evolucion-de-la-pobreza-monetaria-2016-2025',
    licencia: 'Cita de cifras con mención de la fuente',
    atribucion: 'Fuente: INEI, Encuesta Nacional de Hogares 2025',
  },
} as const

/** [nombre, id, serie de precio de venta en US$/m², serie de PER] */
export const DISTRITOS_LIMA = [
  ['Barranco', 'barranco', 'PD37957PQ', 'PD41940PQ'],
  ['Jesús María', 'jesus-maria', 'PD17464PQ', 'PD41941PQ'],
  ['La Molina', 'la-molina', 'PD17459PQ', 'PD41942PQ'],
  ['Lince', 'lince', 'PD17465PQ', 'PD41943PQ'],
  ['Magdalena', 'magdalena', 'PD17466PQ', 'PD41944PQ'],
  ['Miraflores', 'miraflores', 'PD17460PQ', 'PD41945PQ'],
  ['Pueblo Libre', 'pueblo-libre', 'PD17467PQ', 'PD41946PQ'],
  ['San Borja', 'san-borja', 'PD17461PQ', 'PD41947PQ'],
  ['San Isidro', 'san-isidro', 'PD17462PQ', 'PD41948PQ'],
  ['San Miguel', 'san-miguel', 'PD17468PQ', 'PD41949PQ'],
  ['Surco', 'surco', 'PD17463PQ', 'PD41950PQ'],
  ['Surquillo', 'surquillo', 'PD37958PQ', 'PD41951PQ'],
] as const

export const AREAS_ZILLOW = [
  ['Miami', 'miami', 'Miami, FL'],
  ['Nueva York', 'nueva-york', 'New York, NY'],
  ['Los Ángeles', 'los-angeles', 'Los Angeles, CA'],
] as const

/** El número es el miembro geográfico de la tabla de Statistics Canada. */
export const AREAS_CANADA = [
  ['Toronto', 'toronto', 125, 'Toronto'],
  ['Vancouver', 'vancouver', 184, 'Vancouver'],
  ['Montreal', 'montreal', 46, 'Montréal'],
] as const

export const SERIES_ICP: Record<Rubro, string> = {
  alimentos: '1101000',
  alcoholTabaco: '1102000',
  ropa: '1103000',
  muebles: '1105000',
  salud: '9080000',
  transporte: '1107000',
  comunicaciones: '1108000',
  ocio: '9110000',
  educacion: '9120000',
  restaurantes: '1111000',
  otros: '9140000',
}

/** Países sin los que una ciudad completa no se puede calcular. */
export const PAISES_CON_CIUDAD = ['PER', 'ESP', 'USA', 'CAN'] as const

/** Etapa 1: América y los países de las ciudades completas. */
export const PAISES: Record<string, readonly [nombre: string, moneda: string]> = {
  PER: ['Perú', 'PEN'], ESP: ['España', 'EUR'],
  USA: ['Estados Unidos', 'USD'], CAN: ['Canadá', 'CAD'], MEX: ['México', 'MXN'],
  CHL: ['Chile', 'CLP'], COL: ['Colombia', 'COP'], ECU: ['Ecuador', 'USD'],
  BOL: ['Bolivia', 'BOB'], BRA: ['Brasil', 'BRL'], PRY: ['Paraguay', 'PYG'],
  URY: ['Uruguay', 'UYU'], CRI: ['Costa Rica', 'CRC'], PAN: ['Panamá', 'PAB'],
  GTM: ['Guatemala', 'GTQ'], HND: ['Honduras', 'HNL'], NIC: ['Nicaragua', 'NIO'],
  SLV: ['El Salvador', 'USD'], DOM: ['República Dominicana', 'DOP'], BLZ: ['Belice', 'BZD'],
  GUY: ['Guyana', 'GYD'], SUR: ['Surinam', 'SRD'], JAM: ['Jamaica', 'JMD'],
  TTO: ['Trinidad y Tobago', 'TTD'], ATG: ['Antigua y Barbuda', 'XCD'], DMA: ['Dominica', 'XCD'],
  GRD: ['Granada', 'XCD'], LCA: ['Santa Lucía', 'XCD'], VCT: ['San Vicente y las Granadinas', 'XCD'],
}
