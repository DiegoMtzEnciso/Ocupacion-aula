/** Quita espacios, "/" finales y un "/predecir" sobrante. */
export function normalizarApiUrl(raw: string): string {
  return raw
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/predecir$/i, '')
    .replace(/\/+$/, '')
}

/** El valor guardado por el usuario tiene prioridad sobre la variable de entorno. */
export function resolverApiUrl(guardada: string | null, entorno: string | undefined): string {
  return normalizarApiUrl(guardada ?? '') || normalizarApiUrl(entorno ?? '')
}
