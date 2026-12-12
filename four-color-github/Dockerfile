FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json server.mjs ./
COPY worker ./worker
COPY drizzle ./drizzle
ENV HOST=0.0.0.0 PORT=8787 DB_PATH=/app/data/research.sqlite
EXPOSE 8787
VOLUME ["/app/data"]
CMD ["node", "server.mjs"]

