FROM node:22-alpine AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS test
COPY . .
CMD ["npm", "test"]

FROM deps AS build
# O Next grava o destino do proxy /api durante o build, por isso é um argumento e não uma variável de execução
ARG API_URL=http://backend:3001
ENV API_URL=$API_URL
COPY . .
RUN npm run build

# Imagem final: servidor gerado pelo Next (output standalone), sem o node_modules completo
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
