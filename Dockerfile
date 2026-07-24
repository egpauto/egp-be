# ================================
# EGP Tender Automation Server
# Production Dockerfile for Dokploy
# ================================

# Stage 1: Dependencies
FROM node:20-alpine AS deps

# Install build dependencies for native modules (canvas, tesseract.js) with retry logic for flaky DNS
RUN sed -i 's/v[0-9]\.[0-9]*/v3.20/g' /etc/apk/repositories && \
    for i in 1 2 3 4 5; do \
      apk update && apk add --no-cache \
      build-base \
      python3 \
      pkgconfig \
      cairo-dev \
      pango-dev \
      jpeg-dev \
      giflib-dev \
      librsvg-dev \
      pixman-dev \
      freetype-dev \
      libxml2-dev && break || \
      (echo "Retry $i: DNS/Network failed, waiting 5s..." && sleep 5); \
    done

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including optional)
# --build-from-source ensures native modules are correctly compiled for Alpine musl
RUN npm ci --include=optional --build-from-source || npm ci --build-from-source

# ================================
# Stage 2: Production
FROM node:20-alpine AS runner

# Install runtime dependencies for canvas/OCR with retry logic for flaky DNS
RUN sed -i 's/v[0-9]\.[0-9]*/v3.20/g' /etc/apk/repositories && \
    for i in 1 2 3 4 5; do \
      apk update && apk add --no-cache \
      cairo \
      pango \
      jpeg \
      giflib \
      librsvg \
      pixman \
      fontconfig \
      ttf-freefont && break || \
      (echo "Retry $i: DNS/Network failed, waiting 5s..." && sleep 5); \
    done

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

WORKDIR /app

# Copy dependencies from deps stage with correct ownership
COPY --from=deps --chown=appuser:nodejs /app/node_modules ./node_modules

# Copy application code
COPY --chown=appuser:nodejs . .

# Remove unnecessary files
RUN rm -rf .git .gitignore .env.example *.md

# Set environment variables
ENV NODE_ENV=production
ENV PORT=5000
ENV HOST=0.0.0.0

# Switch to non-root user
USER appuser

# Expose the port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:5000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

# Start the application
CMD ["node", "index.js"]
