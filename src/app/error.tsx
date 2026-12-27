'use client'

export default function Fallo({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20">
      <h1 className="text-4xl">Algo falló al calcular</h1>
      <p className="my-5 text-lg">Al volver a empezar se borrará lo que habías escrito.</p>
      <button type="button" onClick={reset} className="boton">Volver a empezar</button>
    </main>
  )
}
