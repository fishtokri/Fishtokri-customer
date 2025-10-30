#!/bin/bash

# Build script for Angular SSR application
set -e

echo "🚀 Starting Angular SSR build process..."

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

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version)
print_status "Node.js version: $NODE_VERSION"

# Check if Angular CLI is installed
if ! command -v ng &> /dev/null; then
    print_warning "Angular CLI not found. Installing globally..."
    npm install -g @angular/cli
fi

# Clean previous builds
print_status "Cleaning previous builds..."
rm -rf dist/
rm -rf node_modules/.cache/

# Install dependencies
print_status "Installing dependencies..."
npm ci

# Run tests (optional - comment out if you want to skip tests)
# print_status "Running tests..."
# npm run test -- --watch=false --browsers=ChromeHeadless

# Build the application for SSR
print_status "Building Angular application with SSR..."
npm run build:ssr

# Check if build was successful
if [ -d "dist/Fish-Tokri" ]; then
    print_success "Build completed successfully!"
    print_status "Build output location: dist/Fish-Tokri"
    
    # Display build size information
    if [ -d "dist/Fish-Tokri/browser" ]; then
        BROWSER_SIZE=$(du -sh dist/Fish-Tokri/browser | cut -f1)
        print_status "Browser bundle size: $BROWSER_SIZE"
    fi
    
    if [ -d "dist/Fish-Tokri/server" ]; then
        SERVER_SIZE=$(du -sh dist/Fish-Tokri/server | cut -f1)
        print_status "Server bundle size: $SERVER_SIZE"
    fi
    
    print_success "✅ Angular SSR build completed successfully!"
    print_status "You can now run the SSR server with: npm run serve:ssr"
    print_status "Or build Docker image with: docker build -t fishtokri-ssr ."
else
    print_error "Build failed! Please check the error messages above."
    exit 1
fi
