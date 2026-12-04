import { useEffect, useState } from 'react'
import { API_URL_STORAGE_KEY } from '../config'
import { normalizarApiUrl, resolverApi } from '../lib/apiUrl'
import { cargarConfigUrl } from '../lib/configJson'

function leer(): string | null {
  try {
    return localStorage.getItem(API_URL_STORAGE_KEY)
  } catch {
    return null
  }
}

export function useApiUrl() {
  const [guardada, setGuardada] = useState<string | null>(leer)
  const [config, setConfig] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const ctrl = new AbortController()
    void cargarConfigUrl(`${import.meta.env.BASE_URL}config.json`, ctrl.signal).then((u) => {
      if (ctrl.signal.aborted) return // desmontaje (o doble efecto de StrictMode)
      setConfig(u)
      setCargando(false)
    })
    return () => ctrl.abort()
  }, [])

  const { url: apiUrl, origen } = resolverApi(guardada, config, import.meta.env.VITE_API_URL)

  /** Guarda en localStorage; vacío lo borra y vuelve a config.json o a la variable de entorno. */
  const guardar = (raw: string) => {
    const limpia = normalizarApiUrl(raw)
    try {
      if (limpia) localStorage.setItem(API_URL_STORAGE_KEY, limpia)
      else localStorage.removeItem(API_URL_STORAGE_KEY)
    } catch {
      // sin localStorage: el valor sólo dura la sesión
    }
    setGuardada(limpia || null)
  }

  return { apiUrl, origen, cargando, guardar }
}
