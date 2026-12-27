import type { Datos, Errores, Estado, Modo } from './modelo.ts'
import { NETO_EJEMPLO } from './modelo.ts'
import { CampoImporte, Opciones, Selector } from './Campos.tsx'
import { simbolo } from './numeros.ts'

type Props = {
  e: Estado
  datos: Datos
  errores: Errores
  cambiar: (c: Partial<Estado>) => void
  destino: { nombre: string; moneda: string; pais: string }
  /** El alquiler no se puede estimar: se pide aquí mismo. */
  pideAqui: boolean
  pideAlla: boolean
  vencidas: Set<string>
}

const MODOS: readonly (readonly [Modo, string])[] = [
  ['explorar', 'Quiero explorar'], ['oferta', 'Tengo una oferta'], ['divisa', 'Cobro en dólares o euros'],
]
/** Solo los países cuya calculadora oficial comprobamos. */
const IMPUESTOS: Record<string, readonly [string, string]> = {
  ESP: ['Agencia Tributaria', 'https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml'],
  USA: ['IRS', 'https://www.irs.gov/individuals/tax-withholding-estimator'],
  CAN: ['Canada Revenue Agency', 'https://www.canada.ca/en/revenue-agency/services/e-services/digital-services-businesses/payroll-deductions-online-calculator.html'],
}
const porNombre = (a: { nombre: string }, b: { nombre: string }) => a.nombre.localeCompare(b.nombre, 'es')

export function Formulario({ e, datos, errores, cambiar, destino, pideAqui, pideAlla, vencidas }: Props) {
  const distritos = datos.alquileres.filter((a) => a.pais === 'PER').map((a) => ({ id: a.id, nombre: a.zona ?? a.ciudad })).sort(porNombre)
  const ciudades = datos.alquileres.filter((a) => a.pais !== 'PER').map((a) => ({ id: a.id, nombre: a.ciudad, pais: a.pais })).sort(porNombre)
  const conCiudad = new Set(ciudades.map((c) => c.pais))
  const paises = datos.paises.filter((p) => p.codigo !== 'PER').sort(porNombre)
  const oficial = IMPUESTOS[destino.pais]
  const divisa = e.modo === 'divisa'
  const campo = 'min-w-0 col-span-2 md:col-span-1'
  return (
    <form onSubmit={(ev) => ev.preventDefault()} className="-mx-4 bg-tinta text-hoja sm:mx-0" aria-label="Tu situación">
      <Opciones
        nombre="modo" leyenda="¿Qué quieres saber?" opciones={MODOS} valor={e.modo} alCambiar={(modo) => cambiar({ modo })}
        className="*:flex-1" opcion="bg-hoja px-2 py-2.5 text-tinta border-b-2 border-tinta outline-amarillo sm:px-4" activa="bg-tinta! text-hoja!"
      />
      <div className="grid grid-cols-2 items-start gap-x-4 gap-y-3.5 px-4 pt-4 pb-5 sm:px-5.5 md:grid-cols-4">
        <Selector id="origen" rotulo="Vives en" valor={e.origen} alCambiar={(origen) => cambiar({ origen })} className="min-w-0">
          <optgroup label="Lima">{distritos.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</optgroup>
          <option value="otro">Otro lugar de Perú</option>
        </Selector>
        <Selector id="perfil" rotulo="Hogar" valor={e.perfil} alCambiar={(v) => cambiar({ perfil: v as Estado['perfil'] })} className="min-w-0">
          <option value="sola">Una persona</option>
          <option value="pareja">Una pareja</option>
        </Selector>
        {divisa ? (
          <>
            <Selector id="monedaCobro" rotulo="Cobras en" valor={e.monedaCobro} alCambiar={(v) => cambiar({ monedaCobro: v as Estado['monedaCobro'] })} className="min-w-0">
              <option value="USD">Dólares</option>
              <option value="EUR">Euros</option>
            </Selector>
            <CampoImporte id="netoDivisa" rotulo="Neto al mes" unidad={simbolo(e.monedaCobro)} valor={e.netoDivisa} error={errores.netoDivisa} alCambiar={(netoDivisa) => cambiar({ netoDivisa })} className="min-w-0" />
            <CampoImporte id="comision" rotulo="Lo que pierdes al cambiar" unidad="%" valor={e.comision} error={errores.comision} alCambiar={(comision) => cambiar({ comision })}
              ayuda="Comisión y diferencia con el cambio oficial. El 2 % es un ejemplo." className={campo} />
            <label className={`${campo} flex min-h-12 items-center gap-3 md:col-span-2 md:mt-6`}>
              <input type="checkbox" checked={e.alquilerEnDivisa} onChange={(ev) => cambiar({ alquilerEnDivisa: ev.target.checked })} className="size-6 shrink-0 accent-amarillo outline-amarillo" />
              Pago el alquiler en {e.monedaCobro === 'USD' ? 'dólares' : 'euros'}
            </label>
          </>
        ) : (
          <>
            <CampoImporte id="neto" rotulo={e.perfil === 'pareja' ? 'Sueldo neto al mes entre los dos' : 'Sueldo neto al mes'} unidad="S/" valor={e.neto} error={errores.neto} alCambiar={(neto) => cambiar({ neto })}
              ayuda={e.neto === NETO_EJEMPLO ? 'Es un ejemplo: pon el tuyo, con las gratificaciones repartidas en el año.' : 'Con las gratificaciones repartidas en el año.'} className={campo} />
            <Selector id="destino" rotulo="Te irías a" valor={e.destino} alCambiar={(v) => cambiar({ destino: v })} className={campo}>
              <optgroup label="Ciudades con alquiler estimado">{ciudades.map((x) => <option key={x.id} value={x.id}>{x.nombre}{vencidas.has(x.id) ? ' (escribe el alquiler)' : ''}</option>)}</optgroup>
              <optgroup label="Países: tú escribes el alquiler">
                {paises.map((p) => <option key={p.codigo} value={`pais/${p.codigo}`}>{p.nombre}{conCiudad.has(p.codigo) ? ' (otra ciudad)' : ''}</option>)}
              </optgroup>
            </Selector>
            {e.modo === 'oferta' && (
              <>
                <CampoImporte id="oferta" rotulo="Oferta neta al mes" unidad={simbolo(destino.moneda)} valor={e.oferta} error={errores.oferta} alCambiar={(oferta) => cambiar({ oferta })}
                  ayuda={<>Después de impuestos.{oficial && <> Para calcularlos, la web oficial: <a href={oficial[1]} target="_blank" rel="noreferrer" className="outline-amarillo">{oficial[0]}<span className="sr-only"> (se abre en otra pestaña)</span></a>.</>}</>} className={`${campo} md:col-span-2`} />
                <Selector id="pagas" rotulo="Pagas al año" valor={e.pagas} alCambiar={(v) => cambiar({ pagas: v as Estado['pagas'] })} className={campo}>
                  <option value="12">12</option><option value="13">13</option><option value="14">14</option>
                </Selector>
              </>
            )}
          </>
        )}
        {pideAqui && <CampoImporte id="rentaAqui" rotulo="Tu alquiler de hoy" unidad="S/" valor={e.rentaAqui} error={errores.rentaAqui} alCambiar={(rentaAqui) => cambiar({ rentaAqui })} ayuda="No tenemos un dato reciente de ese lugar. Pon 0 si no pagas." className={`${campo} md:col-span-2`} />}
        {pideAlla && <CampoImporte id="rentaAlla" rotulo={`Alquiler al mes en ${destino.nombre}`} unidad={simbolo(destino.moneda)} valor={e.rentaAlla} error={errores.rentaAlla} alCambiar={(rentaAlla) => cambiar({ rentaAlla })} ayuda="No tenemos un dato reciente de ese lugar. Búscalo en un portal de anuncios." className={`${campo} md:col-span-2`} />}
      </div>
    </form>
  )
}
