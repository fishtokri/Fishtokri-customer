import { HttpClient, HttpEvent, HttpHandler, HttpHeaders, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { BehaviorSubject, Observable,of } from 'rxjs';
import { timeout, retry, catchError, shareReplay } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService implements HttpInterceptor {

  //15-04-2024 change session storage to local storage
  // pinCodeData = sessionStorage.getItem("pinCode") ? sessionStorage.getItem('pinCode') : 'nott'
  pinCodeData: string = 'nott';
  pinCode = new BehaviorSubject<any>(this.pinCodeData);

  baseURL = environment.apiUrl
  constructor(
    private http: HttpClient,
    private toastr: ToastrService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Initialize pinCodeData safely for SSR
    if (isPlatformBrowser(this.platformId)) {
      this.pinCodeData = localStorage.getItem("pinCode") ? localStorage.getItem('pinCode')! : 'nott';
      // Use setTimeout to ensure proper initialization order
      setTimeout(() => {
        this.pinCode.next(this.pinCodeData);
      }, 0);
    }
  }

  // Helper method for safe localStorage access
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

  updatePinCode(code: any) {
    this.storeProduct(code).subscribe((res: any) => {
      if (res.data) {
        this.toastr.success("We do delivery in your area, Order now!")
        //15-04-2024 change session storage to local storage
        // sessionStorage.setItem("pinCode", code)
        this.setLocalStorageItem("pinCode", code)
        this.pinCode.next(code)
      } else if (res.message) {
        this.toastr.warning(res.message)
        this.pinCode.next("nott")
      } else {
        this.toastr.warning("not availble in your area")
        // console.log("not available in your area !!")
      }
    })
  }



  getToken(username: string, password: string): Observable<any> {
    const body = new URLSearchParams();
    body.set('grant_type', 'password');
    body.set('client_id', 'MarketPlace_App');
    body.set('username', 'admin'); // admin
    body.set('password', '1q2w3E*'); // 1q2w3E*
    body.set('scope', 'MarketPlace');

    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
      })
    };
    return this.http.post<any>(this.baseURL + '/connect/token', body, httpOptions);
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const userToken = this.getLocalStorageItem('token');

    // Only add Authorization header if token exists and is not null/empty
    if (userToken && userToken.trim() !== '' && userToken !== 'null') {
      const modifiedReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${userToken}`),
      });
      return next.handle(modifiedReq);
    }

    // If no valid token, proceed with original request
    return next.handle(req);
  }


  getHomeData(id: any): Observable<any> {
    if (id === undefined || id === null) {
      // Return an empty observable when id is undefined or null
      return of(null);
    }
    return this.http.get(this.baseURL + `/api/app/homescreendata?StoreId=${id}`).pipe(
      timeout(15000), // 15 second timeout for home data API
      retry(2), // Retry up to 2 times on failure
      catchError(error => {
        console.error('Home data API error:', error);
        // Return empty data structure to prevent page breaking
        return of({
          bannerImage: [],
          catlst: [],
          data: { bannerImage: [], categoryList: [] }
        });
      }),
      shareReplay(1) // Cache the response for subsequent calls
    );
  }

  getComboOffer(id: any): Observable<any> {
    if (id === undefined || id === null) {
      // Return an empty observable when id is undefined or null
      return of(null);
    }
    return this.http.get(this.baseURL + `/api/app/combo-detail/combo-offer-product-from-store-inventory/${id}`).pipe(
      timeout(12000), // 12 second timeout for combo offer API
      retry(2), // Retry up to 2 times on failure
      catchError(error => {
        console.error('Combo offer API error:', error);
        // Return empty data structure to prevent page breaking
        return of({ data2: [] });
      }),
      shareReplay(1) // Cache the response for subsequent calls
    );
  }

  getBestSellers(id: any): Observable<any> {
    if (id === undefined || id === null) {
      // Return an empty observable when id is undefined or null
      return of(null);
    }
    return this.http.get(this.baseURL + `/api/app/best-seller/best-seller-list-dapper/${id}`).pipe(
      timeout(10000), // 10 second timeout for best-seller API
      retry(2), // Retry up to 2 times on failure
      catchError(error => {
        console.error('Best-seller API error:', error);
        // Return empty data structure to prevent page breaking
        return of({ data: [] });
      }),
      shareReplay(1) // Cache the response for subsequent calls
    );
  }

  //20-02-2024 get catch for the day data using store id inside home page
  storeCatchForTheDayProduct(id: any): Observable<any> {
    if (id === undefined || id === null) {
      // Return an empty observable when id is undefined or null
      return of(null);
    }
    return this.http.get(this.baseURL + `/api/app/best-seller/available-stock-product/${id}`).pipe(
      timeout(12000), // 12 second timeout for catch for the day API
      retry(2), // Retry up to 2 times on failure
      catchError(error => {
        console.error('Catch for the day API error:', error);
        // Return empty data structure to prevent page breaking
        return of({ data: [] });
      }),
      shareReplay(1) // Cache the response for subsequent calls
    );
  }

  storeProduct(pinCode: any): Observable<any> {
    if (pinCode === undefined || pinCode === null || pinCode === 'nott') {
      // Return an empty observable when id is undefined or null
      return of(null);
    }
    pinCode = parseInt(pinCode)
    return this.http.get(this.baseURL + `/api/app/order/store?pincode=${pinCode}`).pipe(
      timeout(10000), // 10 second timeout for store lookup API
      retry(2), // Retry up to 2 times on failure
      catchError(error => {
        console.error('Store lookup API error:', error);
        // Return empty data structure to prevent page breaking
        return of({ data: null, message: 'Service temporarily unavailable' });
      }),
      shareReplay(1) // Cache the response for subsequent calls
    );
  }

  userRegister(number: any, otp: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/account/CustomRegisterPrince?phoneNumber=${number}&OtpNumber=${otp}`, '', { responseType: 'text' })
  }

  userLogin(number: any, otp: any): Observable<any> {
    return this.http.post(this.baseURL + `/api/account/customLogin?phoneNumber=${number}&OtpNumber=${otp}`, '', { responseType: 'text' })
  }

  userIdDetaols(): Observable<any> {
    const accessToken = this.getLocalStorageItem("token"); // Replace this with your actual access token
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    });
    return this.http.get(this.baseURL + `/api/app/unique-user-name-master/logged-in-user-details`, { headers })
  }

  // login service

  sendOtp(mobile: any): Observable<any> {
    return this.http.post(`${this.baseURL}/api/app/web-app-customer/send-otp?PhoneNumber=${mobile}`, {})
  }

  verifyOtp(mobile: any, otp: any): Observable<any> {
    return this.http.get(`${this.baseURL}/api/app/web-app-customer/verify-otp?number=${mobile}&otp=${otp}`)
  }

  resendOtp(mobile: any): Observable<any> {
    return this.http.get(`${this.baseURL}/api/app/web-app-customer/resend-otp?mobile=${mobile}`)
  }
}
