FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

RUN npm run build

ENV NODE_ENV=production
ENV PORT=3001
ENV JWT_SECRET=super-secret-family-key-12345

EXPOSE 3001

CMD ["npx", "next", "start", "-p", "3001"]
