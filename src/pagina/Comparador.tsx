'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { METROS } from '../motor/costo.ts'
import { CampoImporte, Opciones } from './Campos.tsx'
import { Formulario } from './Formulario.tsx'
import { Compartir } from './Compartir.tsx'
import { leerEnlace } from './enlaces.ts'
import { atribucion, Fuente } from './Fuente.tsx'
import { Gastos } from './Gastos.tsx'
import { MisGastos } from './MisGastos.tsx'
import {
  alquilerEstimado, calcular, cambiar as aplicar, explorar, gastosEstimados, INICIAL, type Datos, type Estado, type Lado, type Modo, type MonedaVista, type Vista,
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
const Rango = ({ i, m, mayuscula }: { i: { min: number; max: number }; m: string; mayuscula?: boolean }) => (
  <>{mayuscula ? 'Entre' : 'entre'} <span className="num">{dinero(i.min, m)}</span> y <span className="num">{dinero(i.max, m)}</span></>
)

function Respuesta({ v, e, destino, titular }: { v: Vista; e: Estado; destino: string; titular: React.Ref<HTMLHeadingElement> }) {
  const m = e.moneda
  const titulo = titularDe(v, e, destino)
  let texto: React.ReactNode
  if (v.tipo === 'incompleto') {
    texto = v.falta === 'gastos' ? 'Todos los gastos están en cero.' : v.falta ? 'Con ese dato calculamos el resto.' : null
  } else if (v.tipo === 'divisa') {
    const nombre = e.monedaCobro === 'USD' ? 'El dólar' : 'El euro'
    texto = Number.isFinite(v.minimo.valor) ? (
      <>{nombre} está a <strong className="num">S/&nbsp;{v.cambio.toFixed(3)}</strong>.{v.minimo.valor > 0 && <> Te alcanza si no baja de <strong className="num">S/&nbsp;{v.minimo.valor.toFixed(3)}</strong></>}
        {v.minimo.max - v.minimo.min > 0.0005 && Number.isFinite(v.minimo.max) && <> (entre {v.minimo.min.toFixed(3)} y {v.minimo.max.toFixed(3)} según tu alquiler)</>}{v.minimo.valor > 0 && '.'}
        {v.minimo.max === Infinity && ' Con un alquiler más alto podría no alcanzar.'}</>
    ) : <>No cubre ni lo que pagas en {e.monedaCobro === 'USD' ? 'dólares' : 'euros'}.</>
  } else {
    texto = (
      <>
        {v.veredicto === null ? <Rango i={v.igual} m={m} mayuscula />
          : <>{v.hoyFalta ? 'Para cubrir los gastos' : 'Para vivir igual'}: <strong className="num">{dinero(v.igual.valor, m)}</strong>, <Rango i={v.igual} m={m} /></>}
        {v.veredicto === null && v.hoyFalta && ', solo para cubrir los gastos'}.
        {v.veredicto?.startsWith('quiza') && ' Está dentro del margen de error.'}
        {e.modo === 'oferta' && v.veredicto === null && <strong className="mt-1 block">Escribe la oferta para comparar.</strong>}
      </>
    )
  }
  return (
    <div>
      <Anuncio texto={titulo} />
      <h1 ref={titular} tabIndex={-1} className="scroll-mt-10 text-[clamp(28px,3.4vw,42px)] outline-none">{titulo}</h1>
      {texto && <p className="mt-2 text-lg">{texto}</p>}
    </div>
  )
}

/** Sueldo menos gastos, un lugar por columna. La letra se ajusta a la columna para no partir ninguna cifra. */
function Cuentas({ lados, moneda, sueldo, necesario }: { lados: Lado[]; moneda: string; sueldo: string; necesario: boolean }) {
  const letra = (maximo: number, textos: string[]) => ({
    fontSize: `clamp(10px, (${78 / lados.length}cqi - 12px) / ${(Math.max(...textos.map((t) => t.length)) * 0.64).toFixed(2)}, ${maximo}px)`,
  })
  const cifras = letra(16, lados.flatMap((l) => [dinero(l.neto, moneda), dinero(-l.total, moneda)]))
  const notas = letra(15, lados.flatMap((l) => [dinero(l.netoLocal.valor, l.netoLocal.moneda), dinero(l.queda.min, moneda), dinero(l.queda.max, moneda)]))
  const resto = letra(26, lados.map((l) => dinero(l.queda.valor, moneda)))
  const celda = 'num py-2.5 pl-3 text-right align-top'
  const fila = 'border-t border-verde/30'
  const nota = 'block font-normal text-tenue'
  return (
    <div className="@container mt-5">
    <table className="w-full table-fixed border-collapse">
      <thead>
        <tr className="align-bottom">
          <th className="w-[22%]"><span className="sr-only">Al mes</span></th>
          {lados.map((l, i) => <th key={i} scope="col" className="pb-2 pl-3 text-right font-semibold first-letter:uppercase">{l.nombre}</th>)}
        </tr>
      </thead>
      <tbody>
        <tr className={fila}>
          <th scope="row" className="py-2.5 text-left align-top font-normal">{sueldo}</th>
          {lados.map((l, i) => (
            <td key={i} className={celda} style={cifras}>{dinero(l.neto, moneda)}{necesario && i === 1 && <span className={`${nota} text-[15px]`}>necesario</span>}{l.netoLocal.moneda !== moneda && <span className={nota} style={notas}>{dinero(l.netoLocal.valor, l.netoLocal.moneda)}</span>}</td>
          ))}
        </tr>
        <tr className={fila}>
          <th scope="row" className="py-2.5 text-left align-top font-normal">Gastos</th>
          {lados.map((l, i) => <td key={i} className={celda} style={cifras}>{dinero(-l.total, moneda)}</td>)}
        </tr>
        <tr className={`${fila} font-bold`}>
          <th scope="row" className="py-2.5 text-left align-top">Te queda</th>
          {lados.map(({ queda }, i) => (
            <td key={i} className={`${celda} leading-tight ${Math.round(queda.valor) < 0 ? 'text-error' : ''}`} style={resto}>
              {dinero(queda.valor, moneda)}
              {queda.max - queda.min > 1 && <span className={`${nota} mt-1`} style={notas}>{dinero(queda.min, moneda)} a {dinero(queda.max, moneda)}</span>}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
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
  const enDivisa = e.alquilerEnDivisa || e.fijos.some((x) => x.moneda === e.monedaCobro && x.monto.trim())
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
              {lados.length > 0 && <Cuentas lados={lados} moneda={vista} sueldo={divisa && enDivisa ? 'Equivale a' : divisa ? 'Recibes' : 'Sueldo'} necesario={v.tipo === 'comparacion' && v.veredicto === null} />}
              {v.tipo === 'comparacion' && v.alla.queda.valor >= 0 && v.alla.queda.valor < v.aqui.queda.valor && (v.veredicto === null || v.veredicto === 'mejor' || v.veredicto === 'parecido') && (
                <p className="mt-3">Sobra menos, pero en {v.alla.nombre} rinde al menos igual.</p>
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
            <h2>Tus gastos</h2>
            <div className="mt-3 space-y-4 empty:hidden">
              {!pideAqui && <CampoImporte id="rentaAqui" rotulo="Tu alquiler de hoy" unidad="S/" valor={e.rentaAqui} error={v.errores.rentaAqui} alCambiar={(rentaAqui) => cambiar({ rentaAqui })} sugerencia={miles(sugeridoAqui)} />}
              {!divisa && !pideAlla && <CampoImporte id="rentaAlla" rotulo={`Alquiler en ${destino.nombre}`} unidad={simbolo(destino.moneda)} valor={e.rentaAlla} error={v.errores.rentaAlla} alCambiar={(rentaAlla) => cambiar({ rentaAlla })} sugerencia={miles(sugeridoAlla)} />}
            </div>
            <MisGastos e={e} errores={v.errores} sugeridos={estimados} cambiar={cambiar} />
            {!divisa && <Plegable titulo="Solo sé mi sueldo bruto"><CalculadoraNeto hoy={hoy} alUsar={(neto) => cambiar({ neto })} /></Plegable>}
          </section>
        </div>

        {ciudades.length > 0 && (
          <section className="asoma mt-12">
            <h2>Lo que necesitarías en cada ciudad</h2>
            <p className="mt-1.5 mb-4 text-tenue">Neto al mes, para vivir igual que hoy.</p>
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
            <h2 className="mb-3">Ten en cuenta</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>No incluye agua, luz, gas, visados, vuelos ni mudanza.</li>
              <li>Son estimaciones, sin decimales: alguna suma puede variar en 1 o 2.</li>
              {aqui && !pideAqui && !e.rentaAqui.trim() && <li>El alquiler de {aqui.zona ?? aqui.ciudad} es para un departamento de {METROS[e.perfil]}&nbsp;m², deducido de los precios de venta.</li>}
              {!divisa && <li>Salvo el alquiler, los precios son del país, no de la ciudad.</li>}
              {!divisa && alla && !pideAlla && !e.rentaAlla.trim() && alla.unidad === 'vivienda' && <li>El alquiler de {alla.ciudad} es: {alla.mide.charAt(0).toLowerCase() + alla.mide.slice(1)} ({mesYAnio(alla.fechaDato)}).</li>}
              {!divisa && destino.pais === 'USA' && <li>En Estados Unidos el seguro médico puede costar mucho más que lo que refleja «Salud».</li>}
              {divisa && <li>Tu banco aplicará otro cambio.</li>}
              <li>Tu sueldo no sale de este navegador, salvo que lo incluyas al compartir.</li>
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
