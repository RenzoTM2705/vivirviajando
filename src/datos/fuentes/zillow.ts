import type { Alquiler } from '../esquema.ts'
import { AREAS_ZILLOW } from '../catalogo.ts'
import { pedirTexto } from '../red.ts'

/** Divide una línea CSV respetando las comillas («Miami, FL»). */
export function columnas(linea: string): string[] {
  const salida: string[] = []
  let campo = ''
  let dentro = false
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i]!
    if (c === '"') {
      if (dentro && linea[i + 1] === '"') {
        campo += '"'
        i++
      } else dentro = !dentro
    } else if (c === ',' && !dentro) {
      salida.push(campo)
      campo = ''
    } else campo += c
  }
  return [...salida, campo]
}

export function leerZillow(csv: string, region: string): { valor: number; fechaDato: string } {
  const lineas = csv.split(/\r?\n/)
  const cabecera = columnas(lineas[0] ?? '')
  const iNombre = cabecera.indexOf('RegionName')
  if (iNombre < 0) throw new Error('El CSV de Zillow cambió de formato')
  const filas = lineas.slice(1).map(columnas).filter((f) => f[iNombre] === region)
  if (filas.length !== 1) throw new Error(`${filas.length} filas para «${region}»`)
  for (let i = cabecera.length - 1; i >= 0; i--) {
    const v = Number(filas[0]![i])
    if (/^\d{4}-\d{2}-\d{2}$/.test(cabecera[i]!) && v > 0) {
      return { valor: Math.round(v), fechaDato: cabecera[i]! }
    }
  }
  throw new Error(`Sin importes para «${region}»`)
}

export async function obtenerZillow(hoy: string, alFallar: (id: string, e: unknown) => void): Promise<Alquiler[]> {
  const csv = await pedirTexto(
    'https://files.zillowstatic.com/research/public_csvs/zori/Metro_zori_uc_sfrcondomfr_sm_month.csv',
  )
  return AREAS_ZILLOW.flatMap(([ciudad, id, region]): Alquiler[] => {
    try {
      return [{
        id, ciudad, pais: 'USA', moneda: 'USD', unidad: 'vivienda', ...leerZillow(csv, region),
        mide: 'Alquiler típico anunciado en el área metropolitana, de cualquier tamaño',
        confianzaBase: 'baja', fuente: 'zillow', fechaConsulta: hoy,
      }]
    } catch (e) {
      alFallar(id, e)
      return []
    }
  })
}
