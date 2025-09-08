# Multi-stage build for Angular SSR application
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production --silent

# Copy source code
COPY . .

# Build the Angular SSR application
RUN npm run build:ssr

# Production stage
FROM node:18-alpine AS production

# Set working directory
WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S angular -u 1001

# Copy built application from builder stage
COPY --from=builder --chown=angular:nodejs /app/dist ./dist

# Copy package.json for production dependencies
COPY --from=builder --chown=angular:nodejs /app/package*.json ./

# Install only production dependencies
RUN npm ci --only=production --silent && npm cache clean --force

# Switch to non-root user
USER angular

# Expose port
EXPOSE 4000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=4000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the SSR server
CMD ["node", "dist/Fish-Tokri/server/server.mjs"]