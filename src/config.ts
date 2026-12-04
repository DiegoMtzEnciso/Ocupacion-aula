export const BROKER_URL = 'wss://broker.hivemq.com:8884/mqtt'
export const TOPIC = '/ucol/Telematica/aula1/telemetria'
export const HISTORIAL_MAX = 30
export const PREDICCION_INTERVALO_MS = 5000
export const PREDICCION_TIMEOUT_MS = 10000
export const API_URL_STORAGE_KEY = 'ocupacion.apiUrl'
export const TEMA_STORAGE_KEY = 'oc-theme'

export type SensorKey =
  | 'temperatura_c'
  | 'humedad_pct'
  | 'iluminacion_pct'
  | 'co2_ppm'

export interface SensorConfig {
  key: SensorKey
  etiqueta: string
  unidad: string
  color: string
  /** Degradado bajo la línea: [arriba, abajo]. */
  degradado: readonly [string, string]
  idealMin: number
  idealMax: number
  ejeMin: number
  ejeMax: number
  /** Si existe, separación fija entre marcas del eje Y (CO₂); si no, máx. 4 marcas. */
  ejePaso?: number
  decimales: number
  /** Cambio mínimo frente al promedio de las últimas 3 lecturas para marcar ↑ o ↓. */
  umbralTendencia: number
  pista: string
  /** Contenido SVG (viewBox 24) del ícono, copiado del dashboard de Node-RED. */
  icono: string
}

const SOL = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'

export const SENSORES: readonly SensorConfig[] = [
  { key: 'temperatura_c', etiqueta: 'Temperatura', unidad: '°C', color: '#38bdf8', degradado: ['rgba(56,189,248,0.35)', 'rgba(56,189,248,0)'], idealMin: 20, idealMax: 25, ejeMin: 15, ejeMax: 35, decimales: 1, umbralTendencia: 0.2, pista: 'Confort: 20–25 °C', icono: '<path d="M14 14.76V4a2 2 0 0 0-4 0v10.76a4 4 0 1 0 4 0z"/>' },
  { key: 'humedad_pct', etiqueta: 'Humedad', unidad: '%', color: '#2dd4bf', degradado: ['rgba(45,212,191,0.35)', 'rgba(45,212,191,0)'], idealMin: 40, idealMax: 60, ejeMin: 0, ejeMax: 100, decimales: 1, umbralTendencia: 1, pista: 'Confort: 40–60 %', icono: '<path d="M12 2.7s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11z"/>' },
  { key: 'iluminacion_pct', etiqueta: 'Iluminación', unidad: '%', color: '#fbbf24', degradado: ['rgba(251,191,36,0.35)', 'rgba(251,191,36,0)'], idealMin: 40, idealMax: 80, ejeMin: 0, ejeMax: 100, decimales: 1, umbralTendencia: 2, pista: 'Óptimo: 40–80 %', icono: SOL },
  { key: 'co2_ppm', etiqueta: 'CO₂', unidad: 'ppm', color: '#a78bfa', degradado: ['rgba(167,139,250,0.35)', 'rgba(167,139,250,0)'], idealMin: 400, idealMax: 800, ejeMin: 400, ejeMax: 2000, ejePaso: 400, decimales: 0, umbralTendencia: 20, pista: 'Óptimo: 400–800 ppm', icono: '<path d="M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2M17.5 8a2.5 2.5 0 1 1 2 4H2"/>' },
]
