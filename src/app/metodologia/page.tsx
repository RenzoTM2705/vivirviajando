import Link from 'next/link'
import { MARGEN_ALQUILER, MARGEN_PRECIOS, METROS } from '../../motor/costo.ts'
import { CIUDADES, FIJOS, OTROS_PAISES } from '../../pagina/cargar.ts'
import { rutaDe } from '../../pagina/enlaces.ts'
import { Fuente } from '../../pagina/Fuente.tsx'
import { DISTRITOS_SIN_ALQUILER } from '../../pagina/lima.ts'
import { CAJA, Cabecera, Pie } from '../../pagina/Marco.tsx'
import { mesYAnio } from '../../pagina/numeros.ts'
import { metadatos } from '../../pagina/sitio.ts'

export const metadata = metadatos({
  titulo: 'Cómo calcula VivirViajando el costo de mudarse',
  descripcion: 'Fórmulas, fuentes, fechas y límites de la comparación entre tu sueldo en Perú y el costo de vivir en otra ciudad o país.',
  ruta: '/metodologia',
})

const pct = (n: number) => `${Math.round(n * 100)}\u00a0%`

export default function Metodologia() {
  const alquileres = [...new Map(FIJOS.alquileres.map((a) => [a.fuente + a.fechaDato, a])).values()]
  return (
    <>
      <Cabecera />
      <main className={`${CAJA} entra py-10 [&_h2]:mt-10 [&_h2]:mb-3 [&_li]:max-w-[70ch] [&_p]:max-w-[70ch] [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5`}>
        <h1 className="mb-4 text-[clamp(28px,3.4vw,42px)]">Cómo se calcula</h1>
        <p className="text-lg">Tomamos lo que gastas hoy en Perú, vemos cuánto costaría lo mismo en el destino y le sumamos lo que hoy te sobra, ajustado a los precios de allá.</p>

        <h2>El sueldo para vivir igual</h2>
        <p>Es la suma del alquiler del destino, tus demás gastos a los precios de ese país y lo que hoy te queda libre, convertido para que compre lo mismo. Si hoy no cubres tus gastos, solo contamos lo que hace falta para cubrirlos allá.</p>
        <p>Una oferta es «mejor» o «peor» cuando queda fuera del margen de error. Dentro de él decimos «quizá», y «muy parecido» si se diferencia hasta un 5&nbsp;% del sueldo necesario.</p>

        <h2>El alquiler</h2>
        <ul>
          <li>En 12 distritos de Lima se deduce del precio de venta por metro cuadrado que publica el BCRP, para {METROS.sola}&nbsp;m² si vives solo o sola y {METROS.pareja}&nbsp;m² en pareja.</li>
          <li>De los otros {DISTRITOS_SIN_ALQUILER.length} distritos no hay un dato público que podamos leer: puedes elegirlos, pero el alquiler lo pones tú.</li>
          <li>En las ciudades del extranjero es el dato publicado por cada fuente. No todos miden lo mismo: el de Canadá es de un dormitorio, y los de Barcelona y Estados Unidos, de cualquier tamaño.</li>
          <li>Le damos un margen de entre el {pct(MARGEN_ALQUILER.alta)} y el {pct(MARGEN_ALQUILER.baja)} según lo reciente y directo que sea el dato. Con más de 18 meses deja de usarse y te lo pedimos.</li>
          <li>En los países sin una fuente automática y fiable, el alquiler lo pones tú.</li>
        </ul>

        <h2>Los demás gastos</h2>
        <ul>
          <li>Partimos del gasto por persona en Lima según el INEI y lo adaptamos a quien vive solo o en pareja, que comparte menos gastos que una familia. La educación empieza en cero.</li>
          <li>Para pasarlos a otro país usamos los precios por rubro del Banco Mundial, con un margen del {pct(MARGEN_PRECIOS)}. Son promedios nacionales: no distinguen Miami de Nueva York.</li>
          <li>Si marcas un gasto como «Fijo», pagarás los mismos soles en el destino: solo cambia de moneda y no lleva margen. Los otros gastos fijos funcionan igual, en la moneda que elijas.</li>
          <li>Lo que te sobra se ajusta con los precios del destino, según el peso de cada uno de tus gastos, también los fijos.</li>
          <li>Si cobras en dólares o euros, los gastos fijos en esa moneda se pagan antes de cambiar, sin comisión.</li>
          <li>Los márgenes, los metros cuadrados y parte de esa adaptación son supuestos nuestros, no mediciones.</li>
        </ul>

        <h2>El dólar y el euro</h2>
        <p>El tipo de cambio se consulta una vez al día. Sirve para comparar, no para operar: cada banco aplica el suyo. Los costos del destino se calculan en su moneda, así que una subida del euro no cambia un alquiler en Barcelona, solo su equivalente en soles.</p>

        <h2>Lo que no incluye</h2>
        <ul>
          <li>Agua, luz y gas; visados, vuelos y mudanza.</li>
          <li>Los impuestos del destino: compara siempre sueldos netos.</li>
          <li>El costo real de un seguro médico en Estados Unidos, que puede ser muy superior al estimado.</li>
        </ul>

        <h2>Tu privacidad</h2>
        <p>Las cuentas se hacen en tu navegador. No guardamos tu sueldo ni lo recibimos. Si eliges incluirlo al compartir, viaja en la parte del enlace que no llega a nuestro servidor, pero lo verá quien abra el enlace.</p>

        <h2>Fuentes</h2>
        <ul>
          {alquileres.map((a) => <li key={a.id}><Fuente f={a.fuente} fecha={mesYAnio(a.fechaDato)} />.</li>)}
          <li><Fuente f="inei" />.</li>
          <li><Fuente f="bancoMundial" />.</li>
          <li><Fuente f="frankfurter" />.</li>
        </ul>

        <h2>Países</h2>
        <p>Además de {CIUDADES.length} ciudades con alquiler estimado, puedes comparar con estos países.</p>
        <div className="mt-2 flex max-w-[70ch] flex-wrap gap-x-5">
          {OTROS_PAISES.map((p) => <Link key={p.codigo} prefetch={false} href={rutaDe(`pais/${p.codigo}`, FIJOS)} className="inline-flex min-h-11 items-center">{p.nombre}</Link>)}
        </div>
      </main>
      <Pie ciudades={CIUDADES} />
    </>
  )
}
