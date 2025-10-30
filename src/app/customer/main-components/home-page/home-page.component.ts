import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { GlobalService } from '../../services/global.service';
import { ToastrService } from 'ngx-toastr';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
import { ProductCartService } from '../../services/product-cart.service';
import { LocationPopupService } from '../../services/location-popup.service';
import { Subject, takeUntil, forkJoin, switchMap } from 'rxjs';

@Component({
    selector: 'app-home-page',
    templateUrl: './home-page.component.html',
    styleUrls: ['./home-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class HomePageComponent implements OnInit, OnDestroy, AfterViewInit {
  private destroy$ = new Subject<void>();

  title = 'ng-carousel-demo';
  bannerImage !: any[]
  categoryList !: any[]
  bestSellers !: any[]
  comboOffers !: any[]

  //20-02-2024
  catchForTheDayArray !: any[]
  hasValidPincode: boolean = false;
  showZipCodePopup: boolean = false;
  isLoading: boolean = true;

  // Individual loading states for better UX
  isBestSellersLoading: boolean = false;
  bestSellersError: boolean = false;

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

  constructor(
    private service: AuthService,
    private router: Router,
    private toastr: ToastrService,
    private categoryService: GlobalService,
    private meta: Meta,
    private readonly titleService: Title,
    private cdr: ChangeDetectorRef,
    private cartService: ProductCartService,
    private locationPopupService: LocationPopupService,
  ) { }

  textToCopy: string = "AUG10";

  copyText() {
    const textArea = document.createElement('textarea');
    textArea.value = this.textToCopy;

    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    this.toastr.success("Coupon Copied ", this.textToCopy)
  }

  ngOnInit(): void {
    this.updateMetaTags()
    this.onReload()
    this.checkPincodeStatus()

    // Initialize arrays to prevent undefined errors
    this.bannerImage = [];
    this.categoryList = [];
    this.bestSellers = [];
    this.comboOffers = [];
    this.catchForTheDayArray = [];

    this.service.pinCode.pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      // Update pincode status whenever it changes
      this.checkPincodeStatus();

      if (res === "not" || res === "nott") {
        this.isLoading = false;
        this.bannerImage = []
        this.categoryList = []
        this.bestSellers = []
        this.comboOffers = []
        this.catchForTheDayArray = []
        // Trigger change detection for OnPush strategy
        this.cdr.markForCheck();
        return;
      } else {
        this.isLoading = true;
        this.cdr.markForCheck();
        // Optimized: Use parallel API calls instead of nested subscriptions
        // Reduced timeout to improve initial loading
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
              throw new Error('No store data available');
            }),
            takeUntil(this.destroy$)
          ).subscribe({
            next: (results: any) => {
              // Process combo offers
              if (results.comboOffers?.data2) {
                this.comboOffers = results.comboOffers.data2.map((elem: any) => ({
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
              }

              // Best sellers are loaded separately via loadBestSellersAsync()

              // Process catch for the day
              if (results.catchForTheDay?.freshCatchfortheDay) {
                this.catchForTheDayArray = results.catchForTheDay.freshCatchfortheDay.map((elem: any) => ({
                  ...elem,
                  imagePath: elem.image,
                  skuCode: elem.productSKU
                }));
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

              // Data loading complete
              this.isLoading = false;

              // Trigger change detection for OnPush
              this.cdr.markForCheck();
            },
            error: (error) => {
              console.error('Error loading home page data:', error);
              this.isLoading = false;
              // Set default empty values on error
              this.bannerImage = [];
              this.categoryList = [];
              this.bestSellers = [];
              this.comboOffers = [];
              this.catchForTheDayArray = [];
              this.cdr.markForCheck();
            }
          });
        }, 100); // Reduced from 300ms to 100ms for faster loading
      }

    })


  }

  ngAfterViewInit(): void {
    // Check if we should show the custom zip code popup
    setTimeout(() => {
      if (!this.hasValidPincode) {
        this.showZipCodePopup = true;
        this.cdr.markForCheck();
      }
      // Also trigger the service popup as fallback
      this.locationPopupService.smartTriggerPopup();
    }, 2000); // Delay to ensure page is fully loaded

    // Fallback: If data hasn't loaded after 3 seconds, try to reload
    setTimeout(() => {
      if (this.isLoading || (!this.bannerImage?.length && !this.categoryList?.length)) {
        console.log('Fallback: Attempting to reload home data');
        this.reloadHomeData();
      }
    }, 3000);
  }

  checkPincodeStatus(): void {
    const pinCode = localStorage.getItem('pinCode');
    this.hasValidPincode = !!(pinCode && pinCode.length === 6);
    this.cdr.markForCheck();
  }

  onPincodeSelected(pincode: string): void {
    console.log('Pincode selected:', pincode);
    this.hasValidPincode = true;
    this.showZipCodePopup = false;
    this.cdr.markForCheck();

    // Reload data with new pincode
    this.onReload();
  }

  onZipCodePopupClosed(): void {
    this.showZipCodePopup = false;
    this.cdr.markForCheck();
  }

  onReload() {
    setTimeout(() => {
      var scrollupH: any = document.getElementById("homePageTop")
      scrollupH.scrollIntoView();
    }, 1000)
  }

  // Method to manually reload data
  reloadHomeData() {
    const currentPincode = localStorage.getItem('pinCode');
    if (currentPincode && currentPincode !== 'nott') {
      this.service.pinCode.next(currentPincode);
    }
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
        } else {
          this.bestSellers = [];
        }
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading best sellers:', error);
        this.isBestSellersLoading = false;
        this.bestSellersError = true;
        this.bestSellers = [];
        this.cdr.markForCheck();
      }
    });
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

}
