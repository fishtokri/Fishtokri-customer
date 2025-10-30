import { HttpClient, HttpEvent, HttpHandler, HttpHeaders, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, single, of, timeout, retry, catchError } from 'rxjs';
import { ProductCartService } from './product-cart.service';
import { environment } from 'src/environments/environment';
import { CouponService } from './coupon.service';
import { ToastrService } from 'ngx-toastr';
@Injectable({
  providedIn: 'root'
})
export class GlobalService {
  baseURL = environment.apiUrl
  category = new BehaviorSubject<any>(null);

  constructor(
    private http: HttpClient,
    private cartService: ProductCartService,
    private couponService: CouponService,
    private toastrService: ToastrService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Initialize category safely for SSR
    if (isPlatformBrowser(this.platformId)) {
      const categoryData = localStorage.getItem("category");
      this.category.next(categoryData);
    }
  }

  // Helper method for safe localStorage access
  private getLocalStorageItem(key: string): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(key);
    }
    return null;
  }

  categoryId = signal(0)
  loginUserData = signal("")
  searchProduct = signal("")
  productCartArray = signal<any[]>([])

  calculatedValues = signal({
    subTotal:0,
    couponDiscount:0,
    reedemPoints:0,
    deliveryCharges:0,
    subtotal:0,
    total:0,
    productCount:0,
    couponApplied:false
  })

  setSearchProduct(data: any) {
    this.searchProduct.set(data)
  }

  getProductData(id: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/product/product/{${id}}`)
  }

  getCategoryList(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/category-attribute/only-main-category-list`)
  }

  //16-08-2023
  getSubCategoryList(id: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/category/subcategoriesbymaincategory?id=${id}`, '')
  }

  getCategoryListById(store: any, category: any): Observable<any> {
    // return this.http.get(this.baseURL + `/api/app/product/product-lst-by-category-id?CategoryId=${id}`)
    return this.http.get(this.baseURL + `/api/app/product/product-with-quantity?StoreId=${store}&CategoryId=${category}`)
  }

  profileData(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/web-app-customer/or-update-web-customer-profile`, data)
  }

  orderHistory(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/order/order-history-by-user/${this.cartService.getUserIdLocalStorage()}`)
  }


  setLoginUserData() {
    // console.log("get call setLoginUserData");
    if (this.cartService.getLoginUserLocalStorage()) {
      let data = (this.cartService.getLoginUserLocalStorage() || "")
      this.loginUserData.set(data)
      this.setProductCart()
    }
    // console.log("set login user data global service",this.loginUserData());
  }

  setProductCart() {
    if (this.getLocalStorageItem("productCart")) {
      // console.log("if set product cart",this.getLocalStorageItem("productCart"));
      // let data = JSON.parse(this.getLocalStorageItem("productCart") || "")
      let data = this.cartService.getLocalStorage()
      // console.log("data set product cart",data);
      // Ensure data is always an array
      this.productCartArray.set(Array.isArray(data) ? data : [])
      // console.log("productCartArray",this.productCartArray());
    } else {
      // Set empty array if no productCart in localStorage
      this.productCartArray.set([])
    }
  }

  setProfileImage(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/web-customer-app-image-mapping-master/change-profile-picture`, data)
  }

  getProfileImage(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/web-customer-app-image-mapping-master/customer-image/${this.cartService.getUserIdLocalStorage()}`)
  }

  getProfileData(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/web-app-customer/record-of-user-to-edit/${this.cartService.getUserIdLocalStorage()}`)
  }

  getProductSearch(item: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/product/search-bar-for-products?input=${item}`)
  }

  relatedProduct(product: any, store: any): Observable<any> {
    // return this.http.get(this.baseURL+`/api/app/product/product-by-related-category/${id}`)
    return this.http.get(this.baseURL + `/api/app/product/product-by-related-category?productId=${product}&StoreId=${store}`)
  }

  getDashboardData() {
    return this.http.get(this.baseURL + `/api/app/web-app-customer/customer-order-records/${this.cartService.getUserIdLocalStorage()}`)
  }

  addAddress(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/address`, data)
  }

  getAddressById(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/address/address-details-by-user/${this.cartService.getUserIdLocalStorage()}`)
  }

  removeAddressById(id: any): Observable<any> {
    return this.http.delete(this.baseURL + `/api/app/address/${id}`)
  }

  putAddress(id: any, data: any): Observable<any> {
    return this.http.put(this.baseURL + `/api/app/address/${id}`, data)
  }

  productRating(skucode: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/order/RatingsFormula?skucode=${skucode}`)
  }


  //order history ratings start
  addRating(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/rating`, data)
  }

  getRating(data: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/rating`, data)
  }

  putRating(id: any, data: any): Observable<any> {
    return this.http.put(this.baseURL + `/api/app/rating/${id}`, data)
  }

  deleteRating(id: any): Observable<any> {
    return this.http.delete(this.baseURL + `/api/app/rating/${id}`)
  }

  getRatingById(id: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/rating/${id}`)
  }

  getProductComments(skucode: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/order/ApprovedRatingList?SKUCode=${skucode}`)
  }

  checkRating(id: any, sku: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/rating/product-ratings-by-sku-and-user/${id}?SKUCOde=${sku}`)
  }

  // product page 

  getProductDetails(product: any, store: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/product/product-quantity-by-product-attribute?productId=${product}&storeId=${store}`)
  }

  getProductImages(productId: any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/product/product-images/${productId}`)
  }

  //order history ratings end


  //contact us start
  addContactUs(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/contact-us-master`, data)
  }
  //contact us end

  //23-02-2024 get store shipping charge
  getStoreShippingCharge(storeId:any){
    return this.http.get(this.baseURL + `/api/app/product/shipping-charge/${storeId}`)
  }


  // whatsapp api with template for order details and tracking

  sendTemplate(data: any): Observable<any> {
    // Validate required data before sending
    if (!data.phone || !data.name || !data.orderNumber) {
      console.error('WhatsApp template missing required data:', data);
      throw new Error('Missing required WhatsApp template data');
    }

    // Format phone number - ensure it's a string and remove any non-numeric characters except +
    const formattedPhone = String(data.phone).replace(/[^\d+]/g, '');

    //10-04-2024 added order number inside whatsapp message
    let obj = {
      "apiKey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4MTcxOTAzYjYyZWI0MGMwMGZkMzNhZiIsIm5hbWUiOiJBVEhBIEZPT0RTIFBSSVZBVEUgTElNSVRFRCIsImFwcE5hbWUiOiJBaVNlbnN5IiwiY2xpZW50SWQiOiI2ODE3MTkwM2I2MmViNDBjMDBmZDMzYWEiLCJhY3RpdmVQbGFuIjoiRlJFRV9GT1JFVkVSIiwiaWF0IjoxNzQ2MzQ0MTk1fQ.NLo_rY9qgxbrE9c3iKRJPcd8mPc5l2NCr-5XdsRUiqM",
      "campaignName": "whatsapp_order_details_send",
      "destination": "+91" + formattedPhone,
      "userName": data.name,
      "templateParams": [
        data.orderNumber || '',
        data.deliveryDate || '',
        data.deliveryTime || '',
        data.name || '',
        data.address || '',
        data.city || '',
        formattedPhone || '',
        data.products || '',
        String(data.price || '0'),
        data.paymentMethod || '',
      ]
    }

    console.log('Sending WhatsApp API request to AiSensy:', {
      destination: obj.destination,
      campaignName: obj.campaignName,
      orderNumber: data.orderNumber
    });

    return this.http.post('https://backend.aisensy.com/campaign/t1/api/v2', obj).pipe(
      timeout(15000), // 15 second timeout for WhatsApp API
      retry(1), // Retry once on failure
      catchError(error => {
        console.error('WhatsApp API Error:', error);
        // Don't throw error to prevent order completion failure
        return of({
          success: false,
          error: error.message || 'WhatsApp delivery failed',
          orderNumber: data.orderNumber
        });
      })
    );
  }

  //12-07-2024
  getCalculationAPI(data:any){
    // Ensure c_items is an array before mapping
    const items = Array.isArray(data.c_items) ? data.c_items : [];

    const transformedObject = {
      items: items.map((item:any) => ({
        // productId: item.productId,
        productPrice:item.price,
        quantity: item.count
      })),
      couponCode: data.c_couponApply,
      userId: data.c_userId ? data.c_userId : null,
      storeId: data.c_storeId,
      reedemPoints: data.c_redeemPoint
    };
    
    if(transformedObject.items.length == 0){
      this.calculatedValues.set({
        subTotal:0,
        couponDiscount:0,
        reedemPoints:0,
        deliveryCharges:0,
        subtotal:0,
        total:0,
        productCount:0,
        couponApplied:false
      })
    }

    this.couponService.getCalculations(transformedObject).subscribe((res:any)=>{
     
      if(res.status){
        // console.log("get data start",res.warningMessage);
        let couponDiscountIsApply=res.warningMessage.couponDiscount.couponDiscountIsApply
        
        let resData:any={
          ...res.data,
          productCount:data.c_items.length,
          couponApplied:couponDiscountIsApply ? couponDiscountIsApply : false
        }

        this.calculatedValues.set(resData)
        // console.log("get S",this.calculatedValues());
        
        if(res.warningMessage){
          if(res.warningMessage.couponDiscount.status){
            this.toastrService.success(res.warningMessage.couponDiscount.msg)
          }else{
            //not display message
          }

          if(res.warningMessage.redeemPoint.status){
            if(res.warningMessage.redeemPoint.msg == "Please provide at least one item in cart."){
              //not display message
            }else{
              this.toastrService.success(res.warningMessage.redeemPoint.msg)
            }
          }else{
            //not display message
          }
        }

      }else{
        // console.log("get W",this.calculatedValues());
        this.toastrService.warning('Something went wrong, Please try later!')
      }
    },
    (error:any)=>{
      // console.log("get E",error);
      this.calculatedValues.set({
        subTotal:0,
        couponDiscount:0,
        reedemPoints:0,
        deliveryCharges:0,
        subtotal:0,
        total:0,
        productCount:0,
        couponApplied:false
      })
      this.toastrService.warning('Products not found, Please add products into the cart!')
    }
  )
   
  }

  //15-07-2024
  razorpayOrder(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/razorpaycreateorder`, data)
  }

  razorpayVerifySignature(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/razorpayverifysignature`, data)
  }

  //31-08-2024
  getAllIndiaState(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/state/AllState`)
  }

  getCitiesByStateId(stateId:any){
    return this.http.get(this.baseURL + `/api/app/city/by-state/${stateId}`)
  }

  //25-09-2024 wallet
  getAllWalletVouchers(): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/isavailable-recharge-voucher`)
  }

  postInitiateRecharge(body:any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/recharge-voucher/initiate-recharge`,body)
  }

  walletVerifySignature(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/recharge-voucher/complete-recharge`, data)
  }

  WalletUpdate(id:any,data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/app/recharge-voucher/update-razorpayOrderId/${id}`, data)
  }

  getUserWalletBalance(id:any): Observable<any> {
    return this.http.get(this.baseURL + `/api/app/wallet-balance/get-wallet-balance?userId=${id}`)
  }

  resetPasswordCall(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/account/new-change-password`, data)
  }

  //login via password start
  passwordLoginCall(data: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/account/CustomLogin?phoneNumber=${data.phoneno}&loginMethod=Password&credentials=${data.password}`,data)
  }

  forgotPasswordOTPSend(data:any): Observable<any>{
    return this.http.post(this.baseURL + `/api/account/ForgotPasswordSendOtp?phoneNumber=${data.phoneno}`,data)
  }

  verifyOTPForgetPasswordCall(data:any): Observable<any>{
    return this.http.post(this.baseURL + `/api/account/ForgotPasswordFlow?phoneNumber=${data.phoneno}&otpNumber=${data.otp}`,data)
  }

  resetPasswordCallByOTP(data:any): Observable<any>{
    return this.http.post(this.baseURL + `/api/account/ForgotPasswordFlow?phoneNumber=${data.phoneno}&otpNumber=${data.otp}&newPassword=${data.password}`,data)
  }
   //login via password end

  // Delete user profile - Account deletion functionality
  deleteUserProfile(userId: any): Observable<any> {
    // Remove manual header setting to allow interceptor to handle authentication
    return this.http.delete(this.baseURL + `/api/app/web-app-customer/${userId}/soft-delete-user-profile`)
  }

}
