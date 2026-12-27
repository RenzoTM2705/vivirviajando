import Link from 'next/link'

export default function NoEncontrada() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20">
      <h1 className="text-4xl">Esta página no existe</h1>
      <p className="my-5 text-lg">Puede que el enlace esté mal escrito.</p>
      <Link href="/" className="boton inline-block no-underline">Comparar mi sueldo</Link>
    </main>
  )
}
