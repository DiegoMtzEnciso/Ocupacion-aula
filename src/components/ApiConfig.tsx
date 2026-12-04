import { useEffect, useRef, useState, type FormEvent } from 'react'

interface Props {
  apiUrl: string
  onGuardar: (url: string) => void
}

export function ApiConfig({ apiUrl, onGuardar }: Props) {
  const [abierto, setAbierto] = useState(false)
  const [valor, setValor] = useState(apiUrl)
  const raiz = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) return
    const cerrar = (e: KeyboardEvent | MouseEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !raiz.current?.contains(e.target as Node)) setAbierto(false)
    }
    document.addEventListener('keydown', cerrar)
    document.addEventListener('mousedown', cerrar)
    return () => {
      document.removeEventListener('keydown', cerrar)
      document.removeEventListener('mousedown', cerrar)
    }
  }, [abierto])

  const alternar = () => {
    if (!abierto) setValor(apiUrl)
    setAbierto(!abierto)
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    onGuardar(valor)
    setAbierto(false)
  }

  return (
    <div className="oc-cfg" ref={raiz}>
      <button
        type="button"
        className="oc-cfg-btn"
        aria-label="Configurar URL de la API de IA"
        aria-expanded={abierto}
        onClick={alternar}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      </button>
      {abierto && (
        <form className="oc-cfg-panel" onSubmit={enviar}>
          <label htmlFor="api-url">URL de la API de IA</label>
          <input
            id="api-url"
            type="url"
            inputMode="url"
            placeholder="https://mi-api.ejemplo.com"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            autoFocus
          />
          <p className="oc-cfg-hint">Se guarda en este navegador y tiene prioridad sobre VITE_API_URL. Vacío = usar la variable de entorno.</p>
          <button type="submit" className="oc-cfg-save">Guardar</button>
        </form>
      )}
    </div>
  )
}
