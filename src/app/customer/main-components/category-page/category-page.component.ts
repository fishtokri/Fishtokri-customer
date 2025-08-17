import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalService } from '../../services/global.service';
import { AuthService } from '../../services/auth.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
@Component({
    selector: 'app-category-page',
    templateUrl: './category-page.component.html',
    styleUrls: ['./category-page.component.scss'],
    standalone: false
})
export class CategoryPageComponent {

  categoryList !: any[]

  //27-02-2024 data not found variable
  displayCategories:boolean=false;

  constructor(private router: Router, private service: GlobalService, private authService: AuthService,private meta: Meta,private readonly titleService: Title) { }


  

  ngOnInit(): void {
    this.updateMetaTags();
    this.onReload();
    // this.getCategoryList();
    this.authService.pinCode.subscribe((ress: any) => {
      if (ress == "not") {
        this.categoryList = [];
        if(this.categoryList.length > 0){
          this.displayCategories=true
        }else{
          this.displayCategories=false
        }
        return;
      } else {
        this.authService.storeProduct(ress).subscribe((store: any) => {
          let storeId = store.data;

          this.service.category.subscribe((res: any) => {
            this.service.getCategoryListById(storeId, res).subscribe((item: any) => {
              this.categoryList = item.data.map((elem: any) => {
                return {
                  imagePath: elem.image ? elem.image : '/ProductImage/ProductImages/DefaultImage.png',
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
                  batchNumber:elem.batchNumber,
                };
              });

              // Sort the categoryList based on the "productName" property
              this.categoryList.sort((a: any, b: any) =>
                a.productName.localeCompare(b.productName)
              );

              this.categoryList.sort((a:any,b:any)=> (a.quantity === 0? 1: b.quantity === 0 ? -1 : 0))

              if(this.categoryList.length > 0){
                this.displayCategories=true
              }else{
                this.displayCategories=false
              }
              
             
            });
          });
        });
      }
    });
  }

  onReload() {
    setTimeout(() => {
      var scrollupC: any = document.getElementById("categoryPageTop")
      scrollupC.scrollIntoView();
    }, 1000)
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

}
