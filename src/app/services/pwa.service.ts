import { Injectable } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { BehaviorSubject, filter, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PwaService {
  private promptEvent: any;
  private isOnline = new BehaviorSubject<boolean>(navigator.onLine);
  private updateAvailable = new BehaviorSubject<boolean>(false);

  constructor(private swUpdate: SwUpdate) {
    this.initializeNetworkStatus();
    this.initializeUpdateNotifications();
    this.initializeInstallPrompt();
  }

  // Network status monitoring
  get isOnline$() {
    return this.isOnline.asObservable();
  }

  // Update availability monitoring
  get updateAvailable$() {
    return this.updateAvailable.asObservable();
  }

  private initializeNetworkStatus() {
    window.addEventListener('online', () => {
      this.isOnline.next(true);
    });

    window.addEventListener('offline', () => {
      this.isOnline.next(false);
    });
  }

  private initializeUpdateNotifications() {
    if (this.swUpdate.isEnabled) {
      // Check for updates every 6 hours
      setInterval(() => {
        this.swUpdate.checkForUpdate();
      }, 6 * 60 * 60 * 1000);

      // Listen for version updates
      this.swUpdate.versionUpdates
        .pipe(
          filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'),
          map(evt => evt.currentVersion !== evt.latestVersion)
        )
        .subscribe(() => {
          this.updateAvailable.next(true);
        });
    }
  }

  private initializeInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later
      this.promptEvent = e;
    });
  }

  // Install PWA
  async installPwa(): Promise<boolean> {
    if (!this.promptEvent) {
      return false;
    }

    try {
      // Show the install prompt
      this.promptEvent.prompt();
      
      // Wait for the user to respond to the prompt
      const result = await this.promptEvent.userChoice;
      
      // Clear the saved prompt since it can only be used once
      this.promptEvent = null;
      
      return result.outcome === 'accepted';
    } catch (error) {
      console.error('Error installing PWA:', error);
      return false;
    }
  }

  // Check if PWA can be installed
  canInstall(): boolean {
    return !!this.promptEvent;
  }

  // Check if running as PWA
  isPwa(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches ||
           (window.navigator as any).standalone === true;
  }

  // Apply update
  async applyUpdate(): Promise<void> {
    if (this.swUpdate.isEnabled) {
      await this.swUpdate.activateUpdate();
      window.location.reload();
    }
  }

  // Share API
  async share(data: { title?: string; text?: string; url?: string }): Promise<boolean> {
    if (navigator.share) {
      try {
        await navigator.share(data);
        return true;
      } catch (error) {
        console.error('Error sharing:', error);
        return false;
      }
    }
    
    // Fallback to clipboard
    if (navigator.clipboard && data.url) {
      try {
        await navigator.clipboard.writeText(data.url);
        return true;
      } catch (error) {
        console.error('Error copying to clipboard:', error);
        return false;
      }
    }
    
    return false;
  }

  // Badge API for notifications
  setBadge(count: number): void {
    if ('setAppBadge' in navigator) {
      (navigator as any).setAppBadge(count);
    }
  }

  clearBadge(): void {
    if ('clearAppBadge' in navigator) {
      (navigator as any).clearAppBadge();
    }
  }

  // Wake Lock API to prevent screen from sleeping during checkout
  private wakeLock: any = null;

  async requestWakeLock(): Promise<boolean> {
    if ('wakeLock' in navigator) {
      try {
        this.wakeLock = await (navigator as any).wakeLock.request('screen');
        return true;
      } catch (error) {
        console.error('Error requesting wake lock:', error);
        return false;
      }
    }
    return false;
  }

  releaseWakeLock(): void {
    if (this.wakeLock) {
      this.wakeLock.release();
      this.wakeLock = null;
    }
  }

  // Vibration API for feedback
  vibrate(pattern: number | number[]): boolean {
    if ('vibrate' in navigator) {
      return navigator.vibrate(pattern);
    }
    return false;
  }

  // Device orientation
  getOrientation(): string {
    if (screen.orientation) {
      return screen.orientation.type;
    }
    return 'unknown';
  }

  // Battery API
  async getBatteryInfo(): Promise<any> {
    if ('getBattery' in navigator) {
      try {
        return await (navigator as any).getBattery();
      } catch (error) {
        console.error('Error getting battery info:', error);
        return null;
      }
    }
    return null;
  }

  // Connection API
  getConnectionInfo(): any {
    return (navigator as any).connection || 
           (navigator as any).mozConnection || 
           (navigator as any).webkitConnection;
  }

  // Check if device is low-end
  isLowEndDevice(): boolean {
    const connection = this.getConnectionInfo();
    const memory = (navigator as any).deviceMemory;
    const cores = navigator.hardwareConcurrency;

    // Consider device low-end if:
    // - Memory is less than 4GB
    // - CPU cores are less than 4
    // - Connection is slow (2G/3G)
    return (memory && memory < 4) || 
           (cores && cores < 4) || 
           (connection && ['slow-2g', '2g', '3g'].includes(connection.effectiveType));
  }

  // Adaptive loading based on device capabilities
  shouldUseReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  shouldUseDarkMode(): boolean {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  // Performance monitoring
  getPerformanceMetrics(): any {
    if ('performance' in window) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        loadTime: navigation.loadEventEnd - navigation.loadEventStart,
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
        firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0
      };
    }
    return null;
  }
}
