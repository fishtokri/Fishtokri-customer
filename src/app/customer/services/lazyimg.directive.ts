import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
    selector: 'img[appOptimizedImg]',
    standalone: false
})
export class LazyimgDirective implements OnInit {
  @Input() appOptimizedImg: string = '';
  @Input() alt: string = '';
  @Input() fallback: string = 'https://api.fishtokri.com/ProductImage/ProductImages/DefaultImage.png';

  constructor(private elementRef: ElementRef<HTMLImageElement>) {}

  ngOnInit() {
    const img = this.elementRef.nativeElement;

    // Set up lazy loading
    const supports = 'loading' in HTMLImageElement.prototype;
    if (supports) {
      img.setAttribute('loading', 'lazy');
    }

    // Set up WebP support detection and fallback
    this.setupOptimizedImage(img);
  }

  private setupOptimizedImage(img: HTMLImageElement) {
    // Check WebP support
    const webpSupported = this.supportsWebP();

    if (webpSupported && this.appOptimizedImg) {
      // Try WebP version first
      const webpUrl = this.convertToWebP(this.appOptimizedImg);

      // Create a test image to check if WebP version exists
      const testImg = new Image();
      testImg.onload = () => {
        img.src = webpUrl;
      };
      testImg.onerror = () => {
        // Fallback to original format
        img.src = this.appOptimizedImg || this.fallback;
      };
      testImg.src = webpUrl;
    } else {
      img.src = this.appOptimizedImg || this.fallback;
    }

    // Set alt text
    img.alt = this.alt;

    // Add error handling
    img.onerror = () => {
      img.src = this.fallback;
    };
  }

  private supportsWebP(): boolean {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  }

  private convertToWebP(url: string): string {
    // Simple conversion - replace common extensions with .webp
    return url.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  }
}
