import { Component, OnInit } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from '../../services/auth.service';
import { GlobalService } from '../../services/global.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
import { ProductCartService } from '../../services/product-cart.service';
@Component({
    selector: 'app-loyalty-program-page',
    templateUrl: './loyalty-program-page.component.html',
    styleUrls: ['./loyalty-program-page.component.scss'],
    standalone: false
})
export class LoyaltyProgramPageComponent implements OnInit {

  bannerImage !: any[]
  bestSellers !: any[]
  categoryList !: any[]

  baseUrl=environment.apiUrl

  customOption: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    autoWidth: true,
    margin: 15,
    navSpeed: 700,
    navText: ['', ''],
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
    nav: false
  }



  customOptionCustomer: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    center: true,
    autoWidth: true,
    smartSpeed: 1200,
    margin: 15,
    navSpeed: 800,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 3
      },
      740: {
        items: 3.8
      },
      940: {
        items: 3.8
      }
    },
    nav: false
  }

  constructor(private service: AuthService, private categoryService: GlobalService, private meta: Meta, private readonly titleService: Title,
    private cartService: ProductCartService,
  ) { }
  ngOnInit(): void {
    this.updateMetaTags();
    this.loadHomeData();
  }

  loadHomeData() {
    this.service.pinCode.subscribe((res: any) => {
      if (res === "not") {
        this.bannerImage = []
        this.categoryList = []
        this.bestSellers = []
        return;
      } else {
        setTimeout(() => {
          this.service.storeProduct(res).subscribe((res: any) => {
            this.cartService.setStoreIdLocalStorage(res.data)
            this.service.getBestSellers(res.data).subscribe((item: any) => {
              this.bestSellers = item.data.map((elem: any) => {
                return { ...elem, imagePath: elem.image }
              })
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
          })
        }, 300);
      }

    })
  }

  ngAfterViewChecked(): void {
    
  }

  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    autoWidth: true,
    margin: 15,
    navSpeed: 700,
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 3
      },
      940: {
        items: 3
      }
    },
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



  updateMetaTags() {
    this.titleService.setTitle("Loyalty Program")
    this.meta.updateTag(
      { name: 'description', content: 'loyalty program' },
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'loyalty program, loyalty program fishtokri, fishtokri loyalty program' },
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Loyalty Program' },
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'loyalty' },
    );
  }

}
