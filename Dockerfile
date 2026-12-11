FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server.js db.js mailer.js ./
COPY db ./db
COPY public ./public
COPY scripts ./scripts

USER node
EXPOSE 3000

CMD ["sh", "-c", "node scripts/migrate.js && exec node server.js"]
