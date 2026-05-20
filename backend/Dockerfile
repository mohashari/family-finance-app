FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
# Install all dependencies (including devDependencies like Tailwind/PostCSS) to build the app
RUN npm install

COPY . .

# Build the Next.js app
RUN npm run build

# Prune devDependencies to keep the production image clean and minimal
RUN npm prune --omit=dev

ENV NODE_ENV=production
ENV PORT=3001
ENV JWT_SECRET=super-secret-family-key-12345

EXPOSE 3001

CMD ["npx", "next", "start", "-p", "3001"]
