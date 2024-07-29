import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ProductCartService } from './product-cart.service';

@Injectable({
  providedIn: 'root'
})
export class CouponService {
  baseURL = environment.apiUrl

  couponCode = new BehaviorSubject<any>('');

  constructor(private http: HttpClient,private cardService:ProductCartService) { }

  validateCoupon(coupon: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/coupon-master/validate-coupon?couponName=${coupon}&userid=${this.cardService.decryptUserIdLocalStorage()}`, '')
  }

  redeemToken(token: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/redeem-transaction/redeem-point`, {
      "redeemPoint": token
    })
  }

  updateCoupon(coupon: any) {
    this.couponCode.next(coupon)
  }

  // insertOrder(data:any): Observable<any>{
  //   return this.http.post(this.baseURL+`/api/app/order/InsertOrder`, data)
  // }
  insertOrder(data: any): Observable<any> {
    const accessToken = localStorage.getItem("token"); // Replace this with your actual access token
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    });
    return this.http.post(this.baseURL + `/api/app/order/InsertOrder`, data, { headers });
  }

  checkUserCartProductValidation(data: any): Observable<any> {
    const accessToken = localStorage.getItem("token"); // Replace this with your actual access token
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    });
    return this.http.post(this.baseURL + `/api/app/order/UserCartProductValidation`, data, { headers });
  }

  checkUserOnlinePaymentValidation(data: any): Observable<any> {
    const accessToken = localStorage.getItem("token"); // Replace this with your actual access token
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    });
    return this.http.post(this.baseURL + `/api/app/order/UpdateOnlineOrderPaymentDetails`, data, { headers });
  }

  updateProductQuantity(StoreId: any, data: any): Observable<any> {
    return this.http.put(this.baseURL + `/api/app/new-inventory-master/inventory-stock/${StoreId}`, data)
  }

  getTokens(): Observable<any> {
    let id = this.cardService.decryptUserIdLocalStorage()
    return this.http.get(this.baseURL + `/api/app/redeem-transaction/redeem-value/${id}`)
  }

  orderTracking(orderId: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/order/track-order/${orderId}`)
  }

  getLogic(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/redeem-point`)
  }

  //22-03-2024 get point allocation value
  getPointAllocation(){
    return this.http.get(this.baseURL + `/api/app/point-allocation`)
  }

  getUserRedeemPoint(userId:any){
    return this.http.get(this.baseURL + `/api/app/redeem-transaction/user-wise-order/${userId}`)
  }

  putUserRedeemPoint(userId:any,redeemPoint:any){
    return this.http.put(this.baseURL + `/api/app/redeem-transaction/redeem-point-user-wise/${userId}?redeemPoint=${redeemPoint}`,{})
  }
  //end

  CheckredeemPoints(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/redeem-transaction/redeem-point`, data)
  }

  removeProductCount(storeId: any, data: any): Observable<any> {
    return this.http.put(this.baseURL + `/api/app/new-inventory-master/inventory-stock/${storeId}`, data)
  }

  updateCouponCode(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/customer-coupon-mapping`, data)
  }

  getCouponCodes(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/coupon-master`)
  }

  getCalculations(data:any):Observable<any>{
    return this.http.post(this.baseURL + `/api/app/order/calculate`, data)
  }

}
