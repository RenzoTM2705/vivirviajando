import { z } from 'zod'

const fecha = z.iso.date()
const moneda = z.string().regex(/^[A-Z]{3}$/)

export const RUBROS = [
  'alimentos', 'alcoholTabaco', 'ropa', 'muebles', 'salud', 'transporte',
  'comunicaciones', 'ocio', 'educacion', 'restaurantes', 'otros',
] as const
export type Rubro = (typeof RUBROS)[number]

const porRubro = z.record(z.enum(RUBROS), z.number().positive())

export const esquemaFuente = z.object({
  nombre: z.string().min(1),
  url: z.url(),
  licencia: z.string().min(1),
  atribucion: z.string().min(1),
})

export const esquemaAlquiler = z.object({
  id: z.string().regex(/^[a-z-]+(\/[a-z-]+)?$/),
  ciudad: z.string().min(1),
  zona: z.string().min(1).optional(),
  pais: z.string().regex(/^[A-Z]{3}$/),
  moneda,
  /** `m2`: importe mensual por metro cuadrado. `vivienda`: importe mensual completo. */
  unidad: z.enum(['m2', 'vivienda']),
  valor: z.number().positive(),
  /** Qué mide exactamente la cifra; se muestra a la persona. */
  mide: z.string().min(1),
  confianzaBase: z.enum(['alta', 'media', 'baja']),
  fuente: z.string().min(1),
  fechaDato: fecha,
  fechaConsulta: fecha,
})

export const esquemaPais = z.object({
  codigo: z.string().regex(/^[A-Z]{3}$/),
  nombre: z.string().min(1),
  moneda,
  /** Unidades de moneda local por dólar internacional, por rubro. */
  ppp: porRubro,
  anioPpp: z.number().int(),
  /** Lleva los precios del año base al último año disponible. */
  ajuste: z.number().positive(),
  anioAjuste: z.number().int(),
  fuente: z.string().min(1),
  fechaConsulta: fecha,
})

export const esquemaCambio = z.object({
  /** Unidades de cada moneda que equivalen a 1 sol. */
  base: z.literal('PEN'),
  tasas: z.record(moneda, z.object({ valor: z.number().positive(), fechaDato: fecha })),
  fuente: z.string().min(1),
  fechaConsulta: fecha,
})

export const esquemaCanasta = z.object({
  ambito: z.string().min(1),
  moneda,
  anio: z.number().int(),
  unidad: z.literal('por persona al mes'),
  total: z.number().positive(),
  vivienda: z.number().positive(),
  rubros: porRubro,
  fuente: z.string().min(1),
  nota: z.string().min(1),
})

/** Datos rechazados por un salto, a la espera de que otra lectura los confirme. */
export const esquemaPendientes = z.record(
  z.string(),
  z.object({ valor: z.number().positive(), fechaDato: fecha, fechaConsulta: fecha }),
)

export type Pendientes = z.infer<typeof esquemaPendientes>
export type Alquiler = z.infer<typeof esquemaAlquiler>
export type Pais = z.infer<typeof esquemaPais>
export type Cambio = z.infer<typeof esquemaCambio>
export type Canasta = z.infer<typeof esquemaCanasta>
