# ════════════════════════════════════════════
# Backend Dockerfile — Node.js + Express API
# ════════════════════════════════════════════
FROM node:20-alpine

WORKDIR /app

# Copy package files first for better caching
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --omit=dev

# Copy application source code
COPY . .

# Create uploads directory
RUN mkdir -p uploads/certificates

# Expose backend port
EXPOSE 5000

# Start the server
CMD ["node", "server.js"]
