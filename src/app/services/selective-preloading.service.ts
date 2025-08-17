import { Injectable } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of, timer } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class SelectivePreloadingService implements PreloadingStrategy {
  private preloadedModules: string[] = [];

  preload(route: Route, load: () => Observable<any>): Observable<any> {
    // Check if module should be preloaded based on route data
    if (route.data && route.data['preload']) {
      const priority = route.data['priority'] || 'medium';
      const delay = this.getDelayByPriority(priority);
      
      console.log(`Preloading module: ${route.path} with priority: ${priority}`);
      
      // Add to preloaded modules list
      if (route.path) {
        this.preloadedModules.push(route.path);
      }
      
      // Preload with delay based on priority
      return timer(delay).pipe(
        mergeMap(() => load())
      );
    }
    
    return of(null);
  }

  private getDelayByPriority(priority: string): number {
    switch (priority) {
      case 'high':
        return 0; // Immediate
      case 'medium':
        return 2000; // 2 seconds
      case 'low':
        return 5000; // 5 seconds
      default:
        return 1000; // 1 second default
    }
  }

  getPreloadedModules(): string[] {
    return this.preloadedModules;
  }

  // Check if device/network conditions are suitable for preloading
  shouldPreload(): boolean {
    // Check network conditions
    const connection = (navigator as any).connection;
    if (connection) {
      // Don't preload on slow connections
      if (['slow-2g', '2g'].includes(connection.effectiveType)) {
        return false;
      }
      
      // Don't preload if user has data saver enabled
      if (connection.saveData) {
        return false;
      }
    }

    // Check device memory
    const memory = (navigator as any).deviceMemory;
    if (memory && memory < 2) {
      return false; // Don't preload on low-memory devices
    }

    // Check battery level
    if ('getBattery' in navigator) {
      navigator.getBattery().then((battery: any) => {
        if (battery.level < 0.2) {
          return false; // Don't preload when battery is low
        }
      });
    }

    return true;
  }
}
