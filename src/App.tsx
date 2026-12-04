import { AiGauge } from './components/AiGauge'
import { Header } from './components/Header'
import { SensorCard } from './components/SensorCard'
import { SENSORES } from './config'
import { useApiUrl } from './hooks/useApiUrl'
import { usePrediccion } from './hooks/usePrediccion'
import { useTelemetria } from './hooks/useTelemetria'
import { useTema } from './hooks/useTema'

export default function App() {
  const { conectado, series, ultimo } = useTelemetria()
  const { apiUrl, guardar } = useApiUrl()
  const resultado = usePrediccion(ultimo, apiUrl)
  const { tema, alternar } = useTema()

  return (
    <main className="oc-grid">
      <Header conectado={conectado} onAlternarTema={alternar} apiUrl={apiUrl} onGuardarApiUrl={guardar} />
      {SENSORES.map((s) => (
        <SensorCard key={s.key} sensor={s} serie={series[s.key]} tema={tema} />
      ))}
      <AiGauge resultado={resultado} sinApi={!apiUrl} />
    </main>
  )
}
