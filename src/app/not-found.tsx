import Link from 'next/link'

export default function NoEncontrada() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20">
      <h1 className="text-6xl text-rojo">Esta página no existe</h1>
      <p className="my-6 text-xl">Puede que el enlace esté mal escrito.</p>
      <Link href="/" className="inline-block bg-tinta px-5 py-3 font-bold text-hoja no-underline">Comparar mi sueldo</Link>
    </main>
  )
}
