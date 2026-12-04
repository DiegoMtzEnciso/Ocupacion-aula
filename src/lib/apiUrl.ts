import type { EstadoPrediccion } from '../types'

/** Quita espacios, "/" finales y un "/predecir" sobrante. */
export function normalizarApiUrl(raw: string): string {
  return raw
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/predecir$/i, '')
    .replace(/\/+$/, '')
}

export type OrigenApi = 'guardada' | 'config' | 'entorno'

/**
 * Prioridad: 1) localStorage (engranaje), 2) public/config.json, 3) VITE_API_URL.
 * Las tres fuentes se normalizan; una fuente vacía o nula se salta.
 */
export function resolverApi(
  guardada: string | null,
  config: string | null,
  entorno: string | undefined,
): { url: string; origen: OrigenApi | null } {
  const fuentes: ReadonlyArray<readonly [OrigenApi, string]> = [
    ['guardada', normalizarApiUrl(guardada ?? '')],
    ['config', normalizarApiUrl(config ?? '')],
    ['entorno', normalizarApiUrl(entorno ?? '')],
  ]
  for (const [origen, url] of fuentes) if (url) return { url, origen }
  return { url: '', origen: null }
}

/** Una página HTTPS no puede llamar a una API http://: el navegador la bloquea. */
export function contenidoMixto(url: string, protocoloPagina: string): boolean {
  return protocoloPagina === 'https:' && /^http:\/\//i.test(url)
}

interface EntradaAviso {
  url: string
  origen: OrigenApi | null
  /** config.json todavía se está cargando. */
  cargando: boolean
  protocoloPagina: string
  estado: EstadoPrediccion
}

/** Texto de ayuda para la tarjeta de IA, o null si no hace falta. */
export function avisoIA({ url, origen, cargando, protocoloPagina, estado }: EntradaAviso): string | null {
  if (!url) return cargando ? null : 'Configura la URL de la IA con el engranaje de la cabecera.'
  if (contenidoMixto(url, protocoloPagina)) {
    return 'La página usa HTTPS y la URL de la IA empieza con http://, así que el navegador la bloquea (contenido mixto). Usa una URL https:// en el engranaje o en config.json.'
  }
  if (estado !== 'error') return null
  if (origen === 'guardada') {
    return 'No hay conexión con la URL guardada con el engranaje. Si usas un túnel (por ejemplo Colab), puede haber cambiado: revisa la URL en el engranaje.'
  }
  return 'No hay conexión con la URL de la IA. Revisa public/config.json o guarda otra URL con el engranaje.'
}
