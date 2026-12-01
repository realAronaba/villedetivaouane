FROM node:22.22.2-alpine3.22

ENV NODE_ENV=production
WORKDIR /app

USER node
ENTRYPOINT ["node"]
