import { AfterViewInit, Component, ElementRef, Input, OnInit, Renderer2, SimpleChanges, ViewChild, effect, Inject, PLATFORM_ID, ChangeDetectionStrategy, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

import { FormControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GlobalService } from '../../services/global.service';
import { ProductCartService } from '../../services/product-cart.service';
import { Observable, Subject, takeUntil } from 'rxjs';
import { CouponService } from '../../services/coupon.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth.service';
import { environment } from 'src/environments/environment.development';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class HeaderComponent implements OnInit, AfterViewInit, OnDestroy {
  private destroy$ = new Subject<void>();
    @ViewChild('closebtn', { static: true }) closebtn!: ElementRef;
    @ViewChild("confimOTPREF") confimOTPREF!: ElementRef;
    @ViewChild("confimOTPCheckoutREF") confimOTPCheckoutREF!: ElementRef;

    userinfo!: FormGroup;

    //14-08-2023
    registerUser!: FormGroup;

    phoneNO: any;
    votp: boolean = false;
    pViaOtp: boolean = true;
    confimOtp: boolean = false;
    topsearch: any = 0;
    currensearch: any;
    //15-04-2024 change session storage to local storage
    // userlocation: any = sessionStorage.getItem("pinCode") ? sessionStorage.getItem('pinCode') : "";
    userlocation: any = "";
    items: any = 0
    oldValue: any
    newValue: any
    oldArray: any
    newArray: any
    cartItems: any[] = []
    remainingValue: number = 0
    count: number = 0
    totalPrice: number = 0
    discountedPrice: number = 0
    localData: any[] = []
    categoryList: any[] = []
    categoryListB: boolean = false;
    couponDiscount: number = 0
    searchedResults: any[] = []
    searchedResultsMob: any[] = []
    optSend: boolean = false;
    loginMessage: any;

    baseUrl=environment.apiUrl

    locationArray = [
        { id: 'mum', location: 'Mumbai' },
        { id: 'tn', location: 'Thane' },
        { id: 'pn', location: 'Pune' },
        { id: 'vi', location: 'Vasai' },
        { id: 'vs', location: 'Vashi' },
    ]

    userLoginOrNot: boolean = true;
    displaySearchList: boolean = false;
    searchProduct: any = "";

    //16-08-2023
    subcategoryList: any[] = []

    //25-08-2023
    productItem: boolean = false;
    searchedMobCard: boolean = false;

    selectedItemIndex: number = -1;

    selectedClassIndex: any = 0;
    checkCategoryArrayLength: any;
    cDeliveryCharge:number=0;

    //login using password start
    loginUsingPasswordBoolean: boolean = true;
    showLoginUsingPasswordBoolean: boolean = false;
    resetPasswordForm!: FormGroup;
    addNewPasswordBoolean:boolean=true;
    verifyOTPButtonBoolean:boolean=false;
    forgetPasswordOTPInputBoolean:boolean=false;
    showForgotPasswordText:boolean=false;
    //login using password end
    showPasswordLogin:boolean=false;

    constructor(
        private router: Router,
        private authService: AuthService,
        private toastr: ToastrService,
        private couponService: CouponService,
        private formBuilder: FormBuilder,
        private service: GlobalService,
        private cartService: ProductCartService,
        private renderer: Renderer2,
        private cdr: ChangeDetectorRef,
        @Inject(PLATFORM_ID) private platformId: Object
    ) {
        this.userinfo = this.formBuilder.group({
            phoneno: [''],
            otpno: [''],
            password: [''],
        })

        //14-08-2023
        this.registerUser = this.formBuilder.group({
            phoneNumber: [''],
            OtpNumber: ['']
        })

        //03-10-2024
        this.resetPasswordForm = this.formBuilder.group({
            phoneNumber: [''],
            password: [''],
            otp: ['']
        })

      //check user login or not 10-07-2024 
      effect(() => {
        if (this.service.loginUserData()) {
          this.userLoginOrNot = false;
        } else {
          this.userLoginOrNot = true;
        }
      })

      effect(() => {

        if (this.service.productCartArray().length == 0) {
          // console.log("inside show wm");
          this.productItem = true;
        } else {
          // console.log("inside defualt");
          this.productItem = false;
        }

        // Only update calculated values (coupon, delivery charges) from signals
        // Let BehaviorSubject handle items count and basic price for immediate updates
        if(this.service.calculatedValues()){
            this.couponDiscount=this.service.calculatedValues().couponDiscount
            this.remainingValue=this.service.calculatedValues().total
            this.cDeliveryCharge=this.service.calculatedValues().deliveryCharges
        }

      })

      



    }

    ngAfterViewInit() {
      if (this.userlocation.length >= 6) {
        let pinbtn = document.getElementById('pin-btn') as HTMLElement;
        pinbtn.removeAttribute('disabled');
        document.getElementById("pin-btn")?.classList.remove('pin-inactive')
      }

      const pinCode = this.getLocalStorageItem("pinCode");
      if (pinCode) {
        this.userlocation = pinCode;
        this.authService.storeProduct(pinCode).pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
          if (res.data) {
            // this.toastr.warning(res.data)
          } else {
            this.toastr.warning(res.message)
          }
          this.cdr.markForCheck();
        })
      } else {
        let infoUrls=['privacy-policy','blog','faq','about-us','why-fishtokri','contact-us','terms-and-conditions','fssai-certificate']
        const currentRoute:any = this.router.url.split('/').pop();
        const navigateToUser = infoUrls.includes(currentRoute);
        if(navigateToUser){
            //navigate to user to link without pincode
        }else{
            this.userlocation = ""
            if (isPlatformBrowser(this.platformId)) {
              document.getElementById("locationBtn")?.click()
            }
        }

        
      
      }


      



      this.couponService.getCouponCodes().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
        this.availableCoupons = res.items.filter((elem: any) => {
          return elem.isAvailable
        })
        this.cdr.markForCheck();
      })

      // if (this.userlocation.length >= 6) {
      //     let pinbtn = document.getElementById('pin-btn') as HTMLElement;
      //     pinbtn.removeAttribute('disabled');
      //     document.getElementById("pin-btn")?.classList.remove('pin-inactive')
      // }


      // //15-04-2024 change session storage to local storage
      // // if (sessionStorage.getItem("pinCode")) {
      //     if (localStorage.getItem("pinCode")) {
      //     // this.userlocation = sessionStorage.getItem('pinCode')
      //     this.userlocation = localStorage.getItem('pinCode')
      //     // this.authService.storeProduct(sessionStorage.getItem("pinCode")).subscribe((res: any) => {
      //         this.authService.storeProduct(localStorage.getItem("pinCode")).subscribe((res: any) => {
      //         if (res.data) {
      //             // this.toastr.warning(res.data)
      //         } else {
      //             this.toastr.warning(res.message)
      //         }
      //     })
      // } else {
      //     // this.userlocation = ""
      //     // document.getElementById("locationBtn")?.click()
      // }

      this.service.getCategoryList().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
        this.categoryList = res.categorylst.map((item: any) => {
          return { ...item, image: `${this.baseUrl}${item.iconPath}` }
        })

        //redirect same page
        if (this.categoryList.length > 0) {
          this.categoryListB = true;
        } else {
          this.categoryListB = false;
        }
        this.cdr.markForCheck();
      })

      const appliedCouponCode = this.getLocalStorageItem("appliedCouponCode");
      if (appliedCouponCode) {
        let data = {
          value: appliedCouponCode
        }
        this.couponCodeValue = appliedCouponCode;
        this.applyCoupon(data, false)
      }




      this.cartService.productCart.pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
        if (res) {
          // console.log("cehK_responseeeeeee>>>", res)

          // Immediate cart updates - these take priority over signals
          this.items = res.length
          if (res.length > 0) {
            this.isCouponApplied = 'someRandomValueSoICanApplyCouponOnEveryChange'
            this.applyCoupon({ value: this.getLocalStorageItem("appliedCouponCode") }, false)
          }
          let total: number = 0
          let array: any = []

          res.map((item: any) => {
            array.push({ ...item, image: `${this.baseUrl}${item['imagePath']}` })
            total += (item.price * item.count)
          })

          this.cartItems = array
          // console.log("header_image", this.cartItems)
          this.totalPrice = total
          this.remainingValue = this.totalPrice
          this.couponDiscount = 0
        }
        this.cdr.markForCheck();
      })




      this.localData = this.cartService.cartItem.getValue()

      // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
      setTimeout(() => {
        this.searchProduct = this.service.searchProduct()
      }, 0)

      this.service.setLoginUserData()

      this.service.setProductCart()

      this.callMainFunction()

    }


    previousValue: any[] = [];
    availableCoupons: any[] = []
    latestValue: any[] = [];
    couponCodeValue: any = ""

    // Helper methods for safe localStorage access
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

    private removeLocalStorageItem(key: string): void {
        if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem(key);
        }
    }

    ngOnInit(): void {
        // console.log("header call--->");

        // Initialize userlocation safely for SSR
        if (isPlatformBrowser(this.platformId)) {
            this.userlocation = this.getLocalStorageItem("pinCode") || "";
        }
    }

    openIndex: number = -1;

    toggle(index: number) {
        this.openIndex = this.openIndex === index ? -1 : index;
    }


    emptySearchBox() {
        this.service.setSearchProduct("")
    }

    getPinCode(event: any) {
       
        this.authService.updatePinCode(event.value)
        document.getElementById("closeButn")?.click()

        this.authService.storeProduct(event.value).pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
            this.cartService.setStoreIdLocalStorage(res.data)
            this.cdr.markForCheck();
        })

        //15-04-2024 change session storage to local storage
        // sessionStorage.setItem("pinCode", event.value)
        this.setLocalStorageItem("pinCode", event.value)

        //15-04-2024 change session storage to local storage
        // this.userlocation = sessionStorage.getItem('pinCode')
        this.userlocation = this.getLocalStorageItem('pinCode') || ""

        //12-07-2024 empty productcart if user change pincode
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
        this.cartService.setLocalStorage([])
        window.location.reload()
    }

    closeCanvas() {
    }

    //global search
    globalSearch(product: any) {
        if (product.target.value.length == 0) {
            this.searchedResults = []
            this.searchedResultsMob = []
            this.displaySearchList = false;
            this.searchedMobCard = false;
            this.selectedClassIndex = 0;
        } else {
            this.displaySearchList = true;
            this.searchedMobCard = true;
            this.service.getProductSearch(product.target.value).pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
                this.checkCategoryArrayLength = res.data.length
                if (res.data.length > 0) {
                    this.searchedResults = res.data
                    this.searchedResultsMob = res.data.slice(0, 6)
                } else {
                    this.searchedResults = [{ productName: 'Search not found' }]
                    this.searchedResultsMob = [{ productName: 'Search not found' }]
                }
                this.cdr.markForCheck();
            })
        }
    }

    getSearchProduct(sproduct: any) {
        // console.log("get sproduct-------------->",sproduct);

        if (sproduct.productName == "Search not found") {
            this.redirectTo('/')
            this.displaySearchList = false;
        } else {
            this.service.setSearchProduct(sproduct.productName)
            this.searchProduct = this.service.searchProduct()

            this.setLocalStorageItem("productId", sproduct.productId)
            // this.router.navigateByUrl("/product")
            this.redirectTo('/product')
        }


    }

    onKeydown(event: KeyboardEvent) {

        if (this.selectedClassIndex >= this.checkCategoryArrayLength) {
            this.selectedClassIndex = -1;
        }


        if (event.key == "ArrowDown" && this.selectedClassIndex != "hideEnter") {
            this.selectedClassIndex++;
            // console.log("get selectedClassIndex",this.selectedClassIndex);
        } else if (event.key == "ArrowUp" && this.selectedClassIndex != "hideEnter") {
            if (this.selectedClassIndex > 0) {
                this.selectedClassIndex--
            } else {
                this.selectedClassIndex = 0;
            }
        }

        if (event.key == "Enter") {

            this.getSearchProduct(this.searchedResults[this.selectedClassIndex])
        }


    }

    redirectTo(uri: string) {
        this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
            this.router.navigate([uri]));
    }



    getCategory(id: any) {
        this.service.category.next(id)
        // this.router.navigateByUrl('/category')
        this.redirectToCategoty('/category')
    }

    redirectToCategoty(uri: string) {
        this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
            this.router.navigate([uri]));
    }

    incrementCount(id: any, count: any) {
        this.cartService.increaseProductCount(id, count + 1)
        this.couponDiscount = 0
        this.isCouponApplied = "forChangingTheCouponAGain"
        const appliedCouponCode = this.getLocalStorageItem("appliedCouponCode");
        if (appliedCouponCode) {
            let data = {
                value: appliedCouponCode
            }
            this.couponCodeValue = appliedCouponCode;
            this.applyCoupon(data, false)
        }
        //check product cart 25-08-2023
        this.service.setProductCart()

        this.callMainFunction()
    }

    decrementCount(id: any, count: any) {
        this.cartService.decrementProductCount(id, count - 1)
        this.couponDiscount = 0
        this.couponCodeValue = ''
        this.isCouponApplied = "forChangingTheCouponAGain"
        if (this.items == 0) {
            this.removeLocalStorageItem("appliedCouponCode")
            this.isCouponApplied = ''
            this.renderer.selectRootElement(this.closebtn.nativeElement).click()
        } else {
            const appliedCouponCode = this.getLocalStorageItem("appliedCouponCode");
            if (appliedCouponCode) {
                let data = {
                    value: appliedCouponCode
                }
                this.couponCodeValue = appliedCouponCode;
                this.applyCoupon(data, false)
            }
        }
        //check product cart 25-08-2023
        this.service.setProductCart()

        this.callMainFunction()
    }

    removeProduct(id: any) {
        this.cartService.removeProduct(id)
        this.couponCodeValue = ''
        this.isCouponApplied = "forChangingTheCouponAGain"
        if (this.items == 0) {
            this.removeLocalStorageItem("appliedCouponCode")
            this.isCouponApplied = ''
            this.renderer.selectRootElement(this.closebtn.nativeElement).click()
        } else {
            const appliedCouponCode = this.getLocalStorageItem("appliedCouponCode");
            if (appliedCouponCode) {
                let data = {
                    value: appliedCouponCode
                }
                this.couponCodeValue = appliedCouponCode;
                this.applyCoupon(data, false)
            }
        }
        //check product cart 25-08-2023
        this.service.setProductCart()

        this.callMainFunction()
    }



    previousArray: any[] = [];
    latestArray: any[] = [];


    isCouponApplied: any
    doubleCoupons: boolean = false
    timer: boolean = true
    timeValue: number = 59

    resendOptTimer() {
        let timeINter = setInterval(() => {
            this.timeValue--
            if (this.timeValue == 55) {
                this.optSend = false
            }
            if (this.timeValue == 0) {
                this.timer = false
                clearInterval(timeINter)
            }
        }, 1000)
    }


    applyCoupon(coupon: any, toastr: boolean) {
        // console.log("get coupon",coupon.value,typeof(coupon.value));
        if(coupon.value != null && coupon.value != "" && coupon.value != undefined){
            this.setLocalStorageItem("appliedCouponCode",coupon.value)
            this.couponCodeValue = this.getLocalStorageItem("appliedCouponCode")

            // Trigger immediate change detection for coupon application
            this.cdr.markForCheck()

            // Call the calculation API immediately without timeout for instant coupon calculation
            this.callMainFunctionImmediate()

            if(this.service.calculatedValues().couponDiscount != 0){
                // this.toastr.warning("Coupon has already been applied.")
            }
        }else{
            this.couponCodeValue = null
            this.removeLocalStorageItem("appliedCouponCode")

            // Reset coupon discount immediately when removing coupon
            this.couponDiscount = 0

            // Trigger immediate change detection
            this.cdr.markForCheck()

            // Recalculate without coupon immediately
            this.callMainFunctionImmediate()
        }

        // if (this.isCouponApplied === coupon.value) {
        //     if (toastr) {
        //         this.toastr.warning("Coupon has already been applied.")
        //     }
        //     return;
        // } else {
        //     this.couponService.validateCoupon(coupon.value).subscribe((res: any) => {
        //         if (res.msg == "Sorry! You've Already Availed This Coupon !") {
        //             this.toastr.error(res.msg)
        //             return;
        //         }
        //         if (!res.status || res.data.isExpired || res.data.isDeleted || res.error) {
        //             this.isCouponApplied = ""
        //             localStorage.removeItem("appliedCouponCode")
        //             if (toastr) {
        //                 this.toastr.error("Coupons is not valid")
        //             }
        //             this.couponDiscount = 0
        //             this.remainingValue = this.totalPrice
        //         } else {
        //             if (res.data.isPercentage) {
        //                 if (this.totalPrice >= res.data.minimumCartAmount) {
        //                     this.couponDiscount = (res.data.couponValue / 100) * this.totalPrice
        //                     if (this.couponDiscount >= res.data.maximumDiscount) {
        //                         this.remainingValue = this.totalPrice - res.data.maximumDiscount
        //                         this.isCouponApplied = coupon.value;
        //                         this.couponDiscount = res.data.maximumDiscount
        //                         this.doubleCoupons = true
        //                     } else {
        //                         this.remainingValue = this.totalPrice - this.couponDiscount
        //                         this.isCouponApplied = coupon.value;
        //                         this.doubleCoupons = true
        //                     }
        //                     if (toastr) {
        //                         this.toastr.success("Coupon Applied successfully")
        //                     }
        //                     localStorage.setItem("appliedCouponCode", coupon.value)
        //                     this.couponService.updateCoupon(coupon.value)
        //                 } else if (this.totalPrice == 0) {
        //                     //ajay 24-08-2023
        //                     // this.toastr.warning(`Amount should be greater than ${res.data.minimumCartAmount}`)
        //                 } else {
        //                     if (toastr) {
        //                         this.toastr.warning(`Amount should be greater than ${res.data.minimumCartAmount}`)
        //                     }
        //                 }
        //             } else {
        //                 if (this.totalPrice >= res.data.minimumCartAmount) {
        //                     this.couponDiscount = res.data.couponValue
        //                     this.remainingValue = this.totalPrice - res.data.couponValue
        //                     this.isCouponApplied = coupon.value;
        //                     this.doubleCoupons = true
        //                     if (toastr) {
        //                         this.toastr.success("Coupon Applied successfully")
        //                     }
        //                     localStorage.setItem("appliedCouponCode", coupon.value)
        //                     this.couponService.updateCoupon(coupon.value)
        //                 } else {
        //                     if (toastr) {
        //                         this.toastr.warning(`Amount should be greater than ${res.data.minimumCartAmount}`)
        //                     }
        //                 }
        //             }
        //         }
        //     },
        //         (error: any) => {
        //             localStorage.removeItem("appliedCouponCode")
        //         })
        // }
    }


    getPhoneNo(data: any) {
        this.phoneNO = data.target.value
        this.phoneNumber = data.target.value

        if (this.phoneNO.length === 10) {
            document.getElementById("btn-PVO")?.classList.remove('btn-inactive')
            let btnone = document.getElementById('btn-PVO') as HTMLElement;
            btnone.removeAttribute('disabled');
            if (data.key == "Enter") {
                // this.proceedOtp()
            }

            this.showLoginUsingPasswordBoolean=true;
            this.loginUsingPasswordBoolean=false;
        } else if (this.phoneNO.length === 0) {
            //back to proceed
            this.votp = false;
            this.confimOtp = false;
            this.pViaOtp = true;
            // this.userinfo.value.otpno=""
            this.userinfo.controls['otpno'].reset()

            //inactive button proceed via otp
            document.getElementById("btn-PVO")?.classList.add('btn-inactive')
            let btnone = document.getElementById('btn-PVO') as HTMLElement;
            btnone.setAttribute('disabled', 'true');
            
            this.showLoginUsingPasswordBoolean=false;
            this.loginUsingPasswordBoolean=true;
        } else {
            //back to proceed
            this.votp = false;
            this.confimOtp = false;
            this.pViaOtp = true;
            // this.userinfo.value.otpno=""
            this.userinfo.controls['otpno'].reset()

            this.votp = false;
            document.getElementById("btn-PVO")?.classList.add('btn-inactive')
            let btnone = document.getElementById('btn-PVO') as HTMLElement;
            btnone.setAttribute('disabled', 'true');

            this.showLoginUsingPasswordBoolean=false;
            this.loginUsingPasswordBoolean=true;
        }
    }



    resendOTP() {
        this.authService.resendOtp('91' + this.phoneNumber).subscribe((res: any) => {
            if (res.message == 'retry send successfully') {
                // this.toastr.success('Messeage resended')
                this.optSend = true
                this.loginMessage = "We've sent another OTP to your registered number."

                this.timeValue = 59
                this.timer = true
                // this.toastr.success("Otp Sent Successfully !")
                this.resendOptTimer()
            } else if (res.message) {
                this.toastr.error(res.message)
            }
        })
    }

    proceedOtp() {
        
        this.showLoginUsingPasswordBoolean=false;

       
        // this.toastr.success("Otp Sent Successfully")
        this.optSend = true;
        this.loginMessage = 'An OTP has been sent to your Mobile Number'
        this.votp = true;
        this.pViaOtp = false;
        this.confimOtp = true;

        let phone = '91' + this.phoneNumber

        this.authService.sendOtp(phone).subscribe((res: any) => {
            // this.toastr.success("Otp Sent Successfully !")
            this.resendOptTimer()
        })
    }

    checkoutFlag: boolean = true

    confimOTP() {
        this.callMainFunction()
        this.authService.verifyOtp('91' + this.phoneNumber, this.otpNumber).subscribe((res: any) => {
            if (res.message == 'OTP verified success') {
                this.toastr.success('OTP verified successfully')
                this.optSend = false;
                //reset login for login
                this.votp = false;
                this.confimOtp = false;
                this.pViaOtp = true;
                this.userinfo.reset()
                setTimeout(() => {
                    const btnone = document.getElementById('btn-PVO') as HTMLElement;
                    btnone.setAttribute('disabled', 'true');
                }, 2000)
                document.getElementById("close-modal")?.click()
                // const enterOTP = String(this.userinfo.value.otpno)
                const enterOTP = String(this.otpNumber)
                this.authService.userRegister(String(this.phoneNO), enterOTP).subscribe((res: any) => {
                    let logicObj = JSON.parse(res)
                    if (logicObj.status == true) {
                        this.cartService.setLoginUserLocalStorage(JSON.stringify(logicObj.data))
                        this.cartService.setUserIdLocalStorage(logicObj.data.id)

                        // Get JWT token after successful login
                        this.authService.getToken('admin', '1q2w3E*').subscribe((tokenRes: any) => {
                            if (tokenRes && tokenRes.access_token) {
                                this.setLocalStorageItem('token', tokenRes.access_token);
                            }
                        });

                        this.service.setLoginUserData()
                    } else {
                        this.toastr.warning("Please try later, server issue occurs!")
                    }
                })
            } else {
                this.toastr.error(res.message ? res.message : "Invalid OTP")
                setTimeout(() => {
                    document.getElementById("invalidOtp")?.click()
                }, 1000);
            }
        })
    }

    confimOTPCheckout() {
        this.callMainFunction()
        this.authService.verifyOtp('91' + this.phoneNumber, this.otpNumber).subscribe((res: any) => {
            if (res.message == 'OTP verified success') {
                this.toastr.success('OTP verified Successfully')
                this.optSend = false;
                //reset login for login
                this.votp = false;
                this.confimOtp = false;
                this.pViaOtp = true;
                this.userinfo.reset()
                setTimeout(() => {
                    const btnone = document.getElementById('btn-PVO') as HTMLElement;
                    btnone.setAttribute('disabled', 'true');
                }, 2000)
                document.getElementById("close-modal")?.click()
                // const enterOTP = String(this.userinfo.value.otpno)
                const enterOTP = String(this.otpNumber)
                this.authService.userRegister(String(this.phoneNO), enterOTP).subscribe((res: any) => {
                    let logicObj = JSON.parse(res)
                    if (logicObj.status == true) {


                        this.cartService.setLoginUserLocalStorage(JSON.stringify(logicObj.data))
                        this.cartService.setUserIdLocalStorage(logicObj.data.id)

                        // Get JWT token after successful login
                        this.authService.getToken('admin', '1q2w3E*').subscribe((tokenRes: any) => {
                            if (tokenRes && tokenRes.access_token) {
                                this.setLocalStorageItem('token', tokenRes.access_token);
                            }
                        });

                        if (this.cartService.getLocalStorage().length != 0) {
                            this.router.navigateByUrl('/checkout')
                        } else {
                            this.toastr.warning("Please add some product into cart!")
                        }
                        this.service.setLoginUserData()
                    } else {
                        this.toastr.warning("Please try later, server issue occurs!")
                    }
                })
            } else if (res.message) {
                this.toastr.warning(res.message ? res.message : "Something went wrong")
            } else {
                this.toastr.error(res.message ? res.message : "Invalid OTP")
                setTimeout(() => {
                    document.getElementById("invalidOtp")?.click()
                }, 1000);
            }
        })

    }


    phoneNumber: any
    otpNumber: any

    validateNo(searchValue: any) {
        const charCode = searchValue.which ? searchValue.which : searchValue.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false
        }
        return true
    }

    validateOTP(otpValue: any) {
        // console.log("otp value validateOTP",otpValue,otpValue.target.value);
        const otpCode = otpValue.which ? otpValue.which : otpValue.keyCode;
        if (otpCode > 31 && (otpCode < 48 || otpCode > 57)) {
            return false
        }
        return true
    }

    disableOTP(otpValue: any) {
        // console.log("get otp value length disableOTP",otpValue.target.value.length,typeof(otpValue));
        this.otpNumber = otpValue.target.value
        if (otpValue.target.value.length == 4) {
            // console.log("inside 6");
            let cotp = document.getElementById('btn-CO') as HTMLElement;
            cotp.removeAttribute('disabled');
            if (otpValue.key == "Enter") {
                if (this.checkoutFlag) {
                    this.confimOTPCheckoutREF.nativeElement.click()
                } else {
                    this.confimOTPREF.nativeElement.click()
                }
            }
        } else {
            // console.log("not 6 no");
            let cotp = document.getElementById('btn-CO') as HTMLElement;
            cotp.setAttribute('disabled', 'true');
        }



    }


    searchPincode(searchValue: any) {
        // console.log("search Pincode call",searchValue.target.value.length);
        if (searchValue.target.value.length == 6) {
            // console.log("length is 6");
            let pinbtn = document.getElementById('pin-btn') as HTMLElement;
            pinbtn.removeAttribute('disabled');
            document.getElementById("pin-btn")?.classList.remove('pin-inactive')
        } else {
            // console.log("length is not 6");
            let pinbtn = document.getElementById('pin-btn') as HTMLElement;
            pinbtn.setAttribute('disabled', 'true');
            document.getElementById("pin-btn")?.classList.add('pin-inactive')
        }


        if (searchValue.target.value.length > this.topsearch) {
            this.topsearch = searchValue.target.value.length;
        }

        if (searchValue.target.value.length < this.topsearch) {
            this.locationArray = [
                { id: 'mum', location: 'Mumbai' },
                { id: 'tn', location: 'Thane' },
                { id: 'pn', location: 'Pune' },
                { id: 'vi', location: 'Vasai' },
                { id: 'vs', location: 'Vashi' },
            ]
        }

        this.locationArray = this.locationArray.filter((item: any) => {

            return item.location.toLowerCase().includes(searchValue.target.value.toLowerCase());
        });
    }


    onEnter(data: any) {
        this.searchPincode(data)
        document.getElementById('pin-btn')?.click()
    }



    removeLocalStorage() {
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

        if (isPlatformBrowser(this.platformId)) {
            // Store pinCode before clearing localStorage
            const pinCode = this.getLocalStorageItem("pinCode");
            localStorage.clear()
            // Restore pinCode after clearing
            if (pinCode) {
                this.setLocalStorageItem("pinCode", pinCode);
            }
        }

        //15-04-2024 change session storage to local storage
        // this.authService.updatePinCode(sessionStorage.getItem("pinCode"))
        this.authService.updatePinCode(this.getLocalStorageItem("pinCode"))

        // sessionStorage.setItem('pinCode',pinCode);

        this.checkoutFlag = true
        window.location.href = "/"
    }

    //14-08-2023
    getRegisterPhoneNo(data: any) {
    }

    registerUserF() {
        this.authService.userRegister(String(this.registerUser.value.phoneNumber), this.registerUser.value.OtpNumber).subscribe((res: any) => {
            if (res == "Registration Successful !") {
                this.toastr.success(res)
            } else {
                this.toastr.warning(res)
            }
        })
    }


    //16-08-2023 (issue checkout page, manually reloaded)
    reloadNavigatePage() {

    }



    //when user remove mouse from search bar is remove appear list 18-08-2023
    removeProductList() {
        // console.log("mouse leave works---->");
        //when user remove cursor that array well be empty
        this.displaySearchList = false;
    }

    loginFunction() {
       
        this.checkoutFlag = false
    }

    cartFunction() {

        this.checkoutFlag = true
    }


    goToCheckout() {
       
        // console.log("butto click",this.getLocalStorageItem("productCart"));

        // let checkProductCount = JSON.parse(this.getLocalStorageItem("productCart") || '')
        if (this.getLocalStorageItem("productCart")) {
            let checkProductCount = this.cartService.getLocalStorage()
            // console.log("get length",checkProductCount.length);

            if (checkProductCount.length > 0) {
                // console.log("go to checkout page",);

                this.router.navigateByUrl("/checkout")
            } else {
                this.toastr.warning("Please add some product into cart!")
            }
        }
    }

    removeOverflow() {
        document.getElementById('closethepop')?.click()
        setTimeout(() => {
            document.body.removeAttribute('style')
        }, 1000);
    }
    //remove fade 28-08-2023
    closeModule() {

    }

    checkItems() {
        this.toastr.warning("Please add some product into cart!")
    }

    searchProductBtn() {
        // console.log("search btn call ------->",this.searchedResults[0]);
        this.getSearchProduct(this.searchedResults[0] || this.searchedResultsMob[0])
    }

    //mobile view start
    forwardCategory() {
        this.service.category.next("3a0c5c19-5a62-a64c-d1de-7f04daebd24d")
        this.setLocalStorageItem("category", "3a0c5c19-5a62-a64c-d1de-7f04daebd24d")
        this.router.navigateByUrl("/category")
    }

    forwardDashboard() {
        this.router.navigateByUrl("/dashboard")
    }

    forwardHome() {
        this.router.navigateByUrl("/")
    }


    popupopener() {
        document.getElementById("popupOpen")?.click()
    }

    logoutUser() {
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
        if (isPlatformBrowser(this.platformId)) {
            localStorage.clear()
        }
        this.authService.updatePinCode(this.getLocalStorageItem("pinCode"))
        this.checkoutFlag = true
        this.router.navigateByUrl("/")
        location.reload()
    }



    callMainFunction(){
        // Reduced timeout for faster cart updates
        setTimeout(()=>{
          // Ensure productCartArray is available and is an array
          const cartItems = this.service.productCartArray();
          if (!Array.isArray(cartItems)) {
            console.warn('Cart items not ready yet, skipping calculation');
            return;
          }

          let calculationObject={
            c_items: cartItems,
            c_redeemPoint:this.getLocalStorageItem("redeemPointChecked") ? this.getLocalStorageItem("redeemPointChecked") : false,
            c_couponApply:this.getLocalStorageItem("appliedCouponCode") ? this.getLocalStorageItem("appliedCouponCode") : null,
            c_userId:this.cartService.getUserIdLocalStorage(),
            c_storeId:this.cartService.getStoreIdLocalStorage()
          }
          this.service.getCalculationAPI(calculationObject)
        },100) // Reduced from 500ms to 100ms for faster response
    }

    // Immediate calculation for coupon application - no timeout delay
    callMainFunctionImmediate(){
        // Ensure productCartArray is available and is an array
        const cartItems = this.service.productCartArray();
        if (!Array.isArray(cartItems)) {
          console.warn('Cart items not ready yet, skipping calculation');
          return;
        }

        let calculationObject={
          c_items: cartItems,
          c_redeemPoint:this.getLocalStorageItem("redeemPointChecked") ? this.getLocalStorageItem("redeemPointChecked") : false,
          c_couponApply:this.getLocalStorageItem("appliedCouponCode") ? this.getLocalStorageItem("appliedCouponCode") : null,
          c_userId:this.cartService.getUserIdLocalStorage(),
          c_storeId:this.cartService.getStoreIdLocalStorage()
        }
        this.service.getCalculationAPI(calculationObject)
    }


    navigateToCategory(){
        if(this.categoryList != null || this.categoryList != undefined ){
            this.service.category.next(this.categoryList[0].id) 
            this.setLocalStorageItem("category", this.categoryList[0].id)
            this.router.navigateByUrl("/category")
        }else{
            this.router.navigateByUrl("/")
        }
    }


    //login using password
    loginUsingOTP(){
        this.showLoginUsingPasswordBoolean=false;
        this.loginUsingPasswordBoolean=true;
    }

    //forgot password start
    forgotPasswordCall(){
        const dataForgotPasswordOTPSend={
            phoneno:this.userinfo.value.phoneno
        }
        this.service.forgotPasswordOTPSend(dataForgotPasswordOTPSend)
        .toPromise()
        .then((resForgotPasswordOTPSend:any)=>{
            if(resForgotPasswordOTPSend.status){

                this.toastr.success(resForgotPasswordOTPSend.msg)
                this.resetPasswordForm.controls['phoneNumber'].setValue(this.userinfo.value.phoneno)
                
                this.showLoginUsingPasswordBoolean=false;
                this.optSend = false;
                this.votp = false;
                this.confimOtp = false;
                this.pViaOtp = true;
                setTimeout(() => {
                const btnone = document.getElementById('btn-PVO') as HTMLElement;
                btnone.setAttribute('disabled', 'true');
                }, 2000)
                document.getElementById("close-modal")?.click()

            }else{
                this.toastr.warning(resForgotPasswordOTPSend.msg ? resForgotPasswordOTPSend.msg :'OTP not send please try later!')
            }

        })
        .catch((error)=>{
            console.log("get error",error);
            this.toastr.warning(error.message ? error.message :'OTP not send, server issue!')
        })
       

    }


    onForgotPasswordSubmit(){
        if(this.resetPasswordForm.valid){
            const dataResetPasswordForm={
                phoneno:this.resetPasswordForm.value.phoneNumber,
                otp:this.resetPasswordForm.value.otp,
                password:this.resetPasswordForm.value.password
            }
            this.service.verifyOTPForgetPasswordCall(dataResetPasswordForm)
            .toPromise()
            .then((resSetNewPasswordCall:any)=>{
                if(resSetNewPasswordCall.status){
                    this.toastr.success(resSetNewPasswordCall.msg)
                    this.addNewPasswordBoolean=false;
                    this.verifyOTPButtonBoolean=true;
                    this.forgetPasswordOTPInputBoolean=true;
                    this.addRequiredValidatorForgotPassword()
                }else{
                    this.toastr.warning(resSetNewPasswordCall.msg)
                }
            })
            .catch((error:any)=>{
                this.toastr.warning(error.error.message ? error.error.message : 'Not reset new password, Please try later!')
            })
        }else{
            this.resetPasswordForm.markAllAsTouched()
        }
    }


    forgotPasswordSaveCall(){
        const dataResetPasswordForm={
            phoneno:this.resetPasswordForm.value.phoneNumber,
            otp:this.resetPasswordForm.value.otp,
            password:this.resetPasswordForm.value.password
        }
        this.service.resetPasswordCallByOTP(dataResetPasswordForm)
        .toPromise()
        .then((resResetPasswordCallByOTP:any)=>{
            if(resResetPasswordCallByOTP.status){
                this.toastr.success(resResetPasswordCallByOTP.msg)
                    this.userinfo.reset()
                    this.resetPasswordForm.reset()
                    this.forgetPasswordOTPInputBoolean=false;
                    this.loginUsingPasswordBoolean=true;
                    document.getElementById('forgot-password-close')?.click()
            }else{
                this.toastr.error(resResetPasswordCallByOTP.msg)
            }
        })
        .catch((error:any)=>{
            this.toastr.error(error.error.message ? error.error.message : 'Not set new password, please try later!')
        })
    }

    closeForgotPasswordCall(){
        this.resetPasswordForm.reset()
        this.userinfo.reset()
        this.forgetPasswordOTPInputBoolean=false;
        this.addNewPasswordBoolean=true;
        this.verifyOTPButtonBoolean=false;
        this.showForgotPasswordText=false;
        this.removeRequiredValidatorForgotPassword()

        this.loginUsingPasswordBoolean=true;
    }

    addRequiredValidatorForgotPassword(): void {
        this.resetPasswordForm.controls['password'].setValidators([Validators.required, Validators.minLength(4)]);
        this.resetPasswordForm.controls['password'].updateValueAndValidity(); 
    }


    removeRequiredValidatorForgotPassword(): void {
        this.resetPasswordForm.controls['password'].setValidators([]);
        this.resetPasswordForm.controls['password'].updateValueAndValidity();  
    }

    toggleForgotPasswordVisibility(){
        this.showForgotPasswordText = !this.showForgotPasswordText;
    }

    proceedViaPasswordCall(){
        if(this.userinfo.value.phoneno != null ||  this.userinfo.value.phoneno != '' && this.userinfo.value.password != null ||  this.userinfo.value.password != ''){
            const data={
                phoneno:this.userinfo.value.phoneno,
                password:this.userinfo.value.password
            }
            this.service.passwordLoginCall(data)
            .toPromise()
            .then((resProceedViaPassword:any)=>{
                console.log("resProceedViaPassword",resProceedViaPassword)
                if(resProceedViaPassword.status){
                    this.toastr.success('Password verified successfully')
                    this.optSend = false;
                    this.votp = false;
                    this.confimOtp = false;
                    this.pViaOtp = true;
                    this.userinfo.reset()
                    setTimeout(() => {
                    const btnone = document.getElementById('btn-PVO') as HTMLElement;
                    btnone.setAttribute('disabled', 'true');
                    }, 2000)
                    document.getElementById("close-modal")?.click()
                    this.cartService.setLoginUserLocalStorage(JSON.stringify(resProceedViaPassword.data))
                    this.cartService.setUserIdLocalStorage(resProceedViaPassword.data.id)

                    // Get JWT token after successful password login
                    this.authService.getToken('admin', '1q2w3E*').subscribe((tokenRes: any) => {
                        if (tokenRes && tokenRes.access_token) {
                            this.setLocalStorageItem('token', tokenRes.access_token);
                        }
                    });

                    this.service.setLoginUserData()
                }else{
                    this.toastr.error(resProceedViaPassword.msg)
                }
            })
            .catch((error)=>{
                console.log("error",error)
                this.toastr.error(error.error.message ? error.error.message : 'Login using password call failed')
            })
        }else{
            this.toastr.error('Please enter valid mobile number or password')
        }
    }

    //forgot password end

  toggleLoginPasswordVisibility(): void {
    this.showPasswordLogin = !this.showPasswordLogin;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
