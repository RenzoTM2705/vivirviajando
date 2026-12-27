'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { FUENTES } from '../datos/catalogo.ts'
import { METROS } from '../motor/costo.ts'
import { CampoImporte, Opciones } from './Campos.tsx'
import { Formulario } from './Formulario.tsx'
import { Mes, TablaGastos } from './Mes.tsx'
import {
  alquilerEstimado, calcular, cambiar as aplicar, explorar, gastosEstimados, GRUPOS, INICIAL, type Datos, type Estado, type Falta, type MonedaVista, type Vista,
} from './modelo.ts'
import { CalculadoraNeto } from './Neto.tsx'
import { aprox, fechaEnLima, fechaLarga, mesYAnio, redondo, simbolo } from './numeros.ts'

const MONEDAS: readonly (readonly [MonedaVista, string])[] = [['PEN', 'S/'], ['USD', 'US$'], ['EUR', '€']]
const miles = (n: number | null) => (n === null ? undefined : Math.round(n).toLocaleString('en-US'))
const Rango = ({ i, m }: { i: { min: number; max: number }; m: string }) => (
  <>entre <span className="num">{aprox(i.min, m)}</span> y <span className="num">{aprox(i.max, m)}</span></>
)

function Respuesta({ v, e, destino, titular }: { v: Vista; e: Estado; destino: string; titular: React.Ref<HTMLHeadingElement> }) {
  const m = e.moneda
  let titulo: string
  let texto: React.ReactNode
  if (v.tipo === 'incompleto') {
    const FALTA: Record<Falta, string> = {
      neto: 'Escribe tu sueldo', netoDivisa: 'Escribe tu sueldo', rentaAqui: 'Escribe tu alquiler de hoy', rentaAlla: `Escribe el alquiler en ${destino}`, gastos: 'No queda ningún gasto que cubrir',
    }
    titulo = v.falta ? FALTA[v.falta] : 'Revisa lo que está marcado'
    texto = v.falta === 'gastos' ? `Con el alquiler de ${destino} y los demás gastos en cero no hay nada que comparar. Cambia alguno en «Pon tus números».`
      : v.falta?.startsWith('renta')
      ? 'Es el gasto que más cambia el resultado y no tenemos un dato reciente de ese lugar. Con ese dato calculamos lo demás.'
      : 'En cuanto esté, verás aquí el resultado.'
  } else if (v.tipo === 'divisa') {
    const nombre = e.monedaCobro === 'USD' ? 'el dólar' : 'el euro'
    const q = v.aqui.queda
    titulo = q.valor < 0 ? 'Ese sueldo no cubre tus gastos' : `Te quedarían ${aprox(q.valor, 'PEN')} al mes`
    texto = Number.isFinite(v.minimo.valor) ? (
      <>Tu sueldo cubre los gastos estimados mientras {nombre} valga al menos <strong className="num">S/&nbsp;{v.minimo.valor.toFixed(2)}</strong>
        {v.minimo.max - v.minimo.min > 0.005 && Number.isFinite(v.minimo.max) && <>, entre {v.minimo.min.toFixed(2)} y {v.minimo.max.toFixed(2)} según el alquiler real</>}. Hoy vale {v.cambio.toFixed(2)}.
        {v.minimo.max === Infinity && ' Si tu alquiler es más alto que el estimado, podría no alcanzar a ningún cambio.'}</>
    ) : <>El sueldo no llega ni para el alquiler, valga lo que valga {nombre}.</>
  } else {
    const donde = v.alla.nombre
    titulo =
      v.veredicto === 'mejor' ? `Vivirías mejor en ${donde}` :
      v.veredicto === 'quiza-mejor' ? `Quizá vivas mejor en ${donde}` :
      v.veredicto === 'quiza-peor' ? `Quizá vivas peor en ${donde}` :
      v.veredicto === 'parecido' ? `Vivirías muy parecido en ${donde}` :
      v.veredicto === 'peor' ? `Vivirías peor en ${donde}` :
      v.veredicto === 'no-cubre' ? `Ese sueldo no cubre tus gastos en ${donde}` :
      `Necesitas ${aprox(v.igual.valor, m)} al mes en ${donde}`
    const cifra = (
      <><strong className="num">{aprox(v.igual.valor, m)}</strong>{v.igualLocal.moneda !== m && <span className="num"> ({aprox(v.igualLocal.valor, v.igualLocal.moneda)})</span>} netos al mes, <Rango i={v.igual} m={m} /></>
    )
    const c = v.mayorCambio
    texto = (
      <>
        {v.hoyFalta
          ? <>Hoy tu sueldo {v.veredicto === 'no-cubre' ? 'tampoco' : 'no'} cubre los gastos estimados en {v.aqui.nombre}. Solo para cubrirlos en {donde} harían falta {cifra}.</>
          : v.veredicto === null
            ? <>Con ese sueldo neto{v.igualLocal.moneda !== m && <> (<span className="num">{aprox(v.igualLocal.valor, v.igualLocal.moneda)}</span>)</>} vivirías igual que en {v.aqui.nombre}. Es una estimación: puede estar <Rango i={v.igual} m={m} />.</>
            : <>Para vivir igual que en {v.aqui.nombre} harían falta {cifra}.</>}{' '}
        {v.veredicto?.startsWith('quiza') && 'La oferta cae dentro del margen de la estimación: con tu alquiler real lo sabrás mejor. '}
        {redondo(c.diferencia) !== 0 && <>Lo que más cambia: {c.nombre.toLowerCase()}, <span className="num">{aprox(Math.abs(c.diferencia), m)}</span> {c.diferencia < 0 ? 'menos' : 'más'}.</>}
        {e.modo === 'oferta' && v.veredicto === null && <strong className="mt-2 block">Escribe la oferta para saber si te conviene.</strong>}
      </>
    )
  }
  return (
    <div className="my-6 grid grid-cols-1 items-end gap-x-12 gap-y-4 md:my-8 md:grid-cols-[1.15fr_1fr]">
      <Anuncio texto={titulo} />
      <h1 ref={titular} tabIndex={-1} className="scroll-mt-6 text-[clamp(44px,6.4vw,84px)] leading-[.92] tracking-[-.01em] text-rojo">{titulo}</h1>
      <p className="max-w-[52ch] text-xl">{texto}</p>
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

export function Comparador({ datos, hoyInicial }: { datos: Datos; hoyInicial: string }) {
  const [e, setE] = useState<Estado>(INICIAL)
  const [hoy, setHoy] = useState(hoyInicial)
  // La página puede llevar horas generada: la fecha buena es la de ahora.
  useEffect(() => setHoy(fechaEnLima()), [])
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
  const elegir = (id: string) => {
    cambiar({ destino: id })
    // El detalle queda arriba, fuera de la vista en un teléfono.
    titular.current?.focus({ preventScroll: true })
    titular.current?.scrollIntoView()
  }
  const vista = divisa ? 'PEN' : e.moneda
  const { USD, EUR } = datos.cambio.tasas
  const fechaDe = (f: string) => fechaLarga(f > hoy ? hoy : f)
  // Se cita cada fuente de alquiler cuyos datos se ven, también los de la lista de ciudades.
  const visibles = new Set([!pideAqui && e.origen, !divisa && !pideAlla && e.destino, ...ciudades.map((c) => c.id)])
  const fuentes = [...new Map(datos.alquileres.filter((a) => visibles.has(a.id)).map((a) => [a.fuente + a.fechaDato, a])).values()]

  return (
    <div className="mx-auto max-w-310 px-4 sm:px-8">
      <header className="flex items-center justify-between py-4">
        <p className="font-titular text-[34px] leading-none font-black text-rojo">me-mudo</p>
        {!divisa && (
          <Opciones nombre="moneda" leyenda="Moneda en la que se muestran los importes" opciones={MONEDAS} valor={e.moneda} alCambiar={(moneda) => cambiar({ moneda })}
            opcion="min-w-12 bg-hoja px-3 outline-tinta" activa="bg-tinta! text-hoja" />
        )}
      </header>
      <main>
        <Formulario {...{ e, datos, errores: v.errores, cambiar, destino, pideAqui, pideAlla, vencidas }} />
        <Respuesta v={v} e={e} destino={destino.nombre} titular={titular} />

        {v.tipo === 'comparacion' && (
          <>
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-7">
              <Mes lado={v.aqui} moneda={vista} rotulo="Sueldo de hoy" />
              <Mes lado={v.alla} moneda={vista} rotulo={v.veredicto === null ? 'Sueldo necesario' : 'Oferta'} />
            </div>
            {v.veredicto !== 'no-cubre' && v.veredicto !== 'peor' && v.veredicto !== 'quiza-peor' && !v.hoyFalta && v.alla.libres.valor < v.aqui.libres.valor - 0.5 && (
              <p className="mt-4 max-w-[75ch]">Que queden menos días no significa vivir peor: contamos si pagas los mismos gastos y si lo que sobra compra al menos lo mismo que hoy.</p>
            )}
            <TablaGastos lados={[v.aqui, v.alla]} moneda={vista} />
          </>
        )}

        {v.tipo === 'divisa' && (
          <>
          <div className="grid grid-cols-1 items-start gap-x-7 md:grid-cols-2">
            <Mes lado={v.aqui} moneda="PEN" rotulo={e.alquilerEnDivisa ? 'Tu sueldo equivale a' : 'Recibes en soles'} />
            <div className="max-md:mt-7">
              <table className="w-full border-collapse bg-hoja">
                <caption className="bg-cielo pb-3 text-left font-titular text-[32px] leading-none font-black">Si cambia {e.monedaCobro === 'USD' ? 'el dólar' : 'el euro'}</caption>
                <thead><tr className="text-right"><th scope="col" className="px-3 py-2.5 text-left">Variación</th><th scope="col" className="px-3">Valdría</th><th scope="col" className="px-3">Te quedaría</th></tr></thead>
                <tbody>
                  {v.escenarios.map((s) => (
                    <tr key={s.variacion} className={`border-t-[1.5px] border-tinta/25 text-right ${s.variacion === 0 ? 'bg-amarillo font-bold' : ''}`}>
                      <th scope="row" className="px-3 py-2.5 text-left">{s.variacion === 0 ? 'Hoy' : `${s.variacion < 0 ? 'Baja' : 'Sube'} ${Math.abs(s.variacion * 100).toFixed(0)}\u00a0%`}</th>
                      <td className="num px-3">S/&nbsp;{s.cambio.toFixed(2)}</td>
                      <td className="num px-3">{aprox(s.queda.valor, 'PEN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <TablaGastos lados={[v.aqui]} moneda="PEN" />
          </>
        )}

        {ciudades.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[32px]">Lo que necesitarías en cada ciudad</h2>
            <p className="mt-1.5 mb-3">Sueldo neto al mes para vivir igual que hoy, de menor a mayor. Elige una para ver el detalle.</p>
            <ul className="bg-hoja">
              {ciudades.map((c) => (
                <li key={c.id} className="border-t-[1.5px] border-tinta/25 first:border-0">
                  <button type="button" aria-pressed={c.id === e.destino} onClick={() => elegir(c.id)}
                    className={`grid min-h-12 w-full grid-cols-[1fr_auto] items-baseline gap-x-6 px-3 py-2.5 text-left hover:bg-amarillo sm:grid-cols-[1fr_auto_250px] sm:px-4.5 ${c.id === e.destino ? 'bg-tinta text-hoja hover:bg-tinta' : ''}`}>
                    <strong>{c.nombre}</strong>
                    <strong className="num">{aprox(c.igual.valor, vista)}</strong>
                    <span className="col-span-2 text-[15px] sm:col-span-1 sm:text-right"><Rango i={c.igual} m={vista} /></span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="claro mt-10">
          <h2 className="text-[32px]">Pon tus números</h2>
          <p className="mt-1.5 mb-4 max-w-[70ch]">Partimos del gasto promedio en Lima según el INEI, adaptado a {e.perfil === 'pareja' ? 'una pareja' : 'una persona que vive sola'} y sin educación. Si algo no se parece a tu vida, corrígelo; lo que dejes vacío seguirá estimado.</p>
          <div className="grid grid-cols-2 items-end gap-x-4 gap-y-4 md:grid-cols-4">
            {!pideAqui && <CampoImporte id="rentaAqui" rotulo="Tu alquiler de hoy" unidad="S/" valor={e.rentaAqui} error={v.errores.rentaAqui} alCambiar={(rentaAqui) => cambiar({ rentaAqui })} sugerencia={miles(sugeridoAqui)} />}
            {!divisa && !pideAlla && <CampoImporte id="rentaAlla" rotulo={`Alquiler en ${destino.nombre}`} unidad={simbolo(destino.moneda)} valor={e.rentaAlla} error={v.errores.rentaAlla} alCambiar={(rentaAlla) => cambiar({ rentaAlla })} sugerencia={miles(sugeridoAlla)} />}
            {GRUPOS.map((g) => (
              <CampoImporte key={g.id} id={g.id} rotulo={`${g.nombre} hoy`} unidad="S/" valor={e.gastos[g.id]} error={v.errores[g.id]} sugerencia={miles(estimados[g.id])}
                alCambiar={(t) => cambiar({ gastos: { ...e.gastos, [g.id]: t } })} />
            ))}
          </div>
          {!divisa && (
            <details className="mt-6 bg-hoja px-4 py-3">
              <summary className="min-h-8 font-bold">Solo sé mi sueldo bruto</summary>
              <div className="pt-3 pb-1 [&_.control]:border-2 [&_.control]:border-tinta"><CalculadoraNeto hoy={hoy} alUsar={(neto) => cambiar({ neto })} /></div>
            </details>
          )}
        </section>

        <section className="mt-10 grid gap-x-12 gap-y-6 pb-4 md:grid-cols-2">
          <div>
            <h2 className="mb-2 text-[32px]">Lo que debes tener en cuenta</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>No incluye agua, luz ni gas, tampoco visados, vuelos ni la mudanza.</li>
              <li>Son estimaciones: por eso damos rangos. El alquiler es lo que más puede variar.</li>
              {aqui && !pideAqui && !e.rentaAqui.trim() && <li>El alquiler de {aqui.zona ?? aqui.ciudad} es para un departamento de {METROS[e.perfil]}&nbsp;m², deducido de los precios de venta.</li>}
              {!divisa && <li>Los precios de comida, transporte y demás son del país entero, no de la ciudad.</li>}
              {!divisa && alla && !pideAlla && !e.rentaAlla.trim() && alla.unidad === 'vivienda' && <li>El alquiler de {alla.ciudad} es: {alla.mide.charAt(0).toLowerCase() + alla.mide.slice(1)} ({mesYAnio(alla.fechaDato)}).</li>}
              {!divisa && destino.pais === 'USA' && <li>En Estados Unidos el seguro médico puede costar mucho más que lo que refleja «Salud».</li>}
              {divisa && <li>Bancos y plataformas aplican su propio cambio. Este sirve para comparar, no para operar.</li>}
              <li>Tu sueldo no sale de este navegador ni se guarda.</li>
            </ul>
          </div>
          <div>
            <h2 className="mb-2 text-[32px]">De dónde salen los números</h2>
            <p>1 US$ = S/&nbsp;{(1 / USD!.valor).toFixed(2)}, al {fechaDe(USD!.fechaDato)}, y 1 € = S/&nbsp;{(1 / EUR!.valor).toFixed(2)}, al {fechaDe(EUR!.fechaDato)}.</p>
            <ul className="mt-2 space-y-1.5 text-[15px]">
              {fuentes.map((a) => <li key={a.id}><Fuente f={a.fuente} fecha={mesYAnio(a.fechaDato)} />.</li>)}
              <li><Fuente f="inei" />.</li>
              {!divisa && <li><Fuente f="bancoMundial" />.</li>}
              <li><Fuente f="frankfurter" />.</li>
            </ul>
          </div>
        </section>
      </main>
      <footer className="mt-6 border-t-2 border-tinta py-5">
        <p>me-mudo hace cuentas; no recomienda mudarse ni sustituye a un asesor.</p>
      </footer>
    </div>
  )
}

function Fuente({ f, fecha }: { f: string; fecha?: string }) {
  const x = FUENTES[f as keyof typeof FUENTES]
  // La licencia de Canadá pide la fecha dentro de su frase; en las demás va al final.
  const texto = x.atribucion.includes('{fecha}') ? x.atribucion.replace('{fecha}', fecha ?? '') : [x.atribucion, fecha].filter(Boolean).join(', ')
  return <a href={x.url} target="_blank" rel="noreferrer">{texto}<span className="sr-only"> (se abre en otra pestaña)</span></a>
}
