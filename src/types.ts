export interface Lectura {
  temperatura_c: number
  humedad_pct: number
  iluminacion_pct: number
  co2_ppm: number
  ldr_raw: number
  pot_raw: number
}

/** Último valor conocido de cada campo (puede estar incompleto). */
export type Ultimo = Partial<Lectura>

export interface Punto {
  t: number
  v: number
}

export type EstadoPrediccion = 'esperando' | 'ok' | 'rango' | 'error'

export interface Resultado {
  estado: EstadoPrediccion
  etiqueta: string
  /** Porcentaje entero 0-100, o null si no hay dato. */
  porcentaje: number | null
}

export type Tema = 'dark' | 'light'
