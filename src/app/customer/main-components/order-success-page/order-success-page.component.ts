import { Component, Injector, OnInit, effect, } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductCartService } from '../../services/product-cart.service';
import { GlobalService } from '../../services/global.service';
import { ToastrService } from 'ngx-toastr';
import { CouponService } from '../../services/coupon.service';
import { AddressService } from '../../services/address.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-order-success-page',
    templateUrl: './order-success-page.component.html',
    styleUrls: ['./order-success-page.component.scss'],
    standalone: false
})
export class OrderSuccessPageComponent implements OnInit {
  cartItems: any[] = []
  totalPrice: number = 0;
  remainingValue: number = 0
  items: any = 0

  cartTotal: any;
  cartTotalArray: any = [];

  constructor(private formBuilder: FormBuilder, private addressService: AddressService, private couponService: CouponService, private toastr: ToastrService, private router: Router, private cartService: ProductCartService, 
    private service: GlobalService, private injector: Injector,private meta: Meta, private readonly titleService: Title) {

  }


  ngOnInit(): void {
    this.updateMetaTags()
    document.getElementById("openOrderSuccessModal")?.click()
    // this.getOrder()
    setTimeout(()=>{
      document.getElementById('successPopupClose')?.click()
    },6000)
  }

  getOrder() {
   
  }

  trackOrder() {
    
  }


  redirectHome(){
    this.service.calculatedValues.set({
      subTotal:0,
      couponDiscount:0,
      reedemPoints:0,
      deliveryCharges:0,
      subtotal:0,
      total:0,
      productCount:0,
      couponApplied:false
    })
    this.router.navigateByUrl("/")
  }


  updateMetaTags(){
    this.titleService.setTitle("Order Success")
    this.meta.updateTag(
      { name: 'description', content: 'order success' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'order success, order success fishtokri, fishtokri order success' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Order Success' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'order' }, 
    );
  }

}
