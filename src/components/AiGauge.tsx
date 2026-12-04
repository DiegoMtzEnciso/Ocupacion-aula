import type { Resultado } from '../types'

interface Props {
  resultado: Resultado
  /** Texto de ayuda (sin URL, contenido mixto, URL guardada caída...). */
  aviso: string | null
}

const CLASE_ESTADO = { esperando: 'wait', ok: '', rango: 'err', error: 'err' } as const

export function AiGauge({ resultado, aviso }: Props) {
  const { estado, etiqueta, porcentaje } = resultado
  const pct = porcentaje ?? 0
  const texto = porcentaje === null ? '--' : `${porcentaje}%`

  return (
    <div className="oc-ai">
      <div className="oc-ai-l">
        <div className="oc-ai-head">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
          </svg>
          Predicción de Ocupación · IA
        </div>
        <div className={`oc-ai-state ${CLASE_ESTADO[estado]}`} aria-live="polite">{etiqueta}</div>
        <div className="oc-ai-sub">Probabilidad de ocupación</div>
        {aviso && <div className="oc-ai-sub oc-ai-warn" role="alert">{aviso}</div>}
      </div>
      <div className="oc-gauge">
        <svg
          viewBox="0 0 120 120"
          role="img"
          aria-label={porcentaje === null ? 'Probabilidad de ocupación: sin dato' : `Probabilidad de ocupación: ${porcentaje} por ciento`}
        >
          <defs>
            <linearGradient id="ocGaugeG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#818cf8" />
              <stop offset="1" stopColor="#34d399" />
            </linearGradient>
          </defs>
          <circle className="oc-g-bg" cx="60" cy="60" r="52" />
          <circle
            className="oc-g-fg"
            cx="60"
            cy="60"
            r="52"
            stroke="url(#ocGaugeG)"
            strokeDasharray="326.7"
            strokeDashoffset={326.7 * (1 - pct / 100)}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="oc-gauge-val" aria-hidden="true">{texto}</div>
      </div>
    </div>
  )
}
