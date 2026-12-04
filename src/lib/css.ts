/** Lee una variable CSS del <html> (cambia con data-oc-theme). */
export function cssVar(nombre: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(nombre).trim()
}

export interface ColoresTema {
  tema: string
  tick: string
  grid: string
  tip: string
  tipTexto: string
  punto: string
}

/** Colores de las gráficas leídos de las variables CSS del tema indicado (con respaldo del tema oscuro). */
export function coloresTema(tema: string): ColoresTema {
  return {
    tema,
    tick: cssVar('--oc-tick') || '#64748b',
    grid: cssVar('--oc-grid') || 'rgba(255,255,255,0.05)',
    tip: cssVar('--oc-tip-bg') || '#1e293b',
    tipTexto: cssVar('--oc-tip-text') || '#f8fafc',
    punto: cssVar('--oc-point') || '#fff',
  }
}
