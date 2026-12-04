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

## URL de la IA (tres fuentes, de mayor a menor prioridad)

1. **Engranaje ⚙** del encabezado: se guarda en el `localStorage` de ese navegador. Guardar vacío la borra.
2. **`public/config.json`**: `{"apiUrl": "https://..."}`. Se carga al abrir la página (`fetch("/config.json", { cache: "no-store" })`) y vale para **todos** los visitantes. Se edita sin tocar el código: cambia el archivo y vuelve a desplegar los archivos estáticos (en StarDest, un `git push`). Si no existe o está mal, se ignora. `public/config.example.json` es la plantilla.
3. **`VITE_API_URL`** (variable de entorno, se lee **al compilar**; copia `.env.example` a `.env`).

En las tres se quitan los `/` finales y un `/predecir` sobrante. Si no hay URL en ninguna, la tarjeta de IA lo avisa. Si la URL guardada con el engranaje falla, el aviso sugiere revisarla (un túnel de Colab cambia de dirección al reiniciarse).

> `config.json` es público: no pongas secretos. La URL de un túnel temporal de Cloudflare deja de servir cuando se apaga el túnel; actualízala aquí cuando cambie.

La API debe permitir CORS desde el dominio donde se despliegue el sitio, y servirse por HTTPS si el sitio va por HTTPS.

## Desplegar como sitio estático

- Build command: `npm run build`
- Carpeta de salida: `dist`

## Datos

- Broker: `wss://broker.hivemq.com:8884/mqtt` (público), topic `/ucol/Telematica/aula1/telemetria`. Se configura en `src/config.ts`, junto con los rangos de cada sensor.
- La IA se consulta como máximo cada 5 s, con el último dato, nunca dos peticiones en paralelo. Si el mensaje no trae `ldr_raw` o `pot_raw`, se envían como 0.

## Estilos

La interfaz replica el dashboard de Node-RED: el CSS está en `src/styles/` con las variables `--oc-*` y las clases `oc-*` originales (los fragmentos de referencia están en `referencia/extraido/`). El tema se guarda en `localStorage` con la clave `oc-theme`. La fuente Inter se empaqueta con `@fontsource/inter`.

## Desplegar en StarDest

El repositorio trae su propio `Dockerfile` (compila con Node 22 y sirve `dist/` con nginx en el puerto 80) y `nginx.conf`, así que StarDest lo construye tal cual.

1. En StarDest: pega la URL del repositorio, elige rama `main` y un subdominio. Quedará en `https://<subdominio>.stardest.com`.
2. Abre la página y configura la URL de la IA con el engranaje ⚙ (no hay variables de entorno personalizadas en StarDest todavía). Se guarda en el navegador.
3. Para fijar una URL por defecto en la imagen: `docker build --build-arg VITE_API_URL=https://mi-api.ejemplo.com .`
4. Redeploy automático: configura el webhook que muestra StarDest en GitHub.

La API de IA debe responder por **HTTPS** y permitir CORS desde tu subdominio. Si no, el navegador la bloquea y verás "Sin conexión con la IA".
