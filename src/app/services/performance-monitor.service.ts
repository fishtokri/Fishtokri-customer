import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface PerformanceMetrics {
  // Core Web Vitals
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  
  // Loading Performance
  ttfb?: number; // Time to First Byte
  fcp?: number; // First Contentful Paint
  domContentLoaded?: number;
  loadComplete?: number;
  
  // Runtime Performance
  memoryUsage?: number;
  jsHeapSize?: number;
  
  // Custom Metrics
  routeChangeTime?: number;
  apiResponseTime?: number;
  imageLoadTime?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PerformanceMonitorService {
  private metrics = new BehaviorSubject<PerformanceMetrics>({});
  private observer?: PerformanceObserver;
  private navigationStartTime = performance.now();

  constructor() {
    this.initializePerformanceMonitoring();
  }

  get metrics$(): Observable<PerformanceMetrics> {
    return this.metrics.asObservable();
  }

  getCurrentMetrics(): PerformanceMetrics {
    return this.metrics.value;
  }

  private initializePerformanceMonitoring(): void {
    // Monitor Core Web Vitals
    this.observeWebVitals();
    
    // Monitor navigation timing
    this.observeNavigationTiming();
    
    // Monitor resource loading
    this.observeResourceTiming();
    
    // Monitor memory usage
    this.observeMemoryUsage();
    
    // Monitor long tasks
    this.observeLongTasks();
  }

  private observeWebVitals(): void {
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint
      this.createObserver('largest-contentful-paint', (entries) => {
        const lcp = entries[entries.length - 1].startTime;
        this.updateMetrics({ lcp });
      });

      // First Input Delay
      this.createObserver('first-input', (entries) => {
        const fid = entries[0].processingStart - entries[0].startTime;
        this.updateMetrics({ fid });
      });

      // Cumulative Layout Shift
      this.createObserver('layout-shift', (entries) => {
        let cls = 0;
        for (const entry of entries) {
          if (!(entry as any).hadRecentInput) {
            cls += (entry as any).value;
          }
        }
        this.updateMetrics({ cls });
      });
    }
  }

  private observeNavigationTiming(): void {
    if ('performance' in window && 'getEntriesByType' in performance) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        const metrics: PerformanceMetrics = {
          ttfb: navigation.responseStart - navigation.requestStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart
        };
        
        this.updateMetrics(metrics);
      }
    }
  }

  private observeResourceTiming(): void {
    this.createObserver('resource', (entries) => {
      const imageEntries = entries.filter(entry => 
        entry.name.includes('.jpg') || 
        entry.name.includes('.png') || 
        entry.name.includes('.webp') ||
        entry.name.includes('.avif')
      );
      
      if (imageEntries.length > 0) {
        const avgImageLoadTime = imageEntries.reduce((sum, entry) => 
          sum + (entry.responseEnd - entry.requestStart), 0
        ) / imageEntries.length;
        
        this.updateMetrics({ imageLoadTime: avgImageLoadTime });
      }
    });
  }

  private observeMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const metrics: PerformanceMetrics = {
        memoryUsage: memory.usedJSHeapSize / 1024 / 1024, // MB
        jsHeapSize: memory.totalJSHeapSize / 1024 / 1024 // MB
      };
      
      this.updateMetrics(metrics);
      
      // Update memory metrics periodically
      setInterval(() => {
        const currentMemory = (performance as any).memory;
        this.updateMetrics({
          memoryUsage: currentMemory.usedJSHeapSize / 1024 / 1024,
          jsHeapSize: currentMemory.totalJSHeapSize / 1024 / 1024
        });
      }, 30000); // Every 30 seconds
    }
  }

  private observeLongTasks(): void {
    this.createObserver('longtask', (entries) => {
      entries.forEach(entry => {
        console.warn(`Long task detected: ${entry.duration}ms`, entry);
        
        // Track long tasks that might affect user experience
        if (entry.duration > 50) {
          this.reportLongTask(entry.duration, entry.startTime);
        }
      });
    });
  }

  private createObserver(entryType: string, callback: (entries: PerformanceEntry[]) => void): void {
    try {
      const observer = new PerformanceObserver((list) => {
        callback(list.getEntries());
      });
      
      observer.observe({ entryTypes: [entryType] });
    } catch (error) {
      console.warn(`Failed to observe ${entryType}:`, error);
    }
  }

  private updateMetrics(newMetrics: Partial<PerformanceMetrics>): void {
    const currentMetrics = this.metrics.value;
    this.metrics.next({ ...currentMetrics, ...newMetrics });
  }

  // Custom performance tracking methods
  markRouteChange(routeName: string): void {
    const startTime = performance.now();
    
    // Mark the start of route change
    performance.mark(`route-change-start-${routeName}`);
    
    // Measure route change time after next tick
    setTimeout(() => {
      performance.mark(`route-change-end-${routeName}`);
      performance.measure(
        `route-change-${routeName}`,
        `route-change-start-${routeName}`,
        `route-change-end-${routeName}`
      );
      
      const measure = performance.getEntriesByName(`route-change-${routeName}`)[0];
      this.updateMetrics({ routeChangeTime: measure.duration });
    }, 0);
  }

  markApiCall(apiName: string, startTime: number): void {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    performance.mark(`api-call-${apiName}`);
    this.updateMetrics({ apiResponseTime: duration });
  }

  // Performance scoring
  getPerformanceScore(): number {
    const metrics = this.getCurrentMetrics();
    let score = 100;
    
    // LCP scoring (0-40 points)
    if (metrics.lcp) {
      if (metrics.lcp > 4000) score -= 40;
      else if (metrics.lcp > 2500) score -= 20;
      else if (metrics.lcp > 1200) score -= 10;
    }
    
    // FID scoring (0-30 points)
    if (metrics.fid) {
      if (metrics.fid > 300) score -= 30;
      else if (metrics.fid > 100) score -= 15;
      else if (metrics.fid > 50) score -= 5;
    }
    
    // CLS scoring (0-30 points)
    if (metrics.cls) {
      if (metrics.cls > 0.25) score -= 30;
      else if (metrics.cls > 0.1) score -= 15;
      else if (metrics.cls > 0.05) score -= 5;
    }
    
    return Math.max(0, score);
  }

  // Generate performance report
  generateReport(): {
    score: number;
    metrics: PerformanceMetrics;
    recommendations: string[];
  } {
    const metrics = this.getCurrentMetrics();
    const score = this.getPerformanceScore();
    const recommendations: string[] = [];
    
    // Generate recommendations based on metrics
    if (metrics.lcp && metrics.lcp > 2500) {
      recommendations.push('Optimize Largest Contentful Paint by reducing image sizes and improving server response times');
    }
    
    if (metrics.fid && metrics.fid > 100) {
      recommendations.push('Reduce First Input Delay by optimizing JavaScript execution and reducing main thread blocking');
    }
    
    if (metrics.cls && metrics.cls > 0.1) {
      recommendations.push('Improve Cumulative Layout Shift by setting explicit dimensions for images and avoiding dynamic content insertion');
    }
    
    if (metrics.memoryUsage && metrics.memoryUsage > 50) {
      recommendations.push('High memory usage detected. Consider implementing memory optimization strategies');
    }
    
    return {
      score,
      metrics,
      recommendations
    };
  }

  private reportLongTask(duration: number, startTime: number): void {
    // In production, you might want to send this to an analytics service
    console.warn(`Performance Warning: Long task of ${duration.toFixed(2)}ms detected at ${startTime.toFixed(2)}ms`);
  }

  // Cleanup
  disconnect(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}
