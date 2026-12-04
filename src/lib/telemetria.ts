import type { Lectura, Ultimo } from '../types'

const CAMPOS: ReadonlyArray<readonly [keyof Lectura, string]> = [
  ['temperatura_c', 'temperatura_c'],
  ['humedad_pct', 'humedad_pct'],
  ['iluminacion_pct', 'ldr_pct'], // el sensor publica ldr_pct
  ['co2_ppm', 'co2_ppm'],
  ['ldr_raw', 'ldr_raw'],
  ['pot_raw', 'pot_raw'],
]

/** Devuelve null si el mensaje no es un JSON objeto con al menos un campo numérico válido. */
export function parseTelemetria(payload: string): Ultimo | null {
  let crudo: unknown
  try {
    crudo = JSON.parse(payload)
  } catch {
    return null
  }
  if (typeof crudo !== 'object' || crudo === null || Array.isArray(crudo)) return null
  const obj = crudo as Record<string, unknown>
  const salida: Ultimo = {}
  for (const [destino, origen] of CAMPOS) {
    const v = obj[origen]
    if (typeof v === 'number' && Number.isFinite(v)) salida[destino] = v
  }
  return Object.keys(salida).length > 0 ? salida : null
}

export type PeticionPrediccion = Lectura

/** Null si falta temperatura, humedad, iluminación o CO2. ldr_raw y pot_raw faltantes van como 0. */
export function armarPeticion(u: Ultimo): PeticionPrediccion | null {
  const { temperatura_c, humedad_pct, iluminacion_pct, co2_ppm } = u
  if (
    temperatura_c === undefined ||
    humedad_pct === undefined ||
    iluminacion_pct === undefined ||
    co2_ppm === undefined
  ) {
    return null
  }
  return { temperatura_c, humedad_pct, iluminacion_pct, co2_ppm, ldr_raw: u.ldr_raw ?? 0, pot_raw: u.pot_raw ?? 0 }
}

export interface RespuestaIA {
  ocupado: boolean
  estado: string
  probabilidad: number
}

export function parseRespuesta(datos: unknown): RespuestaIA | null {
  if (typeof datos !== 'object' || datos === null) return null
  const d = datos as Record<string, unknown>
  if (typeof d.probabilidad !== 'number' || !Number.isFinite(d.probabilidad)) return null
  if (typeof d.estado !== 'string' || typeof d.ocupado !== 'boolean') return null
  return { ocupado: d.ocupado, estado: d.estado, probabilidad: d.probabilidad }
}

export function aPorcentaje(probabilidad: number): number {
  return Math.min(100, Math.max(0, Math.round(probabilidad * 100)))
}
