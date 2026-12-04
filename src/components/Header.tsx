import type { MouseEvent } from 'react'
import { ApiConfig } from './ApiConfig'

interface Props {
  conectado: boolean
  onAlternarTema: (ev: MouseEvent<HTMLButtonElement>) => void
  apiUrl: string
  onGuardarApiUrl: (url: string) => void
}

export function Header({ conectado, onAlternarTema, apiUrl, onGuardarApiUrl }: Props) {
  return (
    <header className="oc-h">
      <div className="oc-h-brand">
        <div className="oc-logo">
          <svg viewBox="0 0 24 24">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <div className="oc-h-title">
          <h1>Monitoreo de Ocupación · Aula 1</h1>
          <p>IoT y Cómputo Cognitivo — UCOL</p>
        </div>
      </div>
      <div className="oc-h-right">
        <span className={`oc-live${conectado ? '' : ' off'}`} role="status">
          <i />
          {conectado ? 'MQTT · Live Telemetry' : 'Desconectado'}
        </span>
        <ApiConfig apiUrl={apiUrl} onGuardar={onGuardarApiUrl} />
        <button
          type="button"
          className="oc-theme"
          onClick={onAlternarTema}
          aria-label="Cambiar entre tema claro y oscuro"
          title="Cambiar tema"
        >
          <span className="oc-theme-knob" />
          <svg className="oc-sun" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
          <svg className="oc-moon" viewBox="0 0 24 24">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
        </button>
        <div className="oc-author">
          <div className="oc-avatar">DM</div>
          <span>Diego Martinez</span>
        </div>
      </div>
    </header>
  )
}
