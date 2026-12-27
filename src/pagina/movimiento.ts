import { useEffect, useRef, type RefObject } from 'react'

/** Hace entrar de nuevo un contenido cuando cambia lo que se compara. No lo desmonta: el foco se conserva. */
export function useTransicion(ref: RefObject<HTMLElement | null>, clave: string) {
  const antes = useRef(clave)
  useEffect(() => {
    if (antes.current === clave) return
    antes.current = clave
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ref.current?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16, 1, .3, 1)' })
  }, [ref, clave])
}
