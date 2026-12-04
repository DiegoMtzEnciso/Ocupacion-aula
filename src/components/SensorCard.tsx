import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type Plugin,
} from 'chart.js'
import { useMemo, type CSSProperties } from 'react'
import { Line } from 'react-chartjs-2'
import type { SensorConfig } from '../config'
import { coloresTema, cssVar } from '../lib/css'
import { estadoSensor, formatoHora, formatoNumero, limitesEje, tendencia } from '../lib/sensores'
import type { Punto, Tema } from '../types'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

const TEXTO_TENDENCIA = { sube: '↑ Subiendo', baja: '↓ Bajando', estable: '→ Estable' } as const
const CLASE_TENDENCIA = { sube: 'up', baja: 'down', estable: 'flat' } as const

interface Props {
  sensor: SensorConfig
  serie: readonly Punto[]
  /** Sólo para redibujar la gráfica con los colores del tema nuevo. */
  tema: Tema
}

export function SensorCard({ sensor, serie, tema }: Props) {
  const { key, etiqueta, unidad, color, degradado, idealMin, idealMax, ejeMin, ejeMax, ejePaso, decimales, umbralTendencia, pista, icono } = sensor
  const valores = serie.map((p) => p.v)
  const actual = valores.at(-1)

  const estado = actual === undefined ? null : estadoSensor(actual, idealMin, idealMax)
  const pill = estado === null ? { clase: 'na', texto: 'Sin datos' } : estado === 'optimo' ? { clase: 'ok', texto: 'Óptimo' } : { clase: 'out', texto: 'Alerta' }
  const tend = actual === undefined ? 'estable' : tendencia(actual, valores.slice(-4, -1), umbralTendencia)
  const textoTend = actual === undefined ? 'Estable' : TEXTO_TENDENCIA[tend]

  // Banda del rango ideal: el color se lee al dibujar, así sigue al tema.
  const plugin = useMemo<Plugin<'line'>>(
    () => ({
      id: `bandaIdeal-${key}`,
      beforeDatasetsDraw(chart) {
        const { ctx, chartArea: a, scales } = chart
        const y = scales.y
        if (!y) return
        const top = y.getPixelForValue(Math.min(idealMax, y.max))
        const bot = y.getPixelForValue(Math.max(idealMin, y.min))
        ctx.save()
        ctx.fillStyle = cssVar('--oc-band') || 'rgba(16, 185, 129, 0.08)'
        ctx.fillRect(a.left, top, a.right - a.left, bot - top)
        ctx.restore()
      },
    }),
    [key, idealMin, idealMax],
  )

  const c = useMemo(() => coloresTema(tema), [tema])
  const options = useMemo<ChartOptions<'line'>>(() => {
    const { tick, grid, tip, tipTexto: tipT } = c
    const { min, max } = limitesEje(serie.map((p) => p.v), ejeMin, ejeMax)
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      interaction: { mode: 'index', intersect: false },
      layout: { padding: { top: 6, right: 8, left: 0, bottom: 0 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: true,
          mode: 'index',
          intersect: false,
          displayColors: false,
          backgroundColor: tip,
          titleColor: tipT,
          bodyColor: tipT,
          titleFont: { size: 11 },
          bodyFont: { size: 12 },
          cornerRadius: 8,
          padding: { x: 10, y: 8 },
          callbacks: { label: (it) => `${Number(it.parsed.y).toFixed(decimales)} ${unidad}` },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: tick, font: { size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 5, padding: 6 },
        },
        y: {
          min,
          max,
          grid: { color: grid },
          border: { display: false },
          ticks: { color: tick, font: { size: 10 }, padding: 8, ...(ejePaso ? { stepSize: ejePaso } : { maxTicksLimit: 4 }) },
        },
      },
    }
  }, [c, serie, ejeMin, ejeMax, ejePaso, decimales, unidad])

  const data = useMemo<ChartData<'line'>>(() => {
    const punto = c.punto
    const valores = serie.map((p) => p.v)
    const ultimo = serie.length - 1
    return {
      labels: serie.map((p) => formatoHora(p.t)),
      datasets: [
        {
          data: valores,
          borderColor: color,
          borderWidth: 2.5,
          tension: 0.4,
          fill: true,
          backgroundColor: (cx) => {
            const a = cx.chart.chartArea
            if (!a) return 'rgba(0,0,0,0)'
            const g = cx.chart.ctx.createLinearGradient(0, a.top, 0, a.bottom)
            g.addColorStop(0, degradado[0])
            g.addColorStop(1, degradado[1])
            return g
          },
          pointRadius: serie.map((_, i) => (i === ultimo ? 5 : 0)),
          pointHoverRadius: 4,
          pointBackgroundColor: color,
          pointBorderColor: punto,
          pointBorderWidth: 2,
          pointHoverBackgroundColor: color,
          pointHoverBorderColor: punto,
          pointHoverBorderWidth: 2,
        },
      ],
    }
  }, [c, serie, color, degradado])

  return (
    <div className="oc-u" style={{ '--c': color } as CSSProperties}>
      <div className="oc-u-head">
        <span className="oc-u-name">
          <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icono }} />
          {etiqueta}
        </span>
        <span className={`oc-u-pill ${pill.clase}`}>{pill.texto}</span>
      </div>
      <div className="oc-u-main">
        <div className="oc-u-val">
          <b>{actual === undefined ? '--' : formatoNumero(actual, decimales)}</b>
          <em>{unidad}</em>
        </div>
        <div className={`oc-u-trend ${CLASE_TENDENCIA[tend]}`}>{textoTend}</div>
      </div>
      <div className="oc-u-hint">{pista}</div>
      <div className="oc-u-chart">
        <Line
          data={data}
          options={options}
          plugins={[plugin]}
          role="img"
          aria-label={`Gráfica de ${etiqueta}, últimas ${serie.length} lecturas. ${pista}`}
        />
      </div>
    </div>
  )
}
