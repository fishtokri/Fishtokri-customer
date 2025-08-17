import { Component } from '@angular/core';
import { CouponService } from '../../services/coupon.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
@Component({
    selector: 'app-order-tracking-page',
    templateUrl: './order-tracking-page.component.html',
    styleUrls: ['./order-tracking-page.component.scss'],
    standalone: false
})
export class OrderTrackingPageComponent {

  trackingData : any;
  baseUrl=environment.apiUrl

  constructor(private service : CouponService,private meta: Meta, private readonly titleService: Title){}

  ngOnInit(): void {
    this.updateMetaTags()
    let orderId = localStorage.getItem("orderId")
    this.service.orderTracking(orderId).subscribe((res:any)=>{
      // console.log("the order details : ", res)
      this.trackingData = {...res.details, img : `${this.baseUrl}${res['details'].productImage}`}
    })    
  }

  updateMetaTags(){
    this.titleService.setTitle("Order Tracking")
    this.meta.updateTag(
      { name: 'description', content: 'order tracking' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'order tracking, order tracking fishtokri, fishtokri order tracking' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Order Tracking' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'order' }, 
    );
  }

}
