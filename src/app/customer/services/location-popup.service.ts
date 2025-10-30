import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LocationPopupService {
  private showPopup = new BehaviorSubject<boolean>(false);
  private popupShown = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  get showPopup$(): Observable<boolean> {
    return this.showPopup.asObservable();
  }

  // Check if popup should be shown
  shouldShowPopup(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const pinCode = localStorage.getItem('pinCode');
    const popupDismissed = localStorage.getItem('locationPopupDismissed');
    const currentTime = new Date().getTime();
    const dismissedTime = popupDismissed ? parseInt(popupDismissed) : 0;
    const hoursSinceDismissed = (currentTime - dismissedTime) / (1000 * 60 * 60);

    // Show popup if:
    // 1. No pincode is set
    // 2. Popup hasn't been shown in this session
    // 3. Popup was dismissed more than 24 hours ago (or never dismissed)
    return !pinCode && !this.popupShown && (hoursSinceDismissed > 24 || !popupDismissed);
  }

  // Trigger popup display
  triggerPopup(): void {
    if (this.shouldShowPopup()) {
      this.popupShown = true;
      this.showPopup.next(true);
      
      // Auto-trigger the existing modal
      setTimeout(() => {
        if (isPlatformBrowser(this.platformId)) {
          const locationBtn = document.getElementById('locationBtn');
          if (locationBtn) {
            locationBtn.click();
          }
        }
      }, 1000); // Delay to ensure DOM is ready
    }
  }

  // Hide popup
  hidePopup(): void {
    this.showPopup.next(false);
  }

  // Mark popup as dismissed
  dismissPopup(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('locationPopupDismissed', new Date().getTime().toString());
    }
    this.hidePopup();
  }

  // Reset popup state (for testing or when user logs out)
  resetPopupState(): void {
    this.popupShown = false;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('locationPopupDismissed');
    }
  }

  // Check if user is on a page that should show the popup
  isValidPageForPopup(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const currentUrl = window.location.pathname;
    const excludedPages = [
      '/privacy-policy',
      '/blog',
      '/faq',
      '/about-us',
      '/why-fishtokri',
      '/contact-us',
      '/terms-and-conditions',
      '/fssai-certificate'
    ];

    return !excludedPages.some(page => currentUrl.includes(page));
  }

  // Enhanced popup trigger with better UX
  smartTriggerPopup(): void {
    if (!this.isValidPageForPopup()) {
      return;
    }

    if (this.shouldShowPopup()) {
      // Show a subtle banner first, then the modal
      this.showLocationBanner();
      
      // Trigger modal after a short delay
      setTimeout(() => {
        this.triggerPopup();
      }, 2000);
    }
  }

  private showLocationBanner(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Create a subtle banner to inform user about location selection
    const banner = document.createElement('div');
    banner.id = 'location-banner';
    banner.className = 'location-banner';
    banner.innerHTML = `
      <div class="banner-content">
        <div class="banner-text">
          <i class="fas fa-map-marker-alt"></i>
          <span>Select your delivery location to see available products</span>
        </div>
        <button class="banner-btn" onclick="document.getElementById('locationBtn').click()">
          Choose Location
        </button>
        <button class="banner-close" onclick="this.parentElement.parentElement.remove()">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;

    // Add styles
    banner.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #1976d2, #1565c0);
      color: white;
      z-index: 9998;
      padding: 12px 16px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      animation: slideDown 0.3s ease-out;
    `;

    // Add banner styles to head
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideDown {
        from { transform: translateY(-100%); }
        to { transform: translateY(0); }
      }
      .location-banner .banner-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        max-width: 1200px;
        margin: 0 auto;
      }
      .location-banner .banner-text {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
      }
      .location-banner .banner-btn {
        background: rgba(255,255,255,0.2);
        border: 1px solid rgba(255,255,255,0.3);
        color: white;
        padding: 6px 16px;
        border-radius: 20px;
        cursor: pointer;
        font-size: 12px;
        transition: all 0.3s ease;
      }
      .location-banner .banner-btn:hover {
        background: rgba(255,255,255,0.3);
      }
      .location-banner .banner-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 4px;
        opacity: 0.8;
      }
      .location-banner .banner-close:hover {
        opacity: 1;
      }
      @media (max-width: 768px) {
        .location-banner .banner-content {
          flex-direction: column;
          gap: 8px;
          text-align: center;
        }
        .location-banner .banner-text {
          font-size: 12px;
        }
      }
    `;

    document.head.appendChild(style);
    document.body.insertBefore(banner, document.body.firstChild);

    // Auto-remove banner after 10 seconds
    setTimeout(() => {
      if (banner.parentNode) {
        banner.remove();
      }
    }, 10000);
  }

  // Get user's current location (if permission granted)
  getCurrentLocation(): Promise<{latitude: number, longitude: number} | null> {
    return new Promise((resolve) => {
      if (!isPlatformBrowser(this.platformId) || !navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Geolocation error:', error);
          resolve(null);
        },
        {
          timeout: 10000,
          enableHighAccuracy: false
        }
      );
    });
  }

  // Suggest pincode based on user's location (requires reverse geocoding API)
  async suggestPincodeFromLocation(): Promise<string | null> {
    const location = await this.getCurrentLocation();
    if (!location) {
      return null;
    }

    // In a real implementation, you would call a reverse geocoding API
    // For now, return null as this requires external API integration
    console.log('User location:', location);
    return null;
  }
}
