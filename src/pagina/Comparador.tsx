'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { METROS } from '../motor/costo.ts'
import { CampoImporte, Opciones } from './Campos.tsx'
import { Formulario } from './Formulario.tsx'
import { Compartir } from './Compartir.tsx'
import { leerEnlace } from './enlaces.ts'
import { atribucion, Fuente } from './Fuente.tsx'
import { Gastos } from './Gastos.tsx'
import {
  alquilerEstimado, calcular, cambiar as aplicar, explorar, gastosEstimados, GRUPOS, INICIAL, type Datos, type Estado, type Lado, type Modo, type MonedaVista, type Vista,
} from './modelo.ts'
import { CAJA, Cabecera } from './Marco.tsx'
import { useTransicion } from './movimiento.ts'
import { CalculadoraNeto } from './Neto.tsx'
import { dinero, fechaEnLima, fechaLarga, mesYAnio, simbolo } from './numeros.ts'
import { titularDe } from './titular.ts'

const MONEDAS: readonly (readonly [MonedaVista, string])[] = [['PEN', 'S/'], ['USD', 'US$'], ['EUR', '€']]
const MODOS: readonly (readonly [Modo, string])[] = [
  ['explorar', 'Explorar ciudades'], ['oferta', 'Tengo una oferta'], ['divisa', 'Cobro en US$ o €'],
]
const miles = (n: number | null) => (n === null ? undefined : Math.round(n).toLocaleString('en-US'))
const Rango = ({ i, m }: { i: { min: number; max: number }; m: string }) => (
  <>entre <span className="num">{dinero(i.min, m)}</span> y <span className="num">{dinero(i.max, m)}</span></>
)

function Respuesta({ v, e, destino, titular }: { v: Vista; e: Estado; destino: string; titular: React.Ref<HTMLHeadingElement> }) {
  const m = e.moneda
  const titulo = titularDe(v, e, destino)
  let texto: React.ReactNode
  if (v.tipo === 'incompleto') {
    texto = v.falta === 'gastos' ? `Con el alquiler de ${destino} y los demás gastos en cero no hay nada que comparar. Cambia alguno en «Ajusta el cálculo».`
      : v.falta?.startsWith('renta')
      ? 'Es el gasto que más cambia el resultado y no tenemos un dato reciente de ese lugar. Con ese dato calculamos lo demás.'
      : 'En cuanto esté, verás aquí el resultado.'
  } else if (v.tipo === 'divisa') {
    const nombre = e.monedaCobro === 'USD' ? 'el dólar' : 'el euro'
    texto = Number.isFinite(v.minimo.valor) ? (
      <>Tu sueldo cubre los gastos estimados mientras {nombre} valga al menos <strong className="num">S/&nbsp;{v.minimo.valor.toFixed(3)}</strong>
        {v.minimo.max - v.minimo.min > 0.0005 && Number.isFinite(v.minimo.max) && <>, entre {v.minimo.min.toFixed(3)} y {v.minimo.max.toFixed(3)} según el alquiler real</>}. Hoy vale {v.cambio.toFixed(3)}.
        {v.minimo.max === Infinity && ' Si tu alquiler es más alto que el estimado, podría no alcanzar a ningún cambio.'}</>
    ) : <>El sueldo no llega ni para el alquiler, valga lo que valga {nombre}.</>
  } else {
    const donde = v.alla.nombre
    const cifra = (
      <><strong className="num">{dinero(v.igual.valor, m)}</strong>{v.igualLocal.moneda !== m && <span className="num"> ({dinero(v.igualLocal.valor, v.igualLocal.moneda)})</span>} netos al mes, <Rango i={v.igual} m={m} /></>
    )
    const c = v.mayorCambio
    texto = (
      <>
        {v.hoyFalta
          ? <>Hoy tu sueldo {v.veredicto === 'no-cubre' ? 'tampoco' : 'no'} cubre los gastos estimados en {v.aqui.nombre}. Solo para cubrirlos en {donde} harían falta {cifra}.</>
          : v.veredicto === null
            ? <>Con ese sueldo neto{v.igualLocal.moneda !== m && <> (<span className="num">{dinero(v.igualLocal.valor, v.igualLocal.moneda)}</span>)</>} vivirías igual que en {v.aqui.nombre}. Es una estimación: puede estar <Rango i={v.igual} m={m} />.</>
            : <>Para vivir igual que en {v.aqui.nombre} harían falta {cifra}.</>}{' '}
        {v.veredicto?.startsWith('quiza') && 'La oferta cae dentro del margen de la estimación: con tu alquiler real lo sabrás mejor. '}
        {Math.round(c.diferencia) !== 0 && <>Lo que más cambia: {c.nombre.toLowerCase()}, <span className="num">{dinero(Math.abs(c.diferencia), m)}</span> {c.diferencia < 0 ? 'menos' : 'más'}.</>}
        {e.modo === 'oferta' && v.veredicto === null && <strong className="mt-2 block">Escribe la oferta para saber si te conviene.</strong>}
      </>
    )
  }
  return (
    <div>
      <Anuncio texto={titulo} />
      <h1 ref={titular} tabIndex={-1} className="scroll-mt-10 text-[clamp(28px,3.4vw,42px)] outline-none">{titulo}</h1>
      <p className="mt-3 max-w-[65ch] text-lg">{texto}</p>
    </div>
  )
}

/** Lo que queda (o falta) cada mes, con su rango. */
function Queda({ lado, moneda, rotulo }: { lado: Lado; moneda: string; rotulo: string }) {
  const { queda, neto, netoLocal: local, alquiler } = lado
  return (
    <div className="min-w-0">
      <dt>{queda.valor < 0 ? 'Faltan' : 'Te queda'} en {lado.nombre}</dt>
      <dd>
        <strong className="num block text-[26px] leading-tight">{dinero(Math.abs(queda.valor), moneda)}</strong>
        <span className="mt-1 block text-[15px]">
          {queda.max - queda.min > 1 && (queda.min < 0
            ? <>El mes cerraría entre <span className="num">{dinero(queda.min, moneda)}</span> y <span className="num">{dinero(queda.max, moneda)}</span>. </>
            : <>Entre <span className="num">{dinero(queda.min, moneda)}</span> y <span className="num">{dinero(queda.max, moneda)}</span>. </>)}
          {rotulo}: <span className="num">{dinero(neto, moneda)}</span>{local.moneda !== moneda && <span className="num"> ({dinero(local.valor, local.moneda)})</span>}.{' '}
          {alquiler.margen === null ? <>Con tu alquiler de <span className="num">{dinero(alquiler.valor, moneda)}</span>.</> : <>Alquiler estimado, ±{Math.round(alquiler.margen * 100)}&nbsp;%.</>}
        </span>
      </dd>
    </div>
  )
}

/** Anuncia el resultado a los lectores de pantalla cuando se deja de escribir, no en cada tecla. */
function Anuncio({ texto }: { texto: string }) {
  const [dicho, setDicho] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setDicho(texto), 800)
    return () => clearTimeout(t)
  }, [texto])
  return <p role="status" className="sr-only">{dicho}</p>
}

/** Lo escrito se conserva al pasar de una página a otra. Vive solo en la memoria de la pestaña. */
let ultimo: { ruta: string; e: Estado } | null = null

/** Lleva los datos escritos a la página de otro destino. */
const llevar = (e: Estado, inicial: Partial<Estado>): Estado =>
  inicial.destino ? aplicar(e, { modo: e.modo === 'divisa' ? 'explorar' : e.modo, ...inicial }) : aplicar(e, inicial)

export function Comparador({ datos, hoyInicial, inicial = {}, children }: { datos: Datos; hoyInicial: string; inicial?: Partial<Estado>; children?: React.ReactNode }) {
  const [primero] = useState<Estado>(() => aplicar(INICIAL, inicial))
  const [e, setE] = useState(primero)
  const [hoy, setHoy] = useState(hoyInicial)
  // La página puede llevar horas generada: la fecha buena es la de ahora.
  useEffect(() => setHoy(fechaEnLima()), [])
  useEffect(() => {
    const abrir = () => {
      const compartido = leerEnlace(location.hash, inicial, datos)
      // Traiga lo que traiga, no se queda en la barra de direcciones ni en el historial.
      if (location.hash.includes('=')) history.replaceState(history.state, '', location.pathname)
      if (!compartido) return false
      setE(compartido)
      return true
    }
    if (!abrir() && ultimo) setE(ultimo.ruta === location.pathname ? ultimo.e : llevar(ultimo.e, inicial))
    // Un enlace a la página en la que ya se está no la recarga: se vuelve aquí a su destino.
    const volver = (ev: MouseEvent) => {
      const a = ev.target instanceof Element && ev.target.closest('a')
      if (a && a.origin === location.origin && a.pathname === location.pathname) setE((x) => llevar(x, inicial))
    }
    addEventListener('hashchange', abrir)
    document.addEventListener('click', volver)
    return () => {
      removeEventListener('hashchange', abrir)
      document.removeEventListener('click', volver)
    }
  // Solo depende de la página, que no cambia mientras está abierta.
  }, [])
  useEffect(() => { if (e !== primero) ultimo = { ruta: location.pathname, e } }, [e, primero])
  const cambiar = (c: Partial<Estado>) => setE((x) => aplicar(x, c))

  const v = useMemo(() => calcular(e, datos, hoy), [e, datos, hoy])
  const ciudades = useMemo(() => (e.modo === 'explorar' ? explorar(e, datos, hoy) : []), [e, datos, hoy])
  const estimados = gastosEstimados(datos, e.perfil)

  const aqui = datos.alquileres.find((a) => a.id === e.origen)
  const alla = datos.alquileres.find((a) => a.id === e.destino)
  const pais = datos.paises.find((p) => p.codigo === (alla?.pais ?? e.destino.slice(5)))!
  const destino = { nombre: alla?.ciudad ?? pais.nombre, moneda: pais.moneda, pais: pais.codigo }
  const sugeridoAqui = alquilerEstimado(e.origen, e.perfil, datos, hoy)
  const sugeridoAlla = alquilerEstimado(e.destino, e.perfil, datos, hoy)
  const pideAqui = sugeridoAqui === null
  const pideAlla = e.modo !== 'divisa' && sugeridoAlla === null
  const divisa = e.modo === 'divisa'
  const vencidas = new Set(datos.alquileres.filter((a) => alquilerEstimado(a.id, e.perfil, datos, hoy) === null).map((a) => a.id))
  const titular = useRef<HTMLHeadingElement>(null)
  const resultado = useRef<HTMLDivElement>(null)
  useTransicion(resultado, [e.modo, e.origen, e.perfil, e.destino, e.moneda, e.monedaCobro].join())
  const elegir = (id: string) => {
    cambiar({ destino: id })
    // El detalle queda arriba, fuera de la vista en un teléfono.
    titular.current?.focus({ preventScroll: true })
    titular.current?.scrollIntoView()
  }
  const vista = divisa ? 'PEN' : e.moneda
  const { USD, EUR } = datos.cambio.tasas
  const fechaDe = (f: string) => fechaLarga(f > hoy ? hoy : f)
  // Con el alquiler escrito por la persona, el estimado no interviene y no se cita.
  const usaAqui = !pideAqui && !e.rentaAqui.trim()
  const usaAlla = !divisa && !pideAlla && !e.rentaAlla.trim()
  // Se cita cada fuente de alquiler cuyos datos se ven, también los de la lista de ciudades.
  const visibles = new Set([usaAqui && e.origen, usaAlla && e.destino, ...ciudades.map((c) => c.id)])
  const fuentes = [...new Map(datos.alquileres.filter((a) => visibles.has(a.id)).map((a) => [a.fuente + a.fechaDato, a])).values()]

  // En la imagen solo salen los dos lugares comparados.
  const citas = [
    ...fuentes.filter((a) => [usaAqui && aqui, usaAlla && alla].some((x) => x && x.fuente === a.fuente && x.fechaDato === a.fechaDato)).map((a) => atribucion(a.fuente, mesYAnio(a.fechaDato))),
    atribucion('inei'), ...(divisa ? [] : [atribucion('bancoMundial')]), atribucion('frankfurter'),
  ]
  const lados = v.tipo === 'comparacion' ? [v.aqui, v.alla] : v.tipo === 'divisa' ? [v.aqui] : []

  return (
    <>
      <Cabecera>
          {!divisa && (
            <Opciones nombre="moneda" leyenda="Moneda en la que se muestran los importes" opciones={MONEDAS} valor={e.moneda} alCambiar={(moneda) => cambiar({ moneda })}
              opcion="min-w-12 rounded-[10px] px-3 transition-colors duration-200 hover:bg-suave" activa="bg-verde! text-papel forced-colors:outline-2" />
          )}
      </Cabecera>
      <main className={`${CAJA} pb-14`}>
        <Opciones
          nombre="modo" leyenda="¿Qué quieres saber?" opciones={MODOS} valor={e.modo} alCambiar={(modo) => cambiar({ modo })}
          className="my-5 border-b border-linea max-sm:*:flex-1 sm:my-7 sm:gap-7" opcion="px-1 pt-2.5 pb-3 text-tenue transition-colors hover:text-verde after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:scale-x-0 after:bg-verde motion-safe:after:transition-transform motion-safe:after:duration-300 forced-colors:after:bg-[Highlight]" activa="text-tinta! after:scale-x-100"
        />
        <div className="grid grid-cols-1 gap-x-16 gap-y-9 md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-[auto_1fr] lg:grid-cols-[320px_minmax(0,1fr)]">
          <Formulario {...{ e, datos, errores: v.errores, cambiar, destino, pideAqui, pideAlla, vencidas }} />

          <div className="space-y-9 md:row-span-2">
            <div className="entra rounded-2xl bg-suave px-5 py-6 [--espera:70ms] sm:px-8 sm:py-7.5">
              <div ref={resultado}>
              <Respuesta v={v} e={e} destino={destino.nombre} titular={titular} />
              {lados.length > 0 && (
                <dl className={`mt-6 grid gap-x-8 gap-y-5 border-t border-verde/30 pt-5 ${lados.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                  <Queda lado={lados[0]!} moneda={vista} rotulo={!divisa ? 'Sueldo de hoy' : e.alquilerEnDivisa ? 'Tu sueldo equivale a' : 'Recibes en soles'} />
                  {v.tipo === 'comparacion' && <Queda lado={v.alla} moneda={vista} rotulo={v.veredicto === null ? 'Sueldo necesario' : 'Oferta'} />}
                </dl>
              )}
              {v.tipo === 'comparacion' && v.alla.queda.valor >= 0 && v.alla.queda.valor < v.aqui.queda.valor && (v.veredicto === null || v.veredicto === 'mejor' || v.veredicto === 'parecido') && (
                <p className="mt-4">Te queda menos dinero, pero en {v.alla.nombre} compra al menos lo mismo que hoy.</p>
              )}
              </div>
            </div>

            {v.tipo === 'divisa' && (
              <table className="entra w-full border-collapse">
                <caption className="mb-2 text-left text-[22px] font-bold tracking-tight">Si cambia {e.monedaCobro === 'USD' ? 'el dólar' : 'el euro'}</caption>
                <thead><tr className="text-right"><th scope="col" className="px-2 py-2.5 text-left">Variación</th><th scope="col" className="px-2">Valdría</th><th scope="col" className="px-2">Te quedaría</th></tr></thead>
                <tbody>
                  {v.escenarios.map((s) => (
                    <tr key={s.variacion} className={`border-t border-linea text-right ${s.variacion === 0 ? 'bg-suave font-semibold' : ''}`}>
                      <th scope="row" className="px-2 py-2.5 text-left font-semibold">{s.variacion === 0 ? 'Hoy' : `${s.variacion < 0 ? 'Baja' : 'Sube'} ${Math.abs(s.variacion * 100).toFixed(0)}\u00a0%`}</th>
                      <td className="num px-2">S/&nbsp;{s.cambio.toFixed(3)}</td>
                      <td className="num px-2">{dinero(s.queda.valor, 'PEN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {lados.length > 0 && <Gastos lados={lados} moneda={vista} />}
            {lados.length > 0 && <Compartir {...{ e, v, datos, lados, moneda: vista, fuentes: citas }} destino={destino.nombre} />}
          </div>

          <section className="entra [--espera:140ms]">
            <h2>Ajusta el cálculo</h2>
            <p className="mt-1.5 mb-4 text-tenue">El alquiler es lo que más cambia el resultado. Si dejas algo vacío, seguirá estimado.</p>
            <div className="space-y-4">
              {!pideAqui && <CampoImporte id="rentaAqui" rotulo="Tu alquiler de hoy" unidad="S/" valor={e.rentaAqui} error={v.errores.rentaAqui} alCambiar={(rentaAqui) => cambiar({ rentaAqui })} sugerencia={miles(sugeridoAqui)} />}
              {!divisa && !pideAlla && <CampoImporte id="rentaAlla" rotulo={`Alquiler en ${destino.nombre}`} unidad={simbolo(destino.moneda)} valor={e.rentaAlla} error={v.errores.rentaAlla} alCambiar={(rentaAlla) => cambiar({ rentaAlla })} sugerencia={miles(sugeridoAlla)} />}
            </div>
            <Plegable titulo="Cambiar mis otros gastos" abierto={GRUPOS.some((g) => v.errores[g.id])}>
              <p className="mb-4 text-tenue">Partimos del gasto promedio en Lima según el INEI, adaptado a {e.perfil === 'pareja' ? 'una pareja' : 'una persona que vive sola'} y sin educación.</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 max-[359px]:grid-cols-1">
                {GRUPOS.map((g) => (
                  <CampoImporte key={g.id} id={g.id} rotulo={g.nombre} unidad="S/" valor={e.gastos[g.id]} error={v.errores[g.id]} sugerencia={miles(estimados[g.id])}
                    alCambiar={(t) => cambiar({ gastos: { ...e.gastos, [g.id]: t } })} />
                ))}
              </div>
            </Plegable>
            {!divisa && <Plegable titulo="Solo sé mi sueldo bruto"><CalculadoraNeto hoy={hoy} alUsar={(neto) => cambiar({ neto })} /></Plegable>}
          </section>
        </div>

        {ciudades.length > 0 && (
          <section className="asoma mt-12">
            <h2>Lo que necesitarías en cada ciudad</h2>
            <p className="mt-1.5 mb-4 text-tenue">Sueldo neto al mes para vivir igual que hoy. Elige una para ver el detalle.</p>
            <ul className="border-b border-linea">
              {ciudades.map((c) => (
                <li key={c.id} className="border-t border-linea">
                  <button type="button" aria-pressed={c.id === e.destino} onClick={() => elegir(c.id)}
                    className={`grid min-h-12 w-full grid-cols-[1fr_auto] items-baseline gap-x-6 px-3 py-2.5 text-left transition-colors duration-200 hover:bg-suave sm:grid-cols-[1fr_auto_250px] ${c.id === e.destino ? 'bg-suave text-verde' : ''}`}>
                    <strong>{c.nombre}</strong>
                    <strong className="num">{dinero(c.igual.valor, vista)}</strong>
                    <span className="col-span-2 text-[15px] text-tenue sm:col-span-1 sm:text-right"><Rango i={c.igual} m={vista} /></span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!divisa && e.destino === inicial.destino && children}

        <section className="asoma mt-12 grid gap-x-16 gap-y-8 text-tenue md:grid-cols-2 [&_h2]:text-tinta">
          <div>
            <h2 className="mb-3">Lo que debes tener en cuenta</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>No incluye agua, luz ni gas, tampoco visados, vuelos ni la mudanza.</li>
              <li>Son estimaciones: por eso damos rangos. Las cifras se muestran sin decimales, así que alguna suma puede variar en 1 o 2. El alquiler es lo que más puede variar.</li>
              {aqui && !pideAqui && !e.rentaAqui.trim() && <li>El alquiler de {aqui.zona ?? aqui.ciudad} es para un departamento de {METROS[e.perfil]}&nbsp;m², deducido de los precios de venta.</li>}
              {!divisa && <li>Los precios de comida, transporte y demás son del país entero, no de la ciudad.</li>}
              {!divisa && alla && !pideAlla && !e.rentaAlla.trim() && alla.unidad === 'vivienda' && <li>El alquiler de {alla.ciudad} es: {alla.mide.charAt(0).toLowerCase() + alla.mide.slice(1)} ({mesYAnio(alla.fechaDato)}).</li>}
              {!divisa && destino.pais === 'USA' && <li>En Estados Unidos el seguro médico puede costar mucho más que lo que refleja «Salud».</li>}
              {divisa && <li>Bancos y plataformas aplican su propio cambio. Este sirve para comparar, no para operar.</li>}
              <li>Tu sueldo no sale de este navegador ni se guarda, salvo que lo incluyas al compartir.</li>
            </ul>
          </div>
          <div>
            <h2 className="mb-3">De dónde salen los números</h2>
            <p>1 US$ = S/&nbsp;{(1 / USD!.valor).toFixed(3)}, al {fechaDe(USD!.fechaDato)}, y 1 € = S/&nbsp;{(1 / EUR!.valor).toFixed(3)}, al {fechaDe(EUR!.fechaDato)}.</p>
            <ul className="mt-2 space-y-1.5 text-[15px]">
              {fuentes.map((a) => <li key={a.id}><Fuente f={a.fuente} fecha={mesYAnio(a.fechaDato)} />.</li>)}
              <li><Fuente f="inei" />.</li>
              {!divisa && <li><Fuente f="bancoMundial" />.</li>}
              <li><Fuente f="frankfurter" />.</li>
            </ul>
          </div>
        </section>
      </main>
    </>
  )
}

function Plegable({ titulo, abierto, children }: { titulo: string; abierto?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)
  // Se abre si dentro hay un error; cerrarlo queda en manos de la persona.
  useEffect(() => { if (abierto && ref.current) ref.current.open = true }, [abierto])
  return (
    <details ref={ref} className="group mt-4 border-t border-linea pt-2">
      <summary className="flex min-h-11 items-center justify-between gap-3 font-semibold hover:text-verde [&::-webkit-details-marker]:hidden">
        {titulo}
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="shrink-0 group-open:rotate-180 motion-safe:transition-[rotate] motion-safe:duration-300"><path d="m2 5 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </summary>
      <div className="pt-2 pb-3">{children}</div>
    </details>
  )
}
