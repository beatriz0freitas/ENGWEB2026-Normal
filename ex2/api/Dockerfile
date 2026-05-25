FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV PORT=19020

EXPOSE 19020
CMD ["npm", "start"]
