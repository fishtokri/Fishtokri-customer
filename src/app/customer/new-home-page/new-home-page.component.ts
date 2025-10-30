import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectionStrategy, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { ToastrService } from 'ngx-toastr';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
import { ProductCartService } from '../services/product-cart.service';
import { isPlatformBrowser } from '@angular/common';
import { Subject, takeUntil, forkJoin, switchMap, of } from 'rxjs';
@Component({
    selector: 'app-new-home-page',
    templateUrl: './new-home-page.component.html',
    styleUrls: ['./new-home-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class NewHomePageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  title = 'ng-carousel-demo';
  bannerImage: any[] = []
  categoryList: any[] = []
  bestSellers: any[] = []
  comboOffers: any[] = []

  //20-02-2024
  catchForTheDayArray: any[] = []

  baseUrl=environment.apiUrl

  

  customOptions: OwlOptions = {
    loop: true,
    autoplay: true,
    // center: true,
    dots: true,
    // autoHeight: true,
    // autoWidth: true,

    // nav:true,
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 1
      },
      740: {
        items: 1
      },
      940: {
        items: 1
      }
    },
  }

  customComboOfferOptions: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    nav: true,
    autoWidth: false,
    margin: 15,
    navSpeed: 700,
    navText: ['<span class="material-symbols-outlined">chevron_left</span>', '<span class="material-symbols-outlined">chevron_right</span>'],
    responsive: {
      0: {
        items: 2
      },
      400: {
        items: 2
      },
      740: {
        items: 2
      },
      940: {
        items: 2
      },
      1200: {
        items: 3
      }
    },
  }

  //20-02-2024 add catch for day section
  catchForTheDay: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    nav: true,
    autoWidth: false,
    margin: 15,
    navSpeed: 700,
    navText: ['<span class="material-symbols-outlined">chevron_left</span>', '<span class="material-symbols-outlined">chevron_right</span>'],
    responsive: {
      0: {
        items: 2
      },
      400: {
        items: 2
      },
      740: {
        items: 2
      },
      940: {
        items: 2
      },
      1200: {
        items: 3
      }
    },
  }

  customOption: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    autoWidth: true,
    margin: 15,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 2
      },
      940: {
        items: 3
      }
    },
    nav: false
  }
  catchForTheDayArrayLength: number = 0;
  comboOffersLength:number=0;
  bestSellersLength:number=0;

  // Individual loading states for better UX
  isBestSellersLoading: boolean = false;
  bestSellersError: boolean = false;

  constructor(private service: AuthService, private router: Router, private toastr: ToastrService, private categoryService: GlobalService,
    private meta: Meta, private readonly titleService: Title,private cartService: ProductCartService,
    private cdr: ChangeDetectorRef, @Inject(PLATFORM_ID) private platformId: Object) { }

  textToCopy: string = "AUG10";

  copyText() {
    if (isPlatformBrowser(this.platformId)) {
      // Use modern Clipboard API if available, fallback to legacy method
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(this.textToCopy).then(() => {
          this.toastr.success("Coupon Copied ", this.textToCopy);
        }).catch(() => {
          this.fallbackCopyText();
        });
      } else {
        this.fallbackCopyText();
      }
    }
  }

  private fallbackCopyText() {
    const textArea = document.createElement('textarea');
    textArea.value = this.textToCopy;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand('copy');
      this.toastr.success("Coupon Copied ", this.textToCopy);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }

    document.body.removeChild(textArea);
  }

  ngOnInit(): void {
    this.updateMetaTags()


    this.onReload()
  

    this.service.pinCode.pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      if (res === "not" || res === "nott") {
        this.bannerImage = []
        this.categoryList = []
        this.bestSellers = []
        this.comboOffers = []
        this.catchForTheDayArray = []
        // Trigger change detection for OnPush strategy
        this.cdr.markForCheck();
        return;
      } else {
        // Optimized: Use parallel API calls instead of nested subscriptions
        setTimeout(() => {
          this.service.storeProduct(res).pipe(
            switchMap((storeRes: any) => {
              if (storeRes?.data) {
                this.cartService.setStoreIdLocalStorage(storeRes.data);

                // Execute critical API calls in parallel (excluding best-sellers for faster page load)
                // Load best-sellers separately to prevent blocking page load
                this.loadBestSellersAsync(storeRes.data);

                return forkJoin({
                  comboOffers: this.service.getComboOffer(storeRes.data),
                  catchForTheDay: this.service.storeCatchForTheDayProduct(storeRes.data),
                  homeData: this.service.getHomeData(storeRes.data)
                });
              }
              // Return empty data instead of throwing error for better UX
              return of({
                comboOffers: { data2: [] },
                bestSellers: { data: [] },
                catchForTheDay: { data: [] },
                homeData: { data: { bannerImage: [], categoryList: [] } }
              });
            }),
            takeUntil(this.destroy$)
          ).subscribe({
            next: (results: any) => {
              // Process combo offers
              if (results.comboOffers?.data2) {
                this.comboOffers = results.comboOffers.data2.map((elem: any) => ({
                  comboId: elem[0].comboId,
                  productId: elem[0].comboId,
                  productName: elem[0].comboName,
                  productDescription: elem[0].comboDescription,
                  productAndProMapp: elem.map((id: any) => id['prodAndAttrMapId']),
                  combo: true,
                  imagePath: elem[0].imgPath,
                  ComboMasterId: elem[0].comboId,
                  price: elem[0].comboPrice,
                  productDiscount: elem[0].comboDiscount,
                  mrp: elem[0].comboMRP,
                  productSKU: elem.map((sku: any) => sku['sku'].sku),
                  productBatchNumber: elem.map((sku: any) => sku['sku'].batchNumber),
                  quantity: Math.min(...elem.map((event: any) => event.quantity))
                }));
                this.comboOffersLength = this.comboOffers.length;
              }

              // Best sellers are loaded separately via loadBestSellersAsync()

              // Process catch for the day
              if (results.catchForTheDay?.freshCatchfortheDay) {
                this.catchForTheDayArray = results.catchForTheDay.freshCatchfortheDay.map((elem: any) => ({
                  ...elem,
                  imagePath: elem.image,
                  skuCode: elem.productSKU
                }));
                this.catchForTheDayArrayLength = this.catchForTheDayArray.length;
              }

              // Process home data
              if (results.homeData) {
                this.bannerImage = results.homeData.bannerImage?.map((resp: any) => this.baseUrl + resp) || [];
                this.categoryList = results.homeData.catlst?.map((item: any) => ({
                  id: item.id,
                  categoryName: item.categoryName,
                  categoryImageName: item.categoryImageName,
                  categoryImagePath: this.baseUrl + item.categoryImagePath
                })) || [];
              }

              // Trigger change detection for OnPush strategy
              this.cdr.markForCheck();
            },
            error: (error) => {
              console.error('Error loading home page data:', error);
              // Set default empty values on error
              this.bannerImage = [];
              this.categoryList = [];
              this.bestSellers = [];
              this.comboOffers = [];
              this.catchForTheDayArray = [];
              this.bestSellersLength = 0;
              this.comboOffersLength = 0;
              this.cdr.markForCheck();
            }
          });
        }, 300);
      }

    })


  }

  onReload() {
    setTimeout(() => {
      if (isPlatformBrowser(this.platformId)) {
        var scrollupH: any = document.getElementById("homePageTop")
        scrollupH?.scrollIntoView();
      }
    }, 1000)
  }

  getCategoryList(item: any) {
   
    this.categoryService.category.next(item.id)  //14-08-2023
    localStorage.setItem("category", item.id)
    this.router.navigateByUrl("/category")
  }

 

  updateMetaTags() {
    this.titleService.setTitle("Buy 100% Fresh Fish & Seafood Online in Mumbai - Fishtokri")
    this.meta.updateTag(
      { name: 'description', content: 'Order 100% Fresh Fish, Seafood & Meat Online. Hygienically Cut & Cleaned. Delivering across Mumbai. 60+ varieties of Fish. Free Delivery on orders Above Rs.500' },
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'fresh, meat, food, meal, seafood, non-veg, chicken, fish, mumbai' },
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Buy 100% Fresh Fish & Seafood Online in Mumbai - Fishtokri' },
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'fish' },
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // TrackBy functions for performance optimization
  trackByBannerImage(index: number, item: string): string {
    return item || index.toString();
  }

  trackByCategoryId(index: number, item: any): any {
    return item?.id || item?.categoryId || index;
  }

  trackByProductId(index: number, item: any): any {
    return item?.productId || item?.comboId || item?.id || index;
  }

  /**
   * Load best-sellers asynchronously to prevent blocking main page load
   */
  private loadBestSellersAsync(storeId: any): void {
    this.isBestSellersLoading = true;
    this.bestSellersError = false;
    this.cdr.markForCheck();

    this.service.getBestSellers(storeId).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (result: any) => {
        this.isBestSellersLoading = false;
        if (result?.data) {
          this.bestSellers = result.data.map((elem: any) => ({
            ...elem,
            imagePath: elem.image,
            skuCode: elem.productSKU
          }));
          this.bestSellersLength = this.bestSellers.length;
        } else {
          this.bestSellers = [];
          this.bestSellersLength = 0;
        }
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading best sellers:', error);
        this.isBestSellersLoading = false;
        this.bestSellersError = true;
        this.bestSellers = [];
        this.bestSellersLength = 0;
        this.cdr.markForCheck();
      }
    });
  }

}
