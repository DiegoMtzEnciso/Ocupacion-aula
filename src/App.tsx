import { AiGauge } from './components/AiGauge'
import { Header } from './components/Header'
import { SensorCard } from './components/SensorCard'
import { SENSORES } from './config'
import { avisoIA, contenidoMixto } from './lib/apiUrl'
import { useApiUrl } from './hooks/useApiUrl'
import { usePrediccion } from './hooks/usePrediccion'
import { useTelemetria } from './hooks/useTelemetria'
import { useTema } from './hooks/useTema'

export default function App() {
  const { conectado, series, ultimo } = useTelemetria()
  const { apiUrl, origen, cargando, guardar } = useApiUrl()
  const protocoloPagina = window.location.protocol
  // Con contenido mixto no se consulta: el navegador lo bloquearía.
  const resultado = usePrediccion(ultimo, contenidoMixto(apiUrl, protocoloPagina) ? '' : apiUrl)
  const aviso = avisoIA({ url: apiUrl, origen, cargando, protocoloPagina, estado: resultado.estado })
  const { tema, alternar } = useTema()

  return (
    <main className="oc-grid">
      <Header conectado={conectado} onAlternarTema={alternar} apiUrl={apiUrl} onGuardarApiUrl={guardar} />
      {SENSORES.map((s) => (
        <SensorCard key={s.key} sensor={s} serie={series[s.key]} tema={tema} />
      ))}
      <AiGauge resultado={resultado} aviso={aviso} />
    </main>
  )
}
