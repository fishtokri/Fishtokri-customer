import { Component, Input, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CdnService } from '../../../services/cdn.service';

@Component({
  selector: 'app-optimized-image',
  template: `
    <picture class="optimized-image-container">
      <!-- AVIF source for modern browsers -->
      <source
        [srcset]="avifSrcSet"
        type="image/avif"
        [sizes]="sizes"
        *ngIf="avifSrcSet">

      <!-- WebP source for modern browsers -->
      <source
        [srcset]="webpSrcSet"
        type="image/webp"
        [sizes]="sizes"
        *ngIf="webpSrcSet">

      <!-- JPEG/PNG fallback -->
      <source
        [srcset]="fallbackSrcSet"
        [type]="imageType"
        [sizes]="sizes">

      <!-- Final fallback img tag -->
      <img
        [src]="optimizedSrc"
        [alt]="alt"
        [class]="imageClass + (isLoading ? ' loading' : '')"
        [style.width]="width"
        [style.height]="height"
        [loading]="loadingStrategy"
        (error)="onImageError($event)"
        (load)="onImageLoad($event)">

      <!-- Loading placeholder -->
      <div class="image-placeholder" *ngIf="isLoading && showPlaceholder">
        <div class="placeholder-shimmer"></div>
      </div>
    </picture>
  `,
  styles: [`
    .optimized-image-container {
      display: block;
      width: 100%;
      position: relative;
      overflow: hidden;
    }

    .optimized-image-container img {
      width: 100%;
      height: auto;
      transition: opacity 0.3s ease;
      display: block;
    }

    .loading {
      opacity: 0.7;
    }

    .image-placeholder {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .placeholder-shimmer {
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* Responsive image optimization */
    @media (max-width: 768px) {
      .optimized-image-container img {
        max-width: 100%;
        height: auto;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class OptimizedImageComponent implements OnInit {
  @Input() src: string = '';
  @Input() alt: string = '';
  @Input() width: string = 'auto';
  @Input() height: string = 'auto';
  @Input() imageClass: string = '';
  @Input() fallbackSrc: string = 'https://api.fishtokri.com/ProductImage/ProductImages/DefaultImage.png';
  @Input() sizes: string = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw';
  @Input() quality: number = 80;
  @Input() showPlaceholder: boolean = true;

  avifSrcSet: string = '';
  webpSrcSet: string = '';
  fallbackSrcSet: string = '';
  optimizedSrc: string = '';
  imageType: string = 'image/jpeg';
  loadingStrategy: 'lazy' | 'eager' = 'lazy';
  isLoading: boolean = true;

  constructor(
    private cdnService: CdnService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.setupOptimizedSources();
  }

  private setupOptimizedSources() {
    if (!this.src) {
      this.optimizedSrc = this.fallbackSrc;
      return;
    }

    // Get optimized URLs using CDN service
    const baseOptions = {
      quality: this.quality,
      width: this.parseSize(this.width),
      height: this.parseSize(this.height)
    };

    // Generate responsive srcsets for different formats
    this.avifSrcSet = this.cdnService.getResponsiveSrcSet(this.src, {
      ...baseOptions,
      format: 'avif'
    });

    this.webpSrcSet = this.cdnService.getResponsiveSrcSet(this.src, {
      ...baseOptions,
      format: 'webp'
    });

    this.fallbackSrcSet = this.cdnService.getResponsiveSrcSet(this.src, {
      ...baseOptions,
      format: this.cdnService.getBestFormat('jpg')
    });

    // Single optimized source for the img tag
    this.optimizedSrc = this.cdnService.getOptimizedImageUrl(this.src, baseOptions);

    // Determine image type
    this.imageType = this.getImageType(this.src);
  }

  private convertToWebP(url: string): string {
    // Convert common image formats to WebP
    return url.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  }

  private getImageType(url: string): string {
    const extension = url.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'webp':
        return 'image/webp';
      default:
        return 'image/jpeg';
    }
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (img.src !== this.fallbackSrc) {
      img.src = this.fallbackSrc;
    }
  }

  onImageLoad(event: Event) {
    const img = event.target as HTMLImageElement;
    img.classList.remove('loading');
    this.isLoading = false;
    this.cdr.markForCheck();
  }

  private parseSize(size: string): number | undefined {
    if (size === 'auto' || !size) return undefined;
    const parsed = parseInt(size.replace('px', ''), 10);
    return isNaN(parsed) ? undefined : parsed;
  }
}
