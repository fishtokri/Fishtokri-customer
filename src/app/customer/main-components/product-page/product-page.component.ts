import { AfterViewInit, Component, OnInit, ViewChild, Inject, PLATFORM_ID, ChangeDetectionStrategy, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { GlobalService } from '../../services/global.service';
import { ProductCartService } from '../../services/product-cart.service';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, takeUntil, forkJoin, switchMap, EMPTY } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
import { isPlatformBrowser } from '@angular/common';
declare var $: any;

@Component({
    selector: 'app-product-page',
    templateUrl: './product-page.component.html',
    styleUrls: ['./product-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class ProductPageComponent implements OnInit, AfterViewInit, OnDestroy {
  private destroy$ = new Subject<void>();

  previousId: any = "250gm";
  productRating: any
  productComments: any;
  productId: any;
  productDetails: any;
  productSideImg: any[] = [];
  productImg: any;
  relatedProducts: any[] = [];
  totalDataProduct: any;
  productID: any;
  productAvail: any = []
  productData: any;
  showImage: any = 0
  abtn: any = 0;
  aindex: any = 0;
  quantity: number = 0
  count: number = 0
  totalProductData: any
  productDaTa: any
  grossWeight: any
  productImages: any
  grossIndex: number = 0
  productCommentsVisible: boolean = false;
  firstImageOfProduct: any;
  baseUrl=environment.apiUrl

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
        items: 2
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
  relatedProductsLength:number=0

  ngAfterViewInit() {
    // Slick slider functionality has been replaced with native Angular image gallery
    // The image switching is now handled by the changeImage() method and showImage property
  }

  constructor(
    private globalService: GlobalService,
    private authService: AuthService,
    private cartService: ProductCartService,
    private toastr: ToastrService,
    private meta: Meta,
    private readonly titleService: Title,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  // Helper methods for safe localStorage access
  private getLocalStorageItem(key: string): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(key);
    }
    return null;
  }

  private setLocalStorageItem(key: string, value: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(key, value);
    }
  }

  private removeLocalStorageItem(key: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(key);
    }
  }

  changeImage(count: any) {
    this.showImage = count
  }

  // Helper method to set up cart subscription separately
  private setupCartSubscription(): void {
    this.cartService.productCart.pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      if (res) {
        const productId = this.getLocalStorageItem("productId");
        const cartItem = res.find((item: any) => item.productId == productId);
        if (cartItem) {
          this.count = cartItem.count;
        }
      }
      this.cdr.markForCheck();
    });
  }

  // Helper method to handle all product data results
  private handleProductDataResults(results: any): void {
    // Handle product details
    if (results.productDetails?.data) {
      this.totalProductData = results.productDetails.data;
      this.productDaTa = results.productDetails.data[0];
      this.quantity = results.productDetails.data[0].quantity;
      this.grossWeight = results.productDetails.data.map((elem: any) => elem.productGrossWeight);

      this.globalService.category.next(results.productDetails.data[0].categoryId);
      this.setLocalStorageItem("category", results.productDetails.data[0].categoryId);

      // Load product rating and comments in parallel
      this.loadProductRatingAndComments(results.productDetails.data[0].productSKU);
    }

    // Handle product images
    if (results.productImages?.image) {
      this.firstImageOfProduct = `${results.productImages.image[0].imagePath}`;
      this.productImages = results.productImages.image.map((elem: any) =>
        `${this.baseUrl}${elem.imagePath}`
      );
    }

    // Handle related products
    if (results.relatedProducts?.relatedProduct) {
      this.relatedProducts = results.relatedProducts.relatedProduct.map((elem: any) => ({
        productId: elem.productId,
        productName: elem.productName,
        productDescription: elem.productDescription,
        productAndProMapp: elem.productAttrId,
        imagePath: elem.productMainImgPath,
        price: elem.productPrice,
        productDiscount: elem.productDiscount,
        mrp: elem.productMRP,
        skuCode: elem.productSKU,
        productNetWeight: elem.productNetWeight,
        productGrossWeight: elem.productGrossWeight,
        noOfPieces: elem.productStorage,
        serve: elem.productServings,
        quantity: elem.quantity,
        batchNumber: elem.batchNumber
      }));
      this.relatedProductsLength = this.relatedProducts.length;
    }

    this.cdr.markForCheck();
  }

  // Helper method to load product rating and comments
  private loadProductRatingAndComments(productSKU: string): void {
    forkJoin({
      rating: this.globalService.productRating(productSKU),
      comments: this.globalService.getProductComments(productSKU)
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (results: any) => {
        this.productRating = results.rating.average;
        this.productComments = results.comments.data;
        this.productCommentsVisible = this.productComments.length > 0;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading product rating/comments:', error);
      }
    });
  }



  ngOnInit(): void {
    this.updateMetaTags()
    this.onReload()

    this.authService.pinCode.pipe(takeUntil(this.destroy$)).subscribe((ress: any) => {
      if (ress == "not") {
        return;
      } else {
        this.authService.storeProduct(ress).pipe(
          switchMap((store: any) => {
            // Check if store is null or doesn't have data property
            if (!store || !store.data) {
              console.warn('Store data is null or invalid in product page:', store);
              return EMPTY;
            }

            const storeID = store.data;
            const productID = this.getLocalStorageItem("productId");

            if (this.getLocalStorageItem("comboProductDetails")) {
              var comboProductDetails = JSON.parse(this.getLocalStorageItem("comboProductDetails") || '');
            }

            // Set up cart subscription separately to avoid nesting
            this.setupCartSubscription();

            if (productID && storeID) {
              // Execute all API calls in parallel for better performance
              return forkJoin({
                productDetails: this.globalService.getProductDetails(productID, storeID),
                productImages: this.globalService.getProductImages(productID),
                relatedProducts: this.globalService.relatedProduct(productID, storeID)
              });
            }
            throw new Error('Product ID or Store ID not available');
          }),
          takeUntil(this.destroy$)
        ).subscribe({
          next: (results: any) => {
            this.handleProductDataResults(results);
          },
          error: (error) => {
            console.error('Error loading product data:', error);
            this.toastr.warning("Product not available in your area");
            this.cdr.markForCheck();
          }
        });
      }
    });
  }


  onReload() {
    // Optimized: Reduced timeout and improved DOM access
    setTimeout(() => {
      if (isPlatformBrowser(this.platformId)) {
        const scrollupP = document.getElementById("productPageTop");
        if (scrollupP) {
          scrollupP.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 300) // Reduced from 1000ms to 300ms for better responsiveness
  }

  changeAttr(item: any) {
    this.productDaTa = this.totalProductData[item]
    this.grossIndex = item
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.removeLocalStorageItem("comboProductDetails");
  }


  addProduct() {
    if (this.getLocalStorageItem("productCart")) {
      this.count++
      // let array = JSON.parse(this.getLocalStorageItem("productCart") || '')
      let array = this.cartService.getLocalStorage()
      array.push({ ...this.productDaTa, count: this.count, imagePath: this.firstImageOfProduct, skuCode: this.productDaTa.productSKU })
      // this.setLocalStorageItem("productCart", JSON.stringify(array))
      this.cartService.setLocalStorage(array)
      this.cartService.addProduct(array)
      //check product cart 25-08-2023
      this.globalService.setProductCart()

      // Trigger immediate change detection
      this.cdr.markForCheck()
      this.callMainFunction()
    } else {
      this.count++
      let array = [{ ...this.productDaTa, count: this.count, imagePath: this.firstImageOfProduct }]
      // this.setLocalStorageItem("productCart", JSON.stringify(array))
      this.cartService.setLocalStorage(array)
      this.cartService.addProduct(array)
      this.globalService.setProductCart()

      // Trigger immediate change detection
      this.cdr.markForCheck()
      this.callMainFunction()
    }
  }

  incrementCount() {
    if (this.count >= 10) {
      alert("For bulk order call us on +91 9220200100")
    } else {
      this.count++
      this.cartService.increaseProductCount(this.productDaTa.productId, this.count)
      this.globalService.setProductCart()

      // Trigger immediate change detection
      this.cdr.markForCheck()
      this.callMainFunction()
      //19-03-2024 add message when product is not available
      if(this.productDaTa.quantity == this.count){
        this.toastr.warning("Product is currently out of stock")
      }
    }
  }

  decrementCount() {
    this.count--
    this.cartService.decrementProductCount(this.productDaTa.productId, this.count)
    //check product cart 25-08-2023
    this.globalService.setProductCart()

    // Trigger immediate change detection
    this.cdr.markForCheck()
    this.callMainFunction()
  }

  getComments() {

  }







  slides = [
    { id: 1, img: "https://dummyimage.com/350x150/423b42/fff" },
    { id: 2, img: "https://dummyimage.com/350x150/2a2b7a/fff" },
    { id: 3, img: "https://dummyimage.com/350x150/1a2b7a/fff" },
    { id: 4, img: "https://dummyimage.com/350x150/7a2b7a/fff" },
    { id: 5, img: "https://dummyimage.com/350x150/9a2b7a/fff" },
    { id: 6, img: "https://dummyimage.com/350x150/5a2b7a/fff" },
    { id: 6, img: "https://dummyimage.com/350x150/4a2b7a/fff" }
  ];


  getGrossWt(grosswt: any) {
    
  }

  onClick(check: any) {
    this.aindex = check

    if (check == 0) {
      this.abtn = 0;
      this.updateProductDetails(this.abtn)

    } else if (check == 1) {
      this.abtn = 1;
      this.updateProductDetails(this.abtn)

    } else if (check == 2) {
      this.abtn = 2;
      this.updateProductDetails(this.abtn)

    } else {
      this.abtn = 3;
      this.updateProductDetails(this.abtn)
    }
  }

  updateProductDetails(index: any) {
    this.productData = {
      "productId": this.totalDataProduct.id,
      "productName": this.totalDataProduct.productName,
      "productDescription": this.totalDataProduct.productDescription,
      "productAndProMapp": this.totalDataProduct['getProductAndProductAttributes'][index].productSubAttributeId,
      "imagePath": "/ProductImage/ProductImages/default18ffc496-7859-476d-add2-c3d657d781e7.png",
      "price": this.totalDataProduct['getProductAndProductAttributes'][index].productPrice,
      "productDiscount": this.totalDataProduct['getProductAndProductAttributes'][index].productDiscount,
      "mrp": this.totalDataProduct['getProductAndProductAttributes'][index].productMRP,
      "productNetWeight": this.totalDataProduct['getProductAndProductAttributes'][index].productNetWeight,
      "productGrossWeight": this.totalDataProduct['getProductAndProductAttributes'][index].productGrossWeight,
      "noOfPieces": this.totalDataProduct['getProductAndProductAttributes'][index].servings,
      "serve": this.totalDataProduct['getProductAndProductAttributes'][index].servings,
      "attributeName": this.totalDataProduct['getProductAndProductAttributes'][index].productAttrributeName,
      "count": this.count
    }
  }

  updateMetaTags() {
    this.titleService.setTitle("Product Details")
    this.meta.updateTag(
      { name: 'description', content: 'product details eggs, prawns, mutton, chicken, ready to cook, fish and seafood, spices, dry fish' },
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'meat details, food details, meal details, seafood details, non-veg details, chicken details, fish details, mumbai' },
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Product Details' },
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'product' },
    );
  }


  callMainFunction(){
    // Optimized: Reduced timeout and improved efficiency
    setTimeout(()=>{
      // Ensure productCartArray is available and is an array
      const cartItems = this.globalService.productCartArray();
      if (!Array.isArray(cartItems)) {
        console.warn('Cart items not ready yet, skipping calculation');
        return;
      }

      const calculationObject = {
        c_items: cartItems,
        c_redeemPoint: this.getLocalStorageItem("redeemPointChecked") || false,
        c_couponApply: this.getLocalStorageItem("appliedCouponCode") || null,
        c_userId: this.cartService.getUserIdLocalStorage(),
        c_storeId: this.cartService.getStoreIdLocalStorage()
      };

      this.globalService.getCalculationAPI(calculationObject);
    }, 100) // Reduced from 500ms to 100ms for better responsiveness
  }

  // TrackBy functions for performance optimization
  trackByGrossWeightIndex(index: number, item: any): number {
    return index;
  }

  trackByRelatedProductId(index: number, item: any): any {
    return item?.productId || index;
  }

  trackByCommentIndex(index: number, item: any): any {
    return item?.id || index;
  }

}
