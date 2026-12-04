import { useEffect, useRef, useState } from 'react'
import { PREDICCION_INTERVALO_MS, PREDICCION_TIMEOUT_MS } from '../config'
import { puedeConsultar } from '../lib/limitador'
import { aPorcentaje, armarPeticion, parseRespuesta, type PeticionPrediccion } from '../lib/telemetria'
import type { Resultado, Ultimo } from '../types'

export const ESPERANDO: Resultado = { estado: 'esperando', etiqueta: 'ESPERANDO MODELO DE IA', porcentaje: null }
const FUERA_RANGO: Resultado = { estado: 'rango', etiqueta: 'Dato fuera de rango', porcentaje: null }
const SIN_CONEXION: Resultado = { estado: 'error', etiqueta: 'Sin conexión con la IA', porcentaje: 0 }

async function predecir(apiUrl: string, peticion: PeticionPrediccion, signal: AbortSignal): Promise<Resultado> {
  try {
    const res = await fetch(`${apiUrl}/predecir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(peticion),
      signal,
    })
    if (res.status === 422) return FUERA_RANGO
    if (!res.ok) return SIN_CONEXION
    const datos = parseRespuesta(await res.json())
    if (!datos) return SIN_CONEXION
    return { estado: 'ok', etiqueta: datos.estado, porcentaje: aPorcentaje(datos.probabilidad) }
  } catch {
    return SIN_CONEXION // red, CORS, JSON roto o timeout de 10 s
  }
}

/** Consulta la IA con el último dato: máx. 1 cada 5 s, nunca en paralelo. */
export function usePrediccion(ultimo: Ultimo, apiUrl: string): Resultado {
  // Se guarda junto a la URL que lo produjo: al cambiar de URL el resultado viejo deja de valer.
  const [guardado, setGuardado] = useState<{ apiUrl: string; resultado: Resultado }>({ apiUrl, resultado: ESPERANDO })
  const ultimoRef = useRef(ultimo)
  useEffect(() => {
    ultimoRef.current = ultimo
  }, [ultimo])

  useEffect(() => {
    if (!apiUrl) return

    let vivo = true
    let enCurso = false
    let ultimoInicio: number | null = null
    let consultado: Ultimo | null = null
    let ctrl: AbortController | null = null

    const tick = () => {
      const datos = ultimoRef.current
      if (datos === consultado) return // nada nuevo desde la última consulta
      const peticion = armarPeticion(datos)
      if (!peticion) return
      if (!puedeConsultar(Date.now(), ultimoInicio, enCurso, PREDICCION_INTERVALO_MS)) return

      consultado = datos
      enCurso = true
      ultimoInicio = Date.now()
      const c = new AbortController()
      ctrl = c
      const timeout = setTimeout(() => c.abort(), PREDICCION_TIMEOUT_MS)
      void predecir(apiUrl, peticion, c.signal).then((r) => {
        clearTimeout(timeout)
        enCurso = false
        if (vivo) setGuardado({ apiUrl, resultado: r })
      })
    }

    const id = setInterval(tick, 1000)
    tick()
    return () => {
      vivo = false
      clearInterval(id)
      ctrl?.abort()
    }
  }, [apiUrl])

  return guardado.apiUrl === apiUrl ? guardado.resultado : ESPERANDO
}
