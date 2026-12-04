import type { MqttClient } from 'mqtt'
import { useEffect, useState } from 'react'
import { BROKER_URL, HISTORIAL_MAX, SENSORES, TOPIC, type SensorKey } from '../config'
import { parseTelemetria } from '../lib/telemetria'
import type { Punto, Ultimo } from '../types'

export type Series = Record<SensorKey, Punto[]>

function seriesVacias(): Series {
  return { temperatura_c: [], humedad_pct: [], iluminacion_pct: [], co2_ppm: [] }
}

export function useTelemetria() {
  const [conectado, setConectado] = useState(false)
  const [series, setSeries] = useState<Series>(seriesVacias)
  const [ultimo, setUltimo] = useState<Ultimo>({})

  useEffect(() => {
    let client: MqttClient | null = null
    let cancelado = false

    // import dinámico: mqtt pesa mucho y así queda en su propio chunk
    void import('mqtt').then(({ default: mqtt }) => {
      if (cancelado) return
      const c = mqtt.connect(BROKER_URL, { reconnectPeriod: 3000, connectTimeout: 10_000 })
      client = c

      c.on('connect', () => {
        setConectado(true)
        c.subscribe(TOPIC)
      })
      for (const ev of ['close', 'offline', 'error'] as const) c.on(ev, () => setConectado(false))

      c.on('message', (_topic, payload) => {
        const datos = parseTelemetria(payload.toString())
        if (!datos) return
        const t = Date.now()
        setUltimo((prev) => ({ ...prev, ...datos }))
        setSeries((prev) => {
          const sig = { ...prev }
          for (const { key } of SENSORES) {
            const v = datos[key]
            if (v !== undefined) sig[key] = [...prev[key], { t, v }].slice(-HISTORIAL_MAX)
          }
          return sig
        })
      })
    })

    return () => {
      cancelado = true
      client?.end(true)
    }
  }, [])

  return { conectado, series, ultimo }
}
