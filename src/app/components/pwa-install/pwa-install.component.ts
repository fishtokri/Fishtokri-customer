import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { PwaService } from '../../services/pwa.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-pwa-install',
  template: `
    <div class="pwa-install-banner" *ngIf="showInstallBanner" [@slideIn]>
      <div class="banner-content">
        <div class="banner-icon">
          <img src="assets/favicon/fishtokrifavicon.png" alt="FishTokri" width="40" height="40">
        </div>
        <div class="banner-text">
          <h4>Install FishTokri App</h4>
          <p>Get faster access and offline features</p>
        </div>
        <div class="banner-actions">
          <button class="btn-install" (click)="installApp()">
            <i class="fas fa-download"></i>
            Install
          </button>
          <button class="btn-close" (click)="dismissBanner()">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Update Available Banner -->
    <div class="update-banner" *ngIf="showUpdateBanner" [@slideIn]>
      <div class="banner-content">
        <div class="banner-icon">
          <i class="fas fa-sync-alt"></i>
        </div>
        <div class="banner-text">
          <h4>Update Available</h4>
          <p>A new version of FishTokri is ready</p>
        </div>
        <div class="banner-actions">
          <button class="btn-update" (click)="updateApp()">
            <i class="fas fa-refresh"></i>
            Update
          </button>
          <button class="btn-close" (click)="dismissUpdateBanner()">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Offline Banner -->
    <div class="offline-banner" *ngIf="showOfflineBanner" [@slideIn]>
      <div class="banner-content">
        <div class="banner-icon">
          <i class="fas fa-wifi" [class.offline]="!isOnline"></i>
        </div>
        <div class="banner-text">
          <h4 *ngIf="!isOnline">You're Offline</h4>
          <h4 *ngIf="isOnline">Back Online</h4>
          <p *ngIf="!isOnline">Some features may be limited</p>
          <p *ngIf="isOnline">All features are now available</p>
        </div>
        <div class="banner-actions" *ngIf="isOnline">
          <button class="btn-close" (click)="dismissOfflineBanner()">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pwa-install-banner,
    .update-banner,
    .offline-banner {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #1976d2, #1565c0);
      color: white;
      z-index: 9999;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    }

    .update-banner {
      background: linear-gradient(135deg, #4caf50, #388e3c);
    }

    .offline-banner {
      background: linear-gradient(135deg, #ff9800, #f57c00);
    }

    .offline-banner.online {
      background: linear-gradient(135deg, #4caf50, #388e3c);
    }

    .banner-content {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .banner-icon {
      margin-right: 12px;
      display: flex;
      align-items: center;
    }

    .banner-icon img {
      border-radius: 8px;
    }

    .banner-icon i {
      font-size: 24px;
    }

    .banner-icon i.offline {
      opacity: 0.6;
    }

    .banner-text {
      flex: 1;
      margin-right: 16px;
    }

    .banner-text h4 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 600;
    }

    .banner-text p {
      margin: 0;
      font-size: 14px;
      opacity: 0.9;
    }

    .banner-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .btn-install,
    .btn-update,
    .btn-close {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .btn-install:hover,
    .btn-update:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
    }

    .btn-close {
      padding: 8px;
      border-radius: 50%;
      min-width: auto;
    }

    .btn-close:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    @media (max-width: 768px) {
      .banner-content {
        padding: 10px 12px;
      }

      .banner-text h4 {
        font-size: 14px;
      }

      .banner-text p {
        font-size: 12px;
      }

      .btn-install,
      .btn-update {
        padding: 6px 12px;
        font-size: 12px;
      }

      .btn-close {
        padding: 6px;
      }
    }
  `],
  animations: [
    // Add slide-in animation
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class PwaInstallComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  showInstallBanner = false;
  showUpdateBanner = false;
  showOfflineBanner = false;
  isOnline = true;

  constructor(
    private pwaService: PwaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Check if PWA can be installed
    setTimeout(() => {
      if (this.pwaService.canInstall() && !this.pwaService.isPwa()) {
        this.showInstallBanner = true;
        this.cdr.markForCheck();
      }
    }, 3000); // Show after 3 seconds

    // Listen for update availability
    this.pwaService.updateAvailable$
      .pipe(takeUntil(this.destroy$))
      .subscribe(available => {
        this.showUpdateBanner = available;
        this.cdr.markForCheck();
      });

    // Listen for network status
    this.pwaService.isOnline$
      .pipe(takeUntil(this.destroy$))
      .subscribe(online => {
        const wasOffline = !this.isOnline;
        this.isOnline = online;
        
        // Show banner when going offline or coming back online
        if (!online || (online && wasOffline)) {
          this.showOfflineBanner = true;
          
          // Auto-hide online banner after 3 seconds
          if (online) {
            setTimeout(() => {
              this.showOfflineBanner = false;
              this.cdr.markForCheck();
            }, 3000);
          }
        }
        
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async installApp() {
    const installed = await this.pwaService.installPwa();
    if (installed) {
      this.showInstallBanner = false;
      this.cdr.markForCheck();
    }
  }

  async updateApp() {
    await this.pwaService.applyUpdate();
  }

  dismissBanner() {
    this.showInstallBanner = false;
    this.cdr.markForCheck();
  }

  dismissUpdateBanner() {
    this.showUpdateBanner = false;
    this.cdr.markForCheck();
  }

  dismissOfflineBanner() {
    this.showOfflineBanner = false;
    this.cdr.markForCheck();
  }
}
