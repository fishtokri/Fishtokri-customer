import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';

export interface CDNConfig {
  baseUrl: string;
  imageFormats: string[];
  imageSizes: number[];
  enableWebP: boolean;
  enableAVIF: boolean;
  enableLazyLoading: boolean;
  enableResponsive: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CdnService {
  private config: CDNConfig = {
    baseUrl: 'https://api.fishtokri.com',
    imageFormats: ['avif', 'webp', 'jpg', 'png'],
    imageSizes: [320, 640, 768, 1024, 1280, 1920],
    enableWebP: true,
    enableAVIF: true,
    enableLazyLoading: true,
    enableResponsive: true
  };

  private supportedFormats: string[] = [];
  private devicePixelRatio = window.devicePixelRatio || 1;
  private viewportWidth = window.innerWidth;

  constructor() {
    this.detectSupportedFormats();
    this.setupViewportListener();
  }

  // Generate optimized image URL
  getOptimizedImageUrl(
    originalUrl: string,
    options: {
      width?: number;
      height?: number;
      quality?: number;
      format?: string;
      fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
    } = {}
  ): string {
    if (!originalUrl) return this.getPlaceholderUrl();

    // If it's already a full URL, use it as base
    const baseUrl = originalUrl.startsWith('http') ? '' : this.config.baseUrl;
    const fullUrl = `${baseUrl}${originalUrl}`;

    // For now, return the original URL with basic optimizations
    // In production, you would integrate with a CDN service like Cloudinary, ImageKit, etc.
    return this.buildOptimizedUrl(fullUrl, options);
  }

  // Generate responsive image srcset
  getResponsiveSrcSet(
    originalUrl: string,
    options: {
      quality?: number;
      format?: string;
      aspectRatio?: number;
    } = {}
  ): string {
    if (!this.config.enableResponsive) {
      return this.getOptimizedImageUrl(originalUrl, options);
    }

    const srcSet = this.config.imageSizes
      .filter(size => size <= this.viewportWidth * 2) // Only include relevant sizes
      .map(width => {
        const height = options.aspectRatio ? Math.round(width / options.aspectRatio) : undefined;
        const url = this.getOptimizedImageUrl(originalUrl, {
          ...options,
          width: Math.round(width * this.devicePixelRatio),
          height: height ? Math.round(height * this.devicePixelRatio) : undefined
        });
        return `${url} ${width}w`;
      })
      .join(', ');

    return srcSet;
  }

  // Get best supported image format
  getBestFormat(preferredFormat?: string): string {
    if (preferredFormat && this.supportedFormats.includes(preferredFormat)) {
      return preferredFormat;
    }

    // Return best supported format in order of preference
    for (const format of this.config.imageFormats) {
      if (this.supportedFormats.includes(format)) {
        return format;
      }
    }

    return 'jpg'; // Fallback
  }

  // Preload critical images
  preloadImage(url: string, options: { priority?: 'high' | 'low' } = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      // Set loading priority
      if (options.priority === 'high') {
        img.loading = 'eager';
      } else {
        img.loading = 'lazy';
      }

      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to preload image: ${url}`));
      
      img.src = this.getOptimizedImageUrl(url);
    });
  }

  // Preload multiple images
  preloadImages(urls: string[]): Observable<void[]> {
    const preloadPromises = urls.map(url => this.preloadImage(url));
    return from(Promise.all(preloadPromises));
  }

  // Get placeholder URL for loading states
  getPlaceholderUrl(width = 400, height = 300): string {
    // Generate a simple placeholder
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#f0f0f0"/>
        <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999">
          Loading...
        </text>
      </svg>
    `)}`;
  }

  // Get blur placeholder for progressive loading
  getBlurPlaceholder(originalUrl: string): string {
    // In production, this would generate a low-quality blur version
    return this.getOptimizedImageUrl(originalUrl, {
      width: 20,
      quality: 10
    });
  }

  // Optimize video URLs
  getOptimizedVideoUrl(
    originalUrl: string,
    options: {
      quality?: 'auto' | 'low' | 'medium' | 'high';
      format?: 'mp4' | 'webm' | 'av1';
    } = {}
  ): string {
    const baseUrl = originalUrl.startsWith('http') ? '' : this.config.baseUrl;
    const fullUrl = `${baseUrl}${originalUrl}`;

    // Add video optimization parameters
    const params = new URLSearchParams();
    
    if (options.quality) {
      params.append('quality', options.quality);
    }
    
    if (options.format) {
      params.append('format', options.format);
    }

    return `${fullUrl}${params.toString() ? '?' + params.toString() : ''}`;
  }

  // Asset versioning for cache busting
  getVersionedAssetUrl(assetPath: string, version?: string): string {
    const baseUrl = assetPath.startsWith('http') ? '' : this.config.baseUrl;
    const fullUrl = `${baseUrl}${assetPath}`;
    
    if (version) {
      const separator = fullUrl.includes('?') ? '&' : '?';
      return `${fullUrl}${separator}v=${version}`;
    }
    
    return fullUrl;
  }

  // Critical CSS inlining
  inlineCriticalCSS(cssContent: string): void {
    const style = document.createElement('style');
    style.textContent = cssContent;
    style.setAttribute('data-critical', 'true');
    document.head.appendChild(style);
  }

  // Lazy load non-critical CSS
  loadNonCriticalCSS(href: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.media = 'print'; // Load as print to avoid blocking
      link.onload = () => {
        link.media = 'all'; // Switch to all media types
        resolve();
      };
      link.onerror = () => reject(new Error(`Failed to load CSS: ${href}`));
      document.head.appendChild(link);
    });
  }

  // Font optimization
  preloadFont(fontUrl: string, fontDisplay = 'swap'): void {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    link.href = fontUrl;
    
    // Add font-display property
    const style = document.createElement('style');
    style.textContent = `
      @font-face {
        font-display: ${fontDisplay};
      }
    `;
    
    document.head.appendChild(link);
    document.head.appendChild(style);
  }

  // Resource hints
  addResourceHint(url: string, type: 'preload' | 'prefetch' | 'preconnect' | 'dns-prefetch'): void {
    const link = document.createElement('link');
    link.rel = type;
    
    if (type === 'preconnect' || type === 'dns-prefetch') {
      link.href = new URL(url).origin;
    } else {
      link.href = url;
    }
    
    if (type === 'preconnect') {
      link.crossOrigin = 'anonymous';
    }
    
    document.head.appendChild(link);
  }

  // Performance monitoring
  getAssetLoadingStats(): {
    totalAssets: number;
    loadedAssets: number;
    failedAssets: number;
    averageLoadTime: number;
  } {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    
    const assetResources = resources.filter(resource => 
      resource.name.includes('assets/') || 
      resource.name.includes('.jpg') || 
      resource.name.includes('.png') || 
      resource.name.includes('.webp') ||
      resource.name.includes('.css') ||
      resource.name.includes('.js')
    );

    const totalAssets = assetResources.length;
    const failedAssets = assetResources.filter(resource => 
      resource.transferSize === 0 && resource.decodedBodySize === 0
    ).length;
    const loadedAssets = totalAssets - failedAssets;
    
    const totalLoadTime = assetResources.reduce((sum, resource) =>
      sum + (resource.responseEnd - resource.responseStart), 0
    );
    const averageLoadTime = totalAssets > 0 ? totalLoadTime / totalAssets : 0;

    return {
      totalAssets,
      loadedAssets,
      failedAssets,
      averageLoadTime: Math.round(averageLoadTime)
    };
  }

  private detectSupportedFormats(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    
    // Check WebP support
    if (canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0) {
      this.supportedFormats.push('webp');
    }
    
    // Check AVIF support
    if (canvas.toDataURL('image/avif').indexOf('data:image/avif') === 0) {
      this.supportedFormats.push('avif');
    }
    
    // Always support JPEG and PNG
    this.supportedFormats.push('jpg', 'jpeg', 'png');
  }

  private setupViewportListener(): void {
    window.addEventListener('resize', () => {
      this.viewportWidth = window.innerWidth;
    });
  }

  private buildOptimizedUrl(url: string, options: any): string {
    // Basic URL building - in production, integrate with your CDN service
    const params = new URLSearchParams();
    
    if (options.width) params.append('w', options.width.toString());
    if (options.height) params.append('h', options.height.toString());
    if (options.quality) params.append('q', options.quality.toString());
    if (options.format) params.append('f', options.format);
    if (options.fit) params.append('fit', options.fit);
    
    const queryString = params.toString();
    return queryString ? `${url}?${queryString}` : url;
  }
}
