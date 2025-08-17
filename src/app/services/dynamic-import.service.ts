import { Injectable, ComponentRef, ViewContainerRef, Injector } from '@angular/core';
import { Observable, from, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DynamicImportService {
  private loadedComponents = new Map<string, any>();
  private loadingComponents = new Map<string, Observable<any>>();

  constructor(private injector: Injector) {}

  // Dynamically load and create a component
  loadComponent<T>(
    componentPath: string,
    componentName: string,
    viewContainer: ViewContainerRef
  ): Observable<ComponentRef<T> | null> {
    // Check if component is already loaded
    if (this.loadedComponents.has(componentPath)) {
      const component = this.loadedComponents.get(componentPath);
      return of(this.createComponent(component[componentName], viewContainer));
    }

    // Check if component is currently loading
    if (this.loadingComponents.has(componentPath)) {
      return this.loadingComponents.get(componentPath)!.pipe(
        map(component => this.createComponent(component[componentName], viewContainer))
      );
    }

    // Load the component dynamically
    const loadObservable = from(this.importComponent(componentPath)).pipe(
      map(module => {
        this.loadedComponents.set(componentPath, module);
        this.loadingComponents.delete(componentPath);
        return this.createComponent(module[componentName], viewContainer);
      }),
      catchError(error => {
        console.error(`Failed to load component: ${componentPath}`, error);
        this.loadingComponents.delete(componentPath);
        return of(null);
      })
    );

    this.loadingComponents.set(componentPath, loadObservable);
    return loadObservable;
  }

  // Preload components for faster access
  preloadComponent(componentPath: string): Observable<any> {
    if (this.loadedComponents.has(componentPath)) {
      return of(this.loadedComponents.get(componentPath));
    }

    if (this.loadingComponents.has(componentPath)) {
      return this.loadingComponents.get(componentPath)!;
    }

    const loadObservable = from(this.importComponent(componentPath)).pipe(
      map(module => {
        this.loadedComponents.set(componentPath, module);
        this.loadingComponents.delete(componentPath);
        return module;
      }),
      catchError(error => {
        console.error(`Failed to preload component: ${componentPath}`, error);
        this.loadingComponents.delete(componentPath);
        return of(null);
      })
    );

    this.loadingComponents.set(componentPath, loadObservable);
    return loadObservable;
  }

  // Load JavaScript libraries dynamically
  loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if script is already loaded
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.defer = true;

      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load script: ${src}`));

      document.head.appendChild(script);
    });
  }

  // Load CSS dynamically
  loadCSS(href: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if CSS is already loaded
      if (document.querySelector(`link[href="${href}"]`)) {
        resolve();
        return;
      }

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;

      link.onload = () => resolve();
      link.onerror = () => reject(new Error(`Failed to load CSS: ${href}`));

      document.head.appendChild(link);
    });
  }

  // Load feature modules on demand
  loadFeatureModule(modulePath: string): Observable<any> {
    return from(import(modulePath)).pipe(
      catchError(error => {
        console.error(`Failed to load feature module: ${modulePath}`, error);
        return of(null);
      })
    );
  }

  // Intelligent preloading based on user behavior
  preloadBasedOnUserBehavior(userActions: string[]): void {
    const preloadMap: { [key: string]: string[] } = {
      'view-product': [
        './customer/main-components/product-page/product-page.component',
        './customer/shared-components/product-card/product-card.component'
      ],
      'add-to-cart': [
        './customer/main-components/checkout/checkout.component'
      ],
      'view-profile': [
        './customer/main-components/dashboard-page/dashboard-page.component'
      ]
    };

    userActions.forEach(action => {
      if (preloadMap[action]) {
        preloadMap[action].forEach(componentPath => {
          this.preloadComponent(componentPath).subscribe();
        });
      }
    });
  }

  // Adaptive loading based on device capabilities
  getLoadingStrategy(): 'eager' | 'lazy' | 'preload' {
    const connection = (navigator as any).connection;
    const memory = (navigator as any).deviceMemory;
    const cores = navigator.hardwareConcurrency;

    // Use eager loading for high-end devices with fast connections
    if (
      (!connection || ['4g'].includes(connection.effectiveType)) &&
      (!memory || memory >= 4) &&
      (!cores || cores >= 4)
    ) {
      return 'eager';
    }

    // Use preload for medium devices
    if (
      (!connection || ['3g', '4g'].includes(connection.effectiveType)) &&
      (!memory || memory >= 2)
    ) {
      return 'preload';
    }

    // Use lazy loading for low-end devices
    return 'lazy';
  }

  // Clean up loaded components
  cleanup(): void {
    this.loadedComponents.clear();
    this.loadingComponents.clear();
  }

  private async importComponent(componentPath: string): Promise<any> {
    // Dynamic import with error handling
    try {
      return await import(componentPath);
    } catch (error) {
      throw new Error(`Failed to import component: ${componentPath}`);
    }
  }

  private createComponent<T>(
    componentClass: any,
    viewContainer: ViewContainerRef
  ): ComponentRef<T> {
    viewContainer.clear();
    return viewContainer.createComponent(componentClass, {
      injector: this.injector
    });
  }

  // Get loading statistics
  getLoadingStats(): {
    loadedComponents: number;
    loadingComponents: number;
    totalMemoryUsage: string;
  } {
    return {
      loadedComponents: this.loadedComponents.size,
      loadingComponents: this.loadingComponents.size,
      totalMemoryUsage: this.estimateMemoryUsage()
    };
  }

  private estimateMemoryUsage(): string {
    // Rough estimation of memory usage
    const componentCount = this.loadedComponents.size;
    const estimatedMB = componentCount * 0.5; // Rough estimate: 0.5MB per component
    return `~${estimatedMB.toFixed(1)}MB`;
  }
}
