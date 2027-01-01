# Build the frontend
FROM node:22-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

# Run the backend, which also serves the built frontend
FROM node:22-alpine
WORKDIR /app/backend
ENV NODE_ENV=production
ENV PORT=3001
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend ./
COPY --from=build /app/frontend/dist ../frontend/dist
USER node
EXPOSE 3001
CMD ["node", "server.js"]
