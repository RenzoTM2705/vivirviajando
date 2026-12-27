/** Aparte del esquema para que el navegador no cargue zod. */
export const RUBROS = [
  'alimentos', 'alcoholTabaco', 'ropa', 'muebles', 'salud', 'transporte',
  'comunicaciones', 'ocio', 'educacion', 'restaurantes', 'otros',
] as const
export type Rubro = (typeof RUBROS)[number]
