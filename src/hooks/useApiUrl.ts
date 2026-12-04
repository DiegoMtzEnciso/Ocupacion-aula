import { useState } from 'react'
import { API_URL_STORAGE_KEY } from '../config'
import { normalizarApiUrl, resolverApiUrl } from '../lib/apiUrl'

function leer(): string | null {
  try {
    return localStorage.getItem(API_URL_STORAGE_KEY)
  } catch {
    return null
  }
}

export function useApiUrl() {
  const [apiUrl, setApiUrl] = useState(() => resolverApiUrl(leer(), import.meta.env.VITE_API_URL))

  /** Guarda en localStorage; vacío borra el valor y vuelve a la variable de entorno. */
  const guardar = (raw: string) => {
    const limpia = normalizarApiUrl(raw)
    try {
      if (limpia) localStorage.setItem(API_URL_STORAGE_KEY, limpia)
      else localStorage.removeItem(API_URL_STORAGE_KEY)
    } catch {
      // sin localStorage: el valor sólo dura la sesión
    }
    setApiUrl(resolverApiUrl(limpia, import.meta.env.VITE_API_URL))
  }

  return { apiUrl, guardar }
}
