#!/bin/bash

# Deployment script for Angular SSR application
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Default values
ENVIRONMENT="production"
BUILD_ONLY=false
SKIP_BUILD=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        --build-only)
            BUILD_ONLY=true
            shift
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [OPTIONS]"
            echo "Options:"
            echo "  -e, --environment ENV    Set environment (dev|prod) [default: production]"
            echo "  --build-only            Only build Docker image, don't deploy"
            echo "  --skip-build            Skip building, only deploy existing image"
            echo "  -h, --help              Show this help message"
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            exit 1
            ;;
    esac
done

print_status "🚀 Starting deployment process for environment: $ENVIRONMENT"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Build the application if not skipping
if [ "$SKIP_BUILD" = false ]; then
    print_status "Building Angular SSR application..."
    ./build-ssr.sh
fi

# Build Docker image if not skipping
if [ "$SKIP_BUILD" = false ]; then
    print_status "Building Docker image..."
    docker build -t fishtokri-ssr:latest .
    print_success "Docker image built successfully!"
fi

# Stop here if build-only mode
if [ "$BUILD_ONLY" = true ]; then
    print_success "Build completed. Exiting as requested (--build-only)."
    exit 0
fi

# Deploy based on environment
case $ENVIRONMENT in
    dev|development)
        print_status "Deploying to development environment..."
        docker-compose --profile dev down
        docker-compose --profile dev up -d --build
        print_success "Development environment deployed!"
        print_status "Application available at: http://localhost:4200"
        ;;
    prod|production)
        print_status "Deploying to production environment..."
        docker-compose --profile prod down
        docker-compose --profile prod up -d
        print_success "Production environment deployed!"
        print_status "Application available at: http://localhost:80"
        print_status "Health check available at: http://localhost:80/health"
        ;;
    *)
        print_error "Unknown environment: $ENVIRONMENT"
        print_error "Supported environments: dev, development, prod, production"
        exit 1
        ;;
esac

# Show running containers
print_status "Running containers:"
docker-compose ps

# Show logs for a few seconds
print_status "Recent logs:"
docker-compose logs --tail=20

print_success "✅ Deployment completed successfully!"
print_status "Use 'docker-compose logs -f' to follow logs"
print_status "Use 'docker-compose down' to stop the application"
