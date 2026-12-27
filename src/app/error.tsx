'use client'

export default function Fallo({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20">
      <h1 className="text-6xl text-rojo">Algo falló al calcular</h1>
      <p className="my-6 text-xl">Al volver a empezar se borrará lo que habías escrito.</p>
      <button type="button" onClick={reset} className="min-h-12 bg-tinta px-5 font-bold text-hoja">Volver a empezar</button>
    </main>
  )
}
