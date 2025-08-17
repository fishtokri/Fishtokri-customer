import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { empty } from 'rxjs';
import { ProductCartService } from '../../services/product-cart.service';
import { GlobalService } from '../../services/global.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment.development';
@Component({
    selector: 'app-product-card',
    templateUrl: './product-card.component.html',
    styleUrls: ['./product-card.component.scss'],
    standalone: false
})
export class ProductCardComponent implements OnInit {
  @Input('data') data !: any;

  count: number = 0
  localData: any[] = []
  piece : any;
  serve : any;
  quantity : number = 0;
  baseUrl=environment.apiUrl;

  constructor(private router: Router, private cartService: ProductCartService, private service: GlobalService, private toastr: ToastrService) { 
  }

  ngOnInit(): void {

    let endIndex = 0;
    if (this.data.serve && typeof this.data.serve === 'string') {
    endIndex = this.data.serve.indexOf('|') - 1;
    this.piece = this.data.serve?this.data.serve.substring(0, endIndex).trim():0;
    this.quantity = this.data.quantity?this.data.quantity:0
    this.serve = this.data.serve?this.data.serve.substring(endIndex+3):0
    }
    // const endIndex = this.data.serve?this.data.serve.indexOf('|') - 1:0; // Get the index just before the "|"
    // this.piece = this.data.serve?this.data.serve.substring(0, endIndex).trim():0;
    // this.quantity = this.data.quantity?this.data.quantity:0
    // this.serve = this.data.serve?this.data.serve.substring(endIndex+3):0
    this.cartService.productCart.subscribe((res: any) => {
      this.localData = res
      if (res) {
        res.map((item: any) => {
          if (item.productId == this.data.productId) {
            this.count = item.count
          }
        })
      }
    })
  }

  addProduct() {
    if (localStorage.getItem("productCart")) {
      //27-03-2024 update only for combo offers quantiry we add quantity variable for user can order multiple combo product
      this.quantity = this.data.quantity?this.data.quantity:0
      this.count++
      let array = this.cartService.getLocalStorage()
      array.push({ ...this.data, count: this.count })
      this.cartService.setLocalStorage(array)
      // localStorage.setItem("productCart", JSON.stringify(array))
      this.cartService.addProduct(array)
      //check product cart 25-08-2023
      this.service.setProductCart()

      this.callMainFunction()
    } else {
      //27-03-2024 update only for combo offers quantiry we add quantity variable for user can order multiple combo product
      this.quantity = this.data.quantity?this.data.quantity:0
      this.count++
      let array = [{ ...this.data, count: this.count }]
      // localStorage.setItem("productCart", JSON.stringify(array))
      this.cartService.setLocalStorage(array)
      this.cartService.addProduct(array)
      //check product cart 25-08-2023
      this.service.setProductCart()

      this.callMainFunction()
    }
  }

  incrementCount() {
    if(this.count >= 10){
      alert("For bulk order call us on +91 9220200100")
    }else{
      this.count++
      this.cartService.increaseProductCount(this.data.productId, this.count)
      this.service.setProductCart()

      this.callMainFunction()
      //19-03-2024 add message when product is not available
      if(this.data.quantity == this.count){
        this.toastr.warning("Product is currently out of stock")
      }
    }
  }

  decrementCount(){
    this.count--
    this.cartService.decrementProductCount(this.data.productId, this.count)
    this.service.setProductCart()

    this.callMainFunction()
  }

 

  getProductDetails() {
    if(this.data.combo){
      // this.toastr.warning("Combo offer section is not available.")
    }else{
      this.reloadPage("/product")
      localStorage.setItem("category", "Chicken")
      localStorage.setItem("productId", this.data.productId)
      localStorage.setItem("comboProductDetails", JSON.stringify(this.data))
    }
  }

  reloadPage(url:any){
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
      this.router.navigate([url]));
  }



  callMainFunction(){
    setTimeout(()=>{
      let calculationObject={
        c_items:this.service.productCartArray(),
        c_redeemPoint:localStorage.getItem("redeemPointChecked") ? localStorage.getItem("redeemPointChecked") : false,
        c_couponApply:localStorage.getItem("appliedCouponCode") ? localStorage.getItem("appliedCouponCode") : null,
        c_userId:this.cartService.getUserIdLocalStorage(),
        c_storeId:this.cartService.getStoreIdLocalStorage()
      }
      this.service.getCalculationAPI(calculationObject)
    },500)
  }

}
