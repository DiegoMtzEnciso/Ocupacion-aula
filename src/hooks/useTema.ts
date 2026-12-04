import { useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { TEMA_STORAGE_KEY } from '../config'
import type { Tema } from '../types'

const de = () => document.documentElement

function aplicar(t: Tema) {
  de().setAttribute('data-oc-theme', t)
  try {
    localStorage.setItem(TEMA_STORAGE_KEY, t)
  } catch {
    // sin localStorage: el tema sólo dura la sesión
  }
}

/** El script inline de index.html ya fijó data-oc-theme antes del primer render. */
function inicial(): Tema {
  return de().getAttribute('data-oc-theme') === 'light' ? 'light' : 'dark'
}

/** Cambio de tema con la animación circular (View Transitions) del dashboard de Node-RED. */
export function useTema() {
  const [tema, setTema] = useState<Tema>(inicial)

  const alternar = (ev?: MouseEvent<HTMLElement>) => {
    const sig: Tema = tema === 'light' ? 'dark' : 'light'
    // flushSync: el DOM y las gráficas deben estar en el tema nuevo cuando termina el callback.
    const cambiar = () => {
      aplicar(sig)
      flushSync(() => setTema(sig))
    }
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!document.startViewTransition || reducir) {
      de().classList.add('oc-anim')
      cambiar()
      setTimeout(() => de().classList.remove('oc-anim'), 500)
      return
    }

    const b = ev?.currentTarget.getBoundingClientRect()
    const x = b ? b.left + b.width / 2 : window.innerWidth / 2
    const y = b ? b.top + b.height / 2 : 0
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const vt = document.startViewTransition(cambiar)
    void vt.ready.then(() => {
      const o: KeyframeAnimationOptions = { duration: 800, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both' }
      const nuevo = { ...o, pseudoElement: '::view-transition-new(root)' }
      const viejo = { ...o, pseudoElement: '::view-transition-old(root)' }
      de().animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, nuevo)
      de().animate({ filter: ['blur(14px) saturate(1.5)', 'blur(0px) saturate(1)'] }, nuevo)
      de().animate({ filter: ['blur(0px) saturate(1)', 'blur(12px) saturate(1.3)'], opacity: [1, 0.55] }, viejo)
    })
  }

  return { tema, alternar }
}
