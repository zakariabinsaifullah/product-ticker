FROM node:20-alpine

RUN apk add --no-cache openssl

WORKDIR /app

ENV NODE_ENV=production

EXPOSE 3000

COPY package.json package-lock.json* ./

RUN npm ci --omit=dev && npm cache clean --force

COPY . .

# Railway/production runs on PostgreSQL, local dev runs on SQLite.
RUN cp prisma/schema.prod.prisma prisma/schema.prisma

# Generate the Prisma client at build time so a cold start doesn't have to.
RUN npx prisma generate

RUN npm run build

CMD ["npm", "run", "docker-start"]
