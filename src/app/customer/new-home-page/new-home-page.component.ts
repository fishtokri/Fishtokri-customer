import { Component, OnInit } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { ToastrService } from 'ngx-toastr';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
import { ProductCartService } from '../services/product-cart.service';
import { AnalyticsService } from '../services/analytics.service';
declare var $: any;
@Component({
  selector: 'app-new-home-page',
  templateUrl: './new-home-page.component.html',
  styleUrls: ['./new-home-page.component.scss']
})
export class NewHomePageComponent implements OnInit{

  title = 'ng-carousel-demo';
  bannerImage !: any[]
  categoryList !: any[]
  bestSellers !: any[]
  comboOffers !: any[]

  //20-02-2024
  catchForTheDayArray !: any[]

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

  constructor(private service: AuthService, private router: Router, private toastr: ToastrService, private categoryService: GlobalService,
    private meta: Meta, private readonly titleService: Title,private cartService: ProductCartService,private analyticsService:AnalyticsService) { }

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
  

    this.service.pinCode.subscribe((res: any) => {
      if (res === "not") {
        this.bannerImage = []
        this.categoryList = []
        this.bestSellers = []
        this.comboOffers = []
        this.catchForTheDayArray = []
        return;
      } else {
        setTimeout(() => {
          this.service.storeProduct(res).subscribe((res: any) => {
            

            if(res?.data){
              this.cartService.encryptStoreIdLocalStorage(res.data)
              this.service.getComboOffer(res.data).subscribe((item: any) => {
                this.comboOffers = item.data2?.map((elem: any) => {
                  return {
                    comboId:elem[0].comboId,
                    productId: elem[0].comboId,
                    productName: elem[0].comboName,
                    productDescription: elem[0].comboDescription,
                    productAndProMapp: elem.map((id: any) => {
                      return id['prodAndAttrMapId']
                    }),
                    combo: true,
                    imagePath: elem[0].imgPath,
                    ComboMasterId: elem[0].comboId,
                    price: elem[0].comboPrice,
                    productDiscount: elem[0].comboDiscount,
                    mrp: elem[0].comboMRP,
                    productSKU: elem.map((sku: any) => {
                      return sku['sku'].sku
                    }),
                    //Batch Number 26-07-2024
                    productBatchNumber: elem.map((sku: any) => {
                      return sku['sku'].batchNumber
                    }),
                    // quantity : elem[0].quantity
                    quantity: Math.min.apply(Math, elem.map(function (event: any) {
                      return event.quantity;
                    }))
                  }
                })
                this.comboOffersLength=this.comboOffers.length      
                // console.log("**************",this.comboOffers)
              })
  
              this.service.getBestSellers(res.data).subscribe((item: any) => {
                this.bestSellers = item.data.map((elem: any) => {
                  return { ...elem, imagePath: elem.image, skuCode: elem.productSKU }
                })
                this.bestSellersLength=this.bestSellers.length
              })
  
              //20-02-2024 catch for the day
              // console.log("apis ic called",res.data);
              this.service.storeCatchForTheDayProduct(res.data).subscribe((item: any) => {
                // console.log("get item store Catch For The Day Product",item);
                this.catchForTheDayArray = item.freshCatchfortheDay.map((elem: any) => {
                  return { ...elem, imagePath: elem.image, skuCode: elem.productSKU }
                })
                this.catchForTheDayArrayLength=this.catchForTheDayArray.length
              })
  
              this.service.getHomeData(res.data).subscribe((res: any) => {
                this.bannerImage = res.bannerImage.map((resp: any) => {
                  return this.baseUrl + resp
                })
  
                this.categoryList = res.catlst.map((item: any) => {
                  return {
                    id: item.id,
                    categoryName: item.categoryName,
                    categoryImageName: item.categoryImageName,
                    categoryImagePath: this.baseUrl + item.categoryImagePath
                  }
                })
  
               
  
              })
            }
          })
        }, 300);
      }

    })


  }

  onReload() {
    setTimeout(() => {
      var scrollupH: any = document.getElementById("homePageTop")
      scrollupH.scrollIntoView();
    }, 1000)
  }

  getCategoryList(item: any) {
    this.analyticsService.logAnalyticsEvent('Shop By Categories Search')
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


}
