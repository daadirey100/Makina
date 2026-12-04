FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
RUN mkdir -p data
ENV PORT=3000
EXPOSE 3000
CMD ["sh","-c","node src/migrate.js && node src/seed.js && node server.js"]
