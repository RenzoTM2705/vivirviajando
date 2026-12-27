import { slug } from './slug.ts'

/**
 * Distritos de la provincia de Lima sin una fuente pública y automática de alquiler: el BCRP solo publica 12 de los 43.
 * Se pueden elegir, pero el alquiler lo escribe la persona.
 */
const NOMBRES = [
  'Ancón', 'Ate', 'Breña', 'Carabayllo', 'Cercado de Lima', 'Chaclacayo', 'Chorrillos', 'Cieneguilla', 'Comas', 'El Agustino',
  'Independencia', 'La Victoria', 'Los Olivos', 'Lurigancho-Chosica', 'Lurín', 'Pachacámac', 'Pucusana', 'Puente Piedra',
  'Punta Hermosa', 'Punta Negra', 'Rímac', 'San Bartolo', 'San Juan de Lurigancho', 'San Juan de Miraflores', 'San Luis',
  'San Martín de Porres', 'Santa Anita', 'Santa María del Mar', 'Santa Rosa', 'Villa El Salvador', 'Villa María del Triunfo',
]
export const DISTRITOS_SIN_ALQUILER = NOMBRES.map((nombre) => ({ id: `lima/${slug(nombre)}`, nombre }))
