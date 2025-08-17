import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, Input, Output, EventEmitter } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ProductCartService } from '../../services/product-cart.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-zip-code-popup',
  template: `
    <div class="zip-code-overlay" *ngIf="isVisible" (click)="onOverlayClick($event)">
      <div class="zip-code-modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h4>Choose Your Delivery Location</h4>
          <p>Enter your pincode to see available products in your area</p>
          <button class="close-btn" (click)="closePopup()" *ngIf="allowClose">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="location-icon">
            <i class="fas fa-map-marker-alt"></i>
          </div>
          
          <div class="input-section">
            <div class="input-group">
              <input
                type="text"
                class="pincode-input"
                [(ngModel)]="pincode"
                placeholder="Enter 6-digit pincode"
                maxlength="6"
                (keypress)="validateNumber($event)"
                (input)="onPincodeChange()"
                (keyup.enter)="submitPincode()"
                #pincodeInput>
              <button 
                class="submit-btn"
                [class.active]="isValidPincode"
                [disabled]="!isValidPincode"
                (click)="submitPincode()">
                <i class="fas fa-arrow-right"></i>
              </button>
            </div>
            <div class="input-hint" *ngIf="!isValidPincode && pincode.length > 0">
              Please enter a valid 6-digit pincode
            </div>
          </div>

          <div class="popular-areas" *ngIf="popularAreas.length > 0">
            <h6>Popular Areas:</h6>
            <div class="area-chips">
              <button 
                *ngFor="let area of popularAreas" 
                class="area-chip"
                (click)="selectArea(area)">
                {{ area.name }}
              </button>
            </div>
          </div>

          <div class="location-detect" *ngIf="canDetectLocation">
            <button class="detect-btn" (click)="detectLocation()" [disabled]="isDetecting">
              <i class="fas fa-location-arrow" [class.fa-spin]="isDetecting"></i>
              {{ isDetecting ? 'Detecting...' : 'Use Current Location' }}
            </button>
          </div>
        </div>

        <div class="modal-footer">
          <p class="delivery-info">
            <i class="fas fa-truck"></i>
            Free delivery on orders above ₹500
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .zip-code-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.3s ease-out;
    }

    .zip-code-modal {
      background: white;
      border-radius: 16px;
      padding: 0;
      max-width: 480px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s ease-out;
    }

    .modal-header {
      padding: 24px 24px 16px;
      text-align: center;
      position: relative;
      border-bottom: 1px solid #f0f0f0;

      h4 {
        margin: 0 0 8px 0;
        color: #333;
        font-size: 20px;
        font-weight: 600;
      }

      p {
        margin: 0;
        color: #666;
        font-size: 14px;
      }

      .close-btn {
        position: absolute;
        top: 16px;
        right: 16px;
        background: none;
        border: none;
        font-size: 18px;
        color: #999;
        cursor: pointer;
        padding: 8px;
        border-radius: 50%;
        transition: all 0.2s ease;

        &:hover {
          background: #f5f5f5;
          color: #333;
        }
      }
    }

    .modal-body {
      padding: 24px;
    }

    .location-icon {
      text-align: center;
      margin-bottom: 24px;

      i {
        font-size: 48px;
        color: #1976d2;
      }
    }

    .input-section {
      margin-bottom: 24px;
    }

    .input-group {
      display: flex;
      border: 2px solid #e0e0e0;
      border-radius: 12px;
      overflow: hidden;
      transition: border-color 0.2s ease;

      &:focus-within {
        border-color: #1976d2;
      }
    }

    .pincode-input {
      flex: 1;
      padding: 16px 20px;
      border: none;
      outline: none;
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 1px;

      &::placeholder {
        color: #999;
        font-weight: normal;
      }
    }

    .submit-btn {
      background: #e0e0e0;
      border: none;
      padding: 16px 20px;
      cursor: pointer;
      transition: all 0.2s ease;
      color: #999;

      &.active {
        background: #1976d2;
        color: white;

        &:hover {
          background: #1565c0;
        }
      }

      &:disabled {
        cursor: not-allowed;
      }
    }

    .input-hint {
      margin-top: 8px;
      font-size: 12px;
      color: #f44336;
    }

    .popular-areas {
      margin-bottom: 24px;

      h6 {
        margin: 0 0 12px 0;
        color: #333;
        font-size: 14px;
        font-weight: 600;
      }
    }

    .area-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .area-chip {
      background: #f5f5f5;
      border: 1px solid #e0e0e0;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: #1976d2;
        color: white;
        border-color: #1976d2;
      }
    }

    .location-detect {
      text-align: center;
      margin-bottom: 16px;
    }

    .detect-btn {
      background: #f8f9fa;
      border: 1px solid #e0e0e0;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      color: #666;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;

      &:hover:not(:disabled) {
        background: #e3f2fd;
        border-color: #1976d2;
        color: #1976d2;
      }

      &:disabled {
        cursor: not-allowed;
        opacity: 0.7;
      }
    }

    .modal-footer {
      padding: 16px 24px 24px;
      text-align: center;
      border-top: 1px solid #f0f0f0;
    }

    .delivery-info {
      margin: 0;
      font-size: 13px;
      color: #4caf50;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @media (max-width: 480px) {
      .zip-code-modal {
        width: 95%;
        margin: 20px;
      }

      .modal-header {
        padding: 20px 20px 16px;

        h4 {
          font-size: 18px;
        }
      }

      .modal-body {
        padding: 20px;
      }

      .location-icon i {
        font-size: 40px;
      }

      .pincode-input {
        padding: 14px 16px;
        font-size: 15px;
      }

      .submit-btn {
        padding: 14px 16px;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ZipCodePopupComponent implements OnInit, OnDestroy {
  @Input() isVisible: boolean = false;
  @Input() allowClose: boolean = true;
  @Output() pincodeSelected = new EventEmitter<string>();
  @Output() popupClosed = new EventEmitter<void>();

  private destroy$ = new Subject<void>();
  
  pincode: string = '';
  isValidPincode: boolean = false;
  isDetecting: boolean = false;
  canDetectLocation: boolean = false;

  popularAreas = [
    { name: 'Mumbai', pincode: '400001' },
    { name: 'Thane', pincode: '400601' },
    { name: 'Pune', pincode: '411001' },
    { name: 'Vasai', pincode: '401202' },
    { name: 'Vashi', pincode: '400703' }
  ];

  constructor(
    private authService: AuthService,
    private cartService: ProductCartService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.canDetectLocation = 'geolocation' in navigator;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  validateNumber(event: KeyboardEvent): void {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  onPincodeChange(): void {
    this.isValidPincode = this.pincode.length === 6 && /^\d{6}$/.test(this.pincode);
    this.cdr.markForCheck();
  }

  submitPincode(): void {
    if (!this.isValidPincode) return;

    this.authService.storeProduct(this.pincode)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          if (res?.data) {
            this.cartService.setStoreIdLocalStorage(res.data);
            localStorage.setItem('pinCode', this.pincode);
            this.authService.updatePinCode(this.pincode);
            this.pincodeSelected.emit(this.pincode);
            this.closePopup();
            this.toastr.success('Delivery location updated successfully!');
          } else {
            this.toastr.warning(res?.message || 'Service not available in your area');
          }
        },
        error: (error) => {
          console.error('Error validating pincode:', error);
          this.toastr.error('Failed to validate pincode. Please try again.');
        }
      });
  }

  selectArea(area: any): void {
    this.pincode = area.pincode;
    this.onPincodeChange();
    this.submitPincode();
  }

  detectLocation(): void {
    if (!this.canDetectLocation) return;

    this.isDetecting = true;
    this.cdr.markForCheck();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // In a real implementation, you would use reverse geocoding
        // to get the pincode from coordinates
        this.isDetecting = false;
        this.toastr.info('Location detected! Please enter your pincode manually.');
        this.cdr.markForCheck();
      },
      (error) => {
        this.isDetecting = false;
        this.toastr.warning('Unable to detect location. Please enter pincode manually.');
        this.cdr.markForCheck();
      },
      {
        timeout: 10000,
        enableHighAccuracy: false
      }
    );
  }

  closePopup(): void {
    if (this.allowClose) {
      this.isVisible = false;
      this.popupClosed.emit();
      this.cdr.markForCheck();
    }
  }

  onOverlayClick(event: Event): void {
    if (this.allowClose) {
      this.closePopup();
    }
  }
}
