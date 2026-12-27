import { useEffect, useState } from 'react'
import { enlaceDe } from './enlaces.ts'
import { dibujar } from './imagen.ts'
import type { Datos, Estado, Lado, Vista } from './modelo.ts'
import { preguntaDe, titularDe, titularSinImportes } from './titular.ts'

export function Compartir({ e, v, datos, destino, lados, moneda, fuentes }: {
  e: Estado
  v: Vista
  datos: Datos
  destino: string
  lados: Lado[]
  moneda: string
  fuentes: string[]
}) {
  const [con, setCon] = useState(false)
  const [aviso, setAviso] = useState('')
  const [url, setUrl] = useState('')
  const [puedeEnviar, setPuedeEnviar] = useState(false)
  useEffect(() => setPuedeEnviar(typeof navigator.share === 'function'), [])
  // Un aviso o un enlace viejo no puede quedar junto a datos nuevos.
  useEffect(() => { setAviso(''); setUrl('') }, [e, con])

  const direccion = () => location.origin + enlaceDe(e, datos, con)
  const conclusion = v.tipo === 'comparacion' && v.veredicto !== null
  const titulo = con ? titularDe(v, e, destino) : titularSinImportes(v, e, destino)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(direccion())
      setAviso('Enlace copiado.')
    } catch {
      setUrl(direccion())
      setAviso('El navegador no dejó copiarlo. Aquí lo tienes:')
    }
  }
  const enviar = async () => {
    try {
      await navigator.share({ title: con ? titulo : preguntaDe(e, destino), url: direccion() })
    } catch (x) {
      if (!(x instanceof DOMException && x.name === 'AbortError')) await copiar()
    }
  }
  const guardar = async () => {
    try {
      const desde = lados[0]!.nombre
      const quien = e.perfil === 'pareja' ? 'Para una pareja' : 'Para una persona'
      const blob = await dibujar({
        titulo, moneda, fuentes: con || conclusion ? fuentes : [], web: location.host, lados: con ? lados : [], necesario: v.tipo === 'comparacion' && !conclusion,
        subtitulo: `${quien} que vive en ${desde === 'tu ciudad' ? 'Perú' : desde}`,
      })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `vivirviajando-${enlaceDe(e, datos, false).split('#')[0]!.split('/').at(-1)}.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
      setAviso('Imagen guardada en tus descargas.')
    } catch {
      setAviso('No se pudo crear la imagen. Prueba a compartir el enlace.')
    }
  }
  const secundario = 'min-h-12 rounded-[10px] border border-verde px-5 py-2.5 font-semibold text-verde hover:bg-suave'
  return (
    <section className="asoma">
      <h2>Comparte el resultado</h2>
      <label className="mt-2 flex min-h-11 items-center gap-3">
        <input type="checkbox" checked={con} onChange={(ev) => setCon(ev.target.checked)} className="size-5 shrink-0" />
        Incluir mi sueldo y mis importes
      </label>
      <p className="mb-4 text-tenue">
        {con ? 'Quien reciba el enlace o la imagen verá tus importes.'
          : `Tu sueldo no se comparte. El enlace lleva ${e.modo === 'divisa' ? 'el lugar, el hogar y la moneda en que cobras' : `los lugares, el hogar${e.modo === 'oferta' ? ', que tienes una oferta' : ''} y la moneda elegida`}.${conclusion ? ' La imagen muestra la conclusión, sin cifras.' : ''}`}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copiar} className="boton">Copiar enlace</button>
        {puedeEnviar && <button type="button" onClick={enviar} className={secundario}>Enviar enlace</button>}
        <button type="button" onClick={guardar} className={secundario}>Guardar imagen</button>
      </div>
      <p role="status" className={aviso ? 'mt-3 font-semibold' : ''}>{aviso}</p>
      {url && <input aria-label="Enlace para compartir" readOnly value={url} onFocus={(ev) => ev.target.select()} className="control mt-2 px-3" />}
    </section>
  )
}
