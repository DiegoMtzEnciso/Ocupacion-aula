/** Una consulta como máximo cada `intervaloMs` y nunca dos en paralelo. */
export function puedeConsultar(
  ahora: number,
  ultimoInicio: number | null,
  enCurso: boolean,
  intervaloMs: number,
): boolean {
  if (enCurso) return false
  return ultimoInicio === null || ahora - ultimoInicio >= intervaloMs
}
