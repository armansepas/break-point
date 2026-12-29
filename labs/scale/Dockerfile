FROM node:24-bookworm-slim
WORKDIR /srv
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && chown -R node:node .next
USER node
CMD ["npm", "start"]
