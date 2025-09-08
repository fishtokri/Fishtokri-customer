# Angular SSR Deployment Guide

This guide explains how to build and deploy the FishTokri Angular application with Server-Side Rendering (SSR).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Docker & Docker Compose (for containerized deployment)

### Build for SSR
```bash
# Build the application with SSR
npm run build:ssr

# Or use the build script
./build-ssr.sh
```

### Run SSR Server Locally
```bash
# After building, run the SSR server
npm run serve:ssr

# Application will be available at http://localhost:4000
```

## 🐳 Docker Deployment

### Development Environment
```bash
# Start development environment
docker-compose --profile dev up -d

# Or use the deployment script
./deploy.sh --environment dev
```

### Production Environment
```bash
# Start production environment with Nginx
docker-compose --profile prod up -d

# Or use the deployment script
./deploy.sh --environment prod
```

## 📋 Available Scripts

### NPM Scripts
- `npm run build:ssr` - Build application for SSR
- `npm run serve:ssr` - Serve the built SSR application
- `npm run prerender` - Build and prerender static pages

### Custom Scripts
- `./build-ssr.sh` - Complete build process with status updates
- `./deploy.sh` - Automated deployment script

### Deployment Script Options
```bash
./deploy.sh [OPTIONS]

Options:
  -e, --environment ENV    Set environment (dev|prod) [default: production]
  --build-only            Only build Docker image, don't deploy
  --skip-build            Skip building, only deploy existing image
  -h, --help              Show help message
```

## 🏗️ Architecture

### SSR Configuration
- **Server Entry**: `src/server.ts` - Express server with Angular Universal
- **App Server Module**: `src/app/app.server.module.ts` - Server-side app module
- **Main Server**: `src/main.server.ts` - Server bootstrap

### Docker Setup
- **Multi-stage build** for optimized production images
- **Development container** with hot reload
- **Production container** with Nginx reverse proxy
- **Health checks** for container monitoring

### Nginx Configuration
- **Reverse proxy** to Angular SSR server
- **Static asset caching** with long expiration
- **Gzip compression** for better performance
- **Security headers** for enhanced security
- **Rate limiting** for API protection

## 🔧 Configuration

### Environment Variables
```bash
NODE_ENV=production
PORT=4000
```

### Docker Compose Profiles
- `dev` - Development environment (port 4200)
- `prod` - Production environment (port 80/443)

## 📊 Performance Optimizations

### SSR Benefits
- **Faster initial page load** - Server renders HTML
- **Better SEO** - Search engines can crawl content
- **Improved Core Web Vitals** - Better LCP and FID scores
- **Social media sharing** - Proper meta tags for sharing

### Caching Strategy
- **Service Worker** caching for API responses
- **Nginx** static asset caching
- **Browser** caching with proper headers

## 🔍 Monitoring & Health Checks

### Health Check Endpoint
```
GET /health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600
}
```

### Docker Health Checks
- **Interval**: 30 seconds
- **Timeout**: 10 seconds
- **Retries**: 3
- **Start period**: 40 seconds

## 🚨 Troubleshooting

### Common Issues

1. **Build Failures**
   ```bash
   # Clear cache and rebuild
   rm -rf dist/ node_modules/.cache/
   npm ci
   npm run build:ssr
   ```

2. **SSR Hydration Issues**
   - Check for browser-only code in components
   - Use `isPlatformBrowser()` for browser-specific code
   - Ensure consistent server/client rendering

3. **Docker Issues**
   ```bash
   # Check container logs
   docker-compose logs fishtokri-ssr
   
   # Restart containers
   docker-compose down && docker-compose --profile prod up -d
   ```

### Performance Monitoring
```bash
# Check container resource usage
docker stats

# Monitor application logs
docker-compose logs -f fishtokri-ssr

# Check Nginx access logs
docker-compose exec nginx tail -f /var/log/nginx/access.log
```

## 🔐 Security Considerations

### Container Security
- **Non-root user** in production container
- **Minimal base image** (Alpine Linux)
- **Security headers** via Nginx
- **Rate limiting** for API endpoints

### Content Security Policy
- Configured in Nginx for XSS protection
- Allows necessary external resources (Razorpay, APIs)
- Blocks unauthorized script execution

## 📈 Scaling

### Horizontal Scaling
```yaml
# docker-compose.yml
services:
  fishtokri-ssr:
    deploy:
      replicas: 3
    # ... other config
```

### Load Balancing
- Nginx upstream configuration supports multiple backend servers
- Session affinity not required (stateless SSR)

## 🔄 CI/CD Integration

### GitHub Actions Example
```yaml
name: Deploy SSR
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build and Deploy
        run: |
          ./build-ssr.sh
          docker build -t fishtokri-ssr .
          # Deploy to your infrastructure
```

## 📞 Support

For issues related to SSR deployment:
1. Check the troubleshooting section above
2. Review container logs
3. Verify environment configuration
4. Test with development environment first
