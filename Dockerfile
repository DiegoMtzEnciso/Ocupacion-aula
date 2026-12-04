# Etapa 1: compilar la SPA (Vite 8 necesita Node 20.19+ o 22.12+)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Opcional: URL por defecto de la API de IA. También se puede cambiar en la web con el engranaje.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Etapa 2: servir dist/ con nginx en el puerto 80
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
