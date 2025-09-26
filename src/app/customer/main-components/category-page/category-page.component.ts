import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalService } from '../../services/global.service';
import { AuthService } from '../../services/auth.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Subject, takeUntil, switchMap, EMPTY } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
@Component({
    selector: 'app-category-page',
    templateUrl: './category-page.component.html',
    styleUrls: ['./category-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class CategoryPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  categoryList !: any[]

  //27-02-2024 data not found variable
  displayCategories:boolean=false;

  constructor(
    private router: Router,
    private service: GlobalService,
    private authService: AuthService,
    private meta: Meta,
    private readonly titleService: Title,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }


  

  ngOnInit(): void {
    this.updateMetaTags();
    this.onReload();
    // this.getCategoryList();
    this.authService.pinCode.pipe(takeUntil(this.destroy$)).subscribe((ress: any) => {
      if (ress == "not") {
        this.categoryList = [];
        this.displayCategories = false;
        this.cdr.markForCheck();
        return;
      } else {
        this.authService.storeProduct(ress).pipe(
          switchMap((store: any) => {
            // Check if store is null or doesn't have data property
            if (!store || !store.data) {
              console.warn('Store data is null or invalid:', store);
              this.categoryList = [];
              this.displayCategories = false;
              this.cdr.markForCheck();
              // Return empty observable to complete the chain
              return EMPTY;
            }

            const storeId = store.data;

            // Get category and fetch category list in parallel
            return this.service.category.pipe(
              switchMap((categoryId: any) =>
                this.service.getCategoryListById(storeId, categoryId)
              ),
              takeUntil(this.destroy$)
            );
          }),
          takeUntil(this.destroy$)
        ).subscribe({
          next: (item: any) => {
            this.processCategoryData(item);
          },
          error: (error) => {
            console.error('Error loading category data:', error);
            this.categoryList = [];
            this.displayCategories = false;
            this.cdr.markForCheck();
          }
        });
      }
    });
  }

  // Helper method to process category data with optimized sorting
  private processCategoryData(item: any): void {
    if (!item?.data) {
      this.categoryList = [];
      this.displayCategories = false;
      this.cdr.markForCheck();
      return;
    }

    // Map and transform data efficiently
    this.categoryList = item.data.map((elem: any) => ({
      imagePath: elem.image || '/ProductImage/ProductImages/DefaultImage.png',
      mrp: elem.mrp,
      noOfPieces: elem.noOfPieces,
      price: elem.price,
      productAndProMapp: elem.productAndProMapp,
      productDescription: elem.productDescription,
      productDiscount: elem.productDiscount,
      productGrossWeight: elem.productGrossWeight,
      productId: elem.productId,
      productMainImgPath: "",
      productName: elem.productName,
      productNetWeight: elem.productNetWeight,
      serve: elem.serve,
      skuCode: elem.productSKU,
      quantity: elem.quantity,
      batchNumber: elem.batchNumber,
    }));

    // Optimized sorting: combine both sorts into one operation
    this.categoryList.sort((a: any, b: any) => {
      // First sort by availability (in-stock items first)
      if (a.quantity === 0 && b.quantity !== 0) return 1;
      if (a.quantity !== 0 && b.quantity === 0) return -1;

      // Then sort by product name
      return a.productName.localeCompare(b.productName);
    });

    this.displayCategories = this.categoryList.length > 0;
    this.cdr.markForCheck();
  }

  onReload() {
    // Optimized: Reduced timeout and improved DOM access
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        const scrollupC = document.getElementById("categoryPageTop");
        if (scrollupC) {
          scrollupC.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300) // Reduced from 1000ms to 300ms for better responsiveness
    }
  }

  

  previousArray: any;
  latestArray: any;

  

  getProductDetails(id: any) {
    this.router.navigateByUrl("/product")
  }


  updateMetaTags(){
    this.titleService.setTitle("Category")
    this.meta.updateTag(
      { name: 'description', content: 'product category eggs, prawns, mutton, chicken, ready to cook, fish and seafood, spices, dry fish' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'meat category, food category, meal category, seafood category, non-veg category, chicken category, fish category, mumbai' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Product Category' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'category' }, 
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // TrackBy function for performance optimization
  trackByCategoryId(index: number, item: any): any {
    return item?.productId || index;
  }

}
