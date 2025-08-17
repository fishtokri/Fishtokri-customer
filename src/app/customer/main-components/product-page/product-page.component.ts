import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { GlobalService } from '../../services/global.service';
import { ProductCartService } from '../../services/product-cart.service';
import { ToastrService } from 'ngx-toastr';
import { Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
declare var $: any;

@Component({
    selector: 'app-product-page',
    templateUrl: './product-page.component.html',
    styleUrls: ['./product-page.component.scss'],
    standalone: false
})
export class ProductPageComponent implements OnInit, AfterViewInit {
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
    $('.slider-for').slick({
      slidesToShow: 1,
      slidesToScroll: 1,
      arrows: false,
      fade: true,
      asNavFor: '.slider-nav',
      // touchDrag: 'false',
      // mouseDrag: 'false',
    });
    $('.slider-nav').slick({
      slidesToShow: 4,
      slidesToScroll: 1,
      asNavFor: '.slider-for',
      dots: false,
      centerMode: false,
      focusOnSelect: true,
      loop: false,
    });
  }

  constructor(
    private globalService: GlobalService,
    private authService: AuthService,
    private cartService: ProductCartService,
    private toastr: ToastrService,
    private meta: Meta,
    private readonly titleService: Title
  ) { }

  changeImage(count: any) {
    this.showImage = count
  }



  ngOnInit(): void {
    this.updateMetaTags()
    this.onReload()

    this.authService.pinCode.subscribe((ress: any) => {
      if (ress == "not") {
        return;
      } else {
        this.authService.storeProduct(ress).subscribe((store: any) => {

          let storeID = store.data
          let productID = localStorage.getItem("productId")


          if (localStorage.getItem("comboProductDetails")) {
            var comboProductDetails = JSON.parse(localStorage.getItem("comboProductDetails") || '')
          }

          this.cartService.productCart.subscribe((res: any) => {
            if (res) {
              res.map((item: any) => {
                if (item.productId == localStorage.getItem("productId")) {
                  this.count = item.count
                }
              })
            }
          })

          if (comboProductDetails) {
            setTimeout(() => {
           
            }, 500);
          }

          if (productID && storeID) {
            this.globalService.getProductDetails(productID, storeID).subscribe((res: any) => {
              this.totalProductData = res.data
              this.productDaTa = res['data'][0]
              this.quantity = res['data'][0].quantity
              this.grossWeight = res.data.map((elem: any) => {
                return elem.productGrossWeight
              })
              this.globalService.category.next(res['data'][0].categoryId)
              localStorage.setItem("category", res['data'][0].categoryId)
              this.globalService.productRating(res['data'][0].productSKU).subscribe((elem: any) => {
                this.productRating = elem.average
              })
              this.globalService.getProductComments(res['data'][0].productSKU).subscribe((elem: any) => {
                this.productComments = elem.data
                if (this.productComments.length > 0) {
                  this.productCommentsVisible = true
                } else {
                  this.productCommentsVisible = false
                }
              })
            })
          } else {
            this.toastr.warning("Product not available in your area ")
          }

          if (productID) {
            this.globalService.getProductImages(productID).subscribe((res: any) => {
              this.firstImageOfProduct = `${res['image'][0].imagePath}`
              this.productImages = res['image'].map((elem: any) => {
                return `${this.baseUrl}${elem.imagePath}`
              })
              // thsis.productImages = `https://fishapi.antllp.com${res['image'][0].imagePath}`
            })
          }

          if (productID && storeID) {
            this.globalService.relatedProduct(productID, storeID).subscribe((res: any) => {
              this.relatedProducts = res.relatedProduct.map((elem: any) => {
                return {
                  "productId": elem.productId,
                  "productName": elem.productName,
                  "productDescription": elem.productDescription,
                  "productAndProMapp": elem.productAttrId,
                  "imagePath": elem.productMainImgPath,
                  "price": elem.productPrice,
                  "productDiscount": elem.productDiscount,
                  "mrp": elem.productMRP,
                  "skuCode": elem.productSKU,
                  "productNetWeight": elem.productNetWeight,
                  "productGrossWeight": elem.productGrossWeight,
                  "noOfPieces": elem.productStorage,
                  "serve": elem.productServings,
                  "quantity": elem.quantity,
                  "batchNumber": elem.batchNumber
                }
              })
              this.relatedProductsLength=this.relatedProducts.length
            })
          }
        })
      }
    })
  }


  onReload() {
    setTimeout(() => {
      var scrollupP: any = document.getElementById("productPageTop")
      scrollupP.scrollIntoView();
    }, 1000)
  }

  changeAttr(item: any) {
    this.productDaTa = this.totalProductData[item]
    this.grossIndex = item
  }

  ngOnDestroy(): void {
    localStorage.removeItem("comboProductDetails")
  }


  addProduct() {
    if (localStorage.getItem("productCart")) {
      this.count++
      // let array = JSON.parse(localStorage.getItem("productCart") || '')
      let array = this.cartService.getLocalStorage()
      array.push({ ...this.productDaTa, count: this.count, imagePath: this.firstImageOfProduct, skuCode: this.productDaTa.productSKU })
      // localStorage.setItem("productCart", JSON.stringify(array))
      this.cartService.setLocalStorage(array)
      this.cartService.addProduct(array)
      //check product cart 25-08-2023
      this.globalService.setProductCart()    

      this.callMainFunction()
    } else {
      this.count++
      let array = [{ ...this.productDaTa, count: this.count, imagePath: this.firstImageOfProduct }]
      // localStorage.setItem("productCart", JSON.stringify(array))
      this.cartService.setLocalStorage(array)
      this.cartService.addProduct(array)
      this.globalService.setProductCart()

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

    setTimeout(()=>{
      let calculationObject={
        c_items:this.globalService.productCartArray(),
        c_redeemPoint:localStorage.getItem("redeemPointChecked") ? localStorage.getItem("redeemPointChecked") : false,
        c_couponApply:localStorage.getItem("appliedCouponCode") ? localStorage.getItem("appliedCouponCode") : null,
        c_userId:this.cartService.getUserIdLocalStorage(),
        c_storeId:this.cartService.getStoreIdLocalStorage()
      }  
      this.globalService.getCalculationAPI(calculationObject)
    },500)
  }

}
