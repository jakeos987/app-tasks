FROM node:18-alpine
WORKDIR /app
RUN npm init -y && npm install express cors typeorm sqlite3 jsonwebtoken
COPY server.js .
COPY src/ ./src/
EXPOSE 3000
# Version number, passed in by GitHub Actions at build time ("dev" when built locally).
# Kept near the end: a new value only rebuilds the layers after this line.
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
CMD ["node", "server.js"]