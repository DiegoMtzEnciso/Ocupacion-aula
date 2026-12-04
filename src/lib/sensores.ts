export type EstadoSensor = 'optimo' | 'alerta'
export type Tendencia = 'sube' | 'baja' | 'estable'

export function estadoSensor(valor: number, idealMin: number, idealMax: number): EstadoSensor {
  return valor >= idealMin && valor <= idealMax ? 'optimo' : 'alerta'
}

/** Igual que el dashboard de Node-RED: cambio frente al promedio de las lecturas previas (hasta 3). */
export function tendencia(actual: number, previos: readonly number[], umbral: number): Tendencia {
  const base = previos.length > 0 ? previos.reduce((s, x) => s + x, 0) / previos.length : actual
  const d = actual - base
  if (d > umbral) return 'sube'
  if (d < -umbral) return 'baja'
  return 'estable'
}

/** Eje fijo que se amplía (nunca recorta) si algún valor se sale. */
export function limitesEje(valores: readonly number[], ejeMin: number, ejeMax: number): { min: number; max: number } {
  if (valores.length === 0) return { min: ejeMin, max: ejeMax }
  return {
    min: Math.min(ejeMin, Math.floor(Math.min(...valores))),
    max: Math.max(ejeMax, Math.ceil(Math.max(...valores))),
  }
}

export function formatoHora(t: number): string {
  return new Date(t).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
}

/** Como el filtro number de AngularJS: separador de miles con coma y decimales fijos. */
export function formatoNumero(valor: number, decimales: number): string {
  return valor.toLocaleString('en-US', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })
}
