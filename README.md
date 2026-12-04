# Monitoreo de Ocupación · Aula 1

SPA (Vite + React) que muestra telemetría MQTT en vivo y la predicción de ocupación de una API de IA.

## Correr

```
npm install
npm run dev        # desarrollo
npm test           # pruebas (Vitest)
npm run lint
npm run build      # genera dist/
npm run preview    # sirve dist/ localmente
```

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `VITE_API_URL` | URL base de la API de IA (sin `/predecir`). Copia `.env.example` a `.env`. |

Se lee **al compilar**: si la cambias, vuelve a ejecutar `npm run build`.

## Actualizar la URL de la IA

Sin recompilar: engranaje ⚙ del encabezado → pegar la URL → Guardar. Se guarda en `localStorage` del navegador y tiene prioridad sobre `VITE_API_URL`. Se quitan `/` finales y un `/predecir` sobrante. Guardar vacío vuelve a la variable de entorno.

La API debe permitir CORS desde el dominio donde se despliegue el sitio, y servirse por HTTPS si el sitio va por HTTPS.

## Desplegar como sitio estático

- Build command: `npm run build`
- Carpeta de salida: `dist`

## Datos

- Broker: `wss://broker.hivemq.com:8884/mqtt` (público), topic `/ucol/Telematica/aula1/telemetria`. Se configura en `src/config.ts`, junto con los rangos de cada sensor.
- La IA se consulta como máximo cada 5 s, con el último dato, nunca dos peticiones en paralelo. Si el mensaje no trae `ldr_raw` o `pot_raw`, se envían como 0.

## Estilos

La interfaz replica el dashboard de Node-RED: el CSS está en `src/styles/` con las variables `--oc-*` y las clases `oc-*` originales (los fragmentos de referencia están en `referencia/extraido/`). El tema se guarda en `localStorage` con la clave `oc-theme`. La fuente Inter se empaqueta con `@fontsource/inter`.
