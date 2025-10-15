import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, effect, Renderer2, ElementRef, Inject, PLATFORM_ID } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { GlobalService } from '../../services/global.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { CouponService } from '../../services/coupon.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
import { ProductCartService } from '../../services/product-cart.service';
import { Subject, takeUntil, forkJoin, switchMap } from 'rxjs';
declare var Razorpay: any;

@Component({
    selector: 'app-dashboard-page',
    templateUrl: './dashboard-page.component.html',
    styleUrls: ['./dashboard-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class DashboardPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  editProfileForm!: FormGroup;
  ratingCommentForm!: FormGroup;
  formFile !: File
  userinfo!: FormGroup;
  orderHistory: any;
  addressTypeArray: any = []
  editUserData: any;
  showUserData: any;
  userData: any;
  image: any;
  orderCount: any;
  userAddressList: any;
  editRequestId: any;
  editRequest: boolean = false;
  orderHistoryImg: boolean = false;
  feedbackItem: any;
  ratings: any = []
  ratingIndex: any;
  comments: any = ""
  hidePen: boolean = false;
  displauDefaultAdd: boolean = false;

  // Delete profile confirmation
  isDeleteConfirmed: boolean = false;

  //order details
  orderDetails: any = []
  orderProductList: any = []
  viewDetails: any = []
  invoiceItems: any = 0;
  invoiceQ: any = 0;
  couponDiscount: any = 0;
  shippingCharge: any = 0;

  //ratingProduct
  ratingProductSKU: any;

  baseUrl=environment.apiUrl
  razorpayKey=environment.razorpaykey;

  //30-04-2024 add city and state
  statelist: any = [];
  citylist: any = [];

  //25-09-2024
  walletVouchersList:any=[]
  razorPayUserInformation:any;
  userWalletBalance:any=0;

  //reset password 
  resetPasswordForm !:FormGroup;
  isOldPasswordVisible:boolean = false;
  isNewPasswordVisible:boolean = false;
 
  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private service: GlobalService,
    private couponService: CouponService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private meta: Meta,
    private readonly titleService: Title,
    private cartService:ProductCartService,
    private renderer: Renderer2,
    private elementRef: ElementRef,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    this.hidePen = true;
    this.addressTypeArray = [
      { id: '0', location: 'Office' },
      { id: '1', location: 'Home' },
      { id: '2', location: 'Other' },
    ]

    //17-08-2023
    this.getDashProfile()

    //dashboard data - optimized with takeUntil
    this.service.getDashboardData().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      this.orderCount = res;
      this.cdr.markForCheck();
      // console.log("get customer dashboard",this.orderCount);
    })

    

  }


  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.setupDashboardInteractions();
    }
  }

  private setupDashboardInteractions() {
    // Setup left dashboard show button
    const leftDashboardShowBtn = this.elementRef.nativeElement.querySelector('.left-dashboard-show');
    if (leftDashboardShowBtn) {
      this.renderer.listen(leftDashboardShowBtn, 'click', () => {
        this.showDashboardSidebar();
      });
    }

    // Setup close buttons and nav links
    const closeButtons = this.elementRef.nativeElement.querySelectorAll('.close-button, .user-nav-pills .nav-item .nav-link');
    closeButtons.forEach((button: Element) => {
      this.renderer.listen(button, 'click', () => {
        this.hideDashboardSidebar();

        // Scroll to top for nav links
        if (button.classList.contains('nav-link')) {
          setTimeout(() => {
            this.scrollToTop();
          }, 10);
        }
      });
    });
  }

  private showDashboardSidebar() {
    const sidebar = this.elementRef.nativeElement.querySelector('.dashboard-left-sidebar');
    if (sidebar) {
      this.renderer.addClass(sidebar, 'show');
    }
  }

  private hideDashboardSidebar() {
    const sidebar = this.elementRef.nativeElement.querySelector('.dashboard-left-sidebar');
    if (sidebar) {
      this.renderer.removeClass(sidebar, 'show');
    }
  }

  private scrollToTop() {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }


  getDashProfile() {
    this.service.getProfileData().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      // console.log(res.data.data,"Edit userdata");

      this.editUserData = res.data.data
      this.editUserData.birthday = this.datePipe.transform(this.editUserData.birthday, 'yyyy-MM-dd')
      // console.log("the editUserData", this.editUserData)
      this.editProfileForm.patchValue(this.editUserData)
      this.cdr.markForCheck();
    })
  }

  redeemPoints: any


  loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      // Check if Razorpay is already loaded
      if (typeof (window as any).Razorpay !== 'undefined') {
        console.log('Razorpay script already loaded');
        resolve(true);
        return;
      }

      // Check if script is already being loaded
      const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => {
          console.log('Razorpay script loaded successfully');
          resolve(true);
        });
        existingScript.addEventListener('error', () => {
          console.error('Failed to load Razorpay script');
          reject(false);
        });
        return;
      }

      // Create and load the script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.defer = true;

      script.onload = () => {
        console.log('Razorpay script loaded successfully');
        resolve(true);
      };

      script.onerror = () => {
        console.error('Failed to load Razorpay script');
        reject(false);
      };

      document.body.appendChild(script);
    });
  }

  // Utility method to check if Razorpay is available
  isRazorpayAvailable(): boolean {
    return typeof (window as any).Razorpay !== 'undefined';
  }
  ngOnInit(): void {
   
    this.updateMetaTags()

    this.service.setSearchProduct("")

    this.ratingCommentForm = this.formBuilder.group({
      ratings: new FormControl('', Validators.required),
      comments: new FormControl('', Validators.required),
      adminApprove: new FormControl(''),
      productSKU: new FormControl(''),
      userId: new FormControl(''),

    });

    // changes for redeem point - sagar(13-02-2025)


    // this.couponService.getTokens().subscribe((res: any) => {
    //   // console.log("get reem point",res);
    //   if(res){
    //     this.redeemPoints = res[0]?.redeemPoint
    //   }else{
    //     this.redeemPoints=0;
    //   }
      
    // })

    let getLocalUserId = this.cartService.getUserIdLocalStorage()

    this.couponService.getUserRedeemPoint(getLocalUserId).pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      if(res){
        this.redeemPoints = res.userFinalRedeemPoint
      }else{
        this.redeemPoints=0;
      }
      this.cdr.markForCheck();
    })

    // End changes for redeem point - sagar(13-02-2025)


    this.imageForm = this.formBuilder.group({
      image: this.formBuilder.control('')
    })

    this.getImage()


    this.service.getProfileData().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      this.editUserData = res.data.data
      this.cdr.markForCheck();
      // console.log("the editUserData", this.editUserData)
    })

    this.getAddressList()



    this.editProfileForm = this.formBuilder.group({
      fullName: new FormControl('', Validators.required),
      email: new FormControl('', [Validators.required, Validators.email]),
      birthday: new FormControl('', Validators.required),
      gender: new FormControl('', Validators.required),
    });

    //address form
    this.userinfo = this.formBuilder.group({
      customerName: new FormControl('', Validators.required),
      phoneNo: new FormControl('', [Validators.required, Validators.minLength(10)]),
      addressType: new FormControl('', Validators.required),
      addressLine1: new FormControl('', Validators.required),
      addressLine2: new FormControl('', Validators.required),
      landMark: new FormControl('', Validators.required),
      area: new FormControl('', Validators.required),
      city: new FormControl('', Validators.required),
      // state: new FormControl('Maharashtra',disable [Validators.required]),
      state: [{ value: 'Maharashtra', disabled: true }, Validators.required],
      country:  [{ value: 'India', disabled: true }, Validators.required],
      pinCode: new FormControl('', [Validators.required, Validators.minLength(6)]),
      // email: new FormControl('', [Validators.required, Validators.email]),
      isDefault: true,
      userId: this.cartService.getUserIdLocalStorage()
    });

    this.orderHistoryCall()


    this.getWalletVouchers()

    // Load Razorpay script with proper error handling
    this.loadRazorpayScript()
      .then(() => {
        console.log('Razorpay script loaded and ready for wallet recharge');
      })
      .catch(() => {
        console.error('Failed to load Razorpay script. Wallet recharge functionality may not work.');
        this.toastr.warning('Payment system is loading. Please try again in a moment.');
      });

    this.getUserWalletBalance()

    this.createResetPasswordForm()
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getUserWalletBalance(){
    this.service.getUserWalletBalance(this.cartService.getUserIdLocalStorage())
    .toPromise()
    .then((resUserWB:any)=>{
      if(resUserWB.status){
        this.userWalletBalance=resUserWB.walletBalance
      }else{
        // this.toastr.warning('User wallet balance not found')
      }
    })
    .catch((errorUserWB:any)=>{
      console.log(errorUserWB)
    })
  }

  orderHistoryCall() {
    this.service.orderHistory().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {

      if (res.data.length == undefined || res.data.length == 0) {
        this.orderHistoryImg = true;
      } else {
        this.orderHistoryImg = false;
      }

      this.orderHistory = res.data.map((elem: any) => {
        return elem.map((item: any) => {
          return {
            ...item,
            image: `${this.baseUrl}${item.prodImg}`,
            ptotal: item.quantity * item.price
          }
        })
      })

      this.orderHistory = this.orderHistory.reverse()
      this.cdr.markForCheck();
    })
  }




  getImage() {
    this.service.getProfileImage().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      // console.log("The images of get call", res)
      this.image = `${this.baseUrl}${res.data}`
      this.cdr.markForCheck();
    })
  }

  trackOrder(orderId: any) {
    localStorage.setItem("orderId", orderId)
    console.log("order id", orderId)
    this.router.navigateByUrl('/tracking')
  }


  getAddressList() {
    this.service.getAddressById().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {

      this.userAddressList = res.useraddlst.sort((a: any, b: any) => b.isDefault - a.isDefault);
      if (this.userAddressList.length > 0) {
        this.displauDefaultAdd = true;
      } else {
        this.displauDefaultAdd = false;
      }
      this.cdr.markForCheck();

    })
  }


  getUserInfo() {
    // console.log("get userinfo",this.userinfo);
    console.log(this.userinfo.value, "User info Form");

    if (this.userinfo.valid) {
      const data = {
        addressLine1: this.userinfo.value.addressLine1,
        addressLine2: this.userinfo.value.addressLine2,
        addressType: this.userinfo.value.addressType,
        area: this.userinfo.value.area,
        city: this.userinfo.value.city,
        country: this.userinfo.value.country ? this.userinfo.value.country : 'India',
        customerName: this.userinfo.value.customerName,
        isDefault: this.userinfo.value.isDefault,
        landMark: this.userinfo.value.landMark,
        phoneNo: String(this.userinfo.value.phoneNo),
        pinCode: parseFloat(this.userinfo.value.pinCode),
        state: this.userinfo.value.state ? this.userinfo.value.state : 'Maharashtra',
        userId: this.userinfo.value.userId,
      }

      // console.log("get data",data);


      //if editRequest is true then edit address request if not then post request call - 18-08-2023
      if (this.editRequest) {
        console.log(data, "Submitted data");

        this.service.putAddress(this.editRequestId, data).subscribe((res: any) => {
          // console.log("get updated address");
          if (res) {
            this.toastr.success("Address updated successfully")
            this.editRequest = false;
            this.getAddressList()
          } else {
            this.toastr.error("Address not updated, please try later")
            this.editRequest = false;
            this.getAddressList()
          }
        })
      } else {
        // console.log("get post address",this.userinfo.value);
        this.editRequest = false;
        const data = {
          addressLine1: this.userinfo.value.addressLine1,
          addressLine2: this.userinfo.value.addressLine2,
          addressType: this.userinfo.value.addressType,
          area: this.userinfo.value.area,
          city: this.userinfo.value.city,
          country: this.userinfo.value.country ? this.userinfo.value.country : 'India',
          customerName: this.userinfo.value.customerName,
          isDefault: false,
          landMark: this.userinfo.value.landMark,
          phoneNo: String(this.userinfo.value.phoneNo),
          pinCode: this.userinfo.value.pinCode,
          state: this.userinfo.value.state ? this.userinfo.value.state : 'Maharashtra',
          userId: this.userinfo.value.userId || this.cartService.getUserIdLocalStorage(),
        }
                
                this.service.addAddress(data).subscribe((res: any) => {
          // console.log("get address added res",res);
          if (res) {
            this.toastr.success("Address added successfully")
            this.userinfo.reset({
              addressType: '',
              state : "Maharashtra",
              country : "India"
            })
            this.getAddressList()
          } else {
            this.toastr.error("Address not added, please try later")
          }
        })
      }

    } else {
      this.toastr.warning("Address form data not valid")
      return this.userinfo.markAllAsTouched();
    }
  }



  submit() {
   
  }

  imageForm !: FormGroup
  selectedFile: File | undefined

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0]
    // console.log("get selected file name",this.selectedFile);


    if (this.selectedFile) {
      const formData = new FormData();
      formData.append('FormFile', this.selectedFile)
      formData.append('WebAppCustomerId', this.cartService.getUserIdLocalStorage() || 'some')
      formData.append('ImageName', this.selectedFile.name)

      this.service.setProfileImage(formData).subscribe((res: any) => {
        // console.log("The response of the image", res)
        if (res) {
          this.toastr.success("Profile updated successfully")
          this.getImage()
          this.hidePen = true;
        } else {
          this.toastr.error("Profile not updated, please try later")
        }
      })

    }
    
  }

  onSubmitEdit() {
    // console.log("get edit form data", this.editProfileForm);
    if (this.editProfileForm.valid) {
      // console.log("get valid form");
      const data = {
        "userId": this.cartService.getUserIdLocalStorage(),
        ...this.editProfileForm.value
      }
      this.service.profileData(data).subscribe((res: any) => {
        // console.log("get post edit form res",res);
        if (res.status) {
          this.toastr.success("Profile updated successfully")
          this.getDashProfile()
          this.editProfileForm.reset({
            addressType: '',
            state : "Maharashtra",
            country : "India"
          })
        } else {
          this.toastr.error("Profile not updated, please try later")
        }
      })
    } else {
      // console.log("get invalid form");
      // return this.editProfileForm.markAllAsTouched();
      this.toastr.warning("Profile form data not valid")
      this.editProfileForm.reset({
        addressType: '',
        state : "Maharashtra",
        country : "India"
      })

    }

  }

  clearForm() {
    this.userinfo.reset({
      addressType: '',
      state : "Maharashtra",
      country : "India"
    })
  }


  removeAddress(addid: any) {
    // console.log("get address id",addid);
    this.service.removeAddressById(addid).subscribe((res: any) => {
      // console.log("remove date",res);
      this.getAddressList()
      this.toastr.success("Address remove successfully")



    })
  }

  // Delete user profile functionality
  deleteUserProfile() {
    const userId = this.cartService.getUserIdLocalStorage();
    if (!userId) {
      this.toastr.error("User not found. Please login again.");
      return;
    }

    this.service.deleteUserProfile(userId).subscribe({
      next: (res: any) => {
        if (res.status || res.success) {
          this.toastr.success("Profile deleted successfully");
          // Clear all user data from localStorage
          this.clearUserData();
          // Redirect to home page
          this.router.navigate(['/']);
        } else {
          this.toastr.error(res.message || "Failed to delete profile. Please try again.");
        }
      },
      error: (error: any) => {
        console.error('Delete profile error:', error);
        this.toastr.error("Failed to delete profile. Please try again later.");
      }
    });
  }

  // Clear all user data from localStorage
  private clearUserData() {
    if (isPlatformBrowser(this.platformId)) {
      // Clear all user-related data
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('userInfo');
      localStorage.removeItem('appliedCouponCode');
      localStorage.removeItem('redeemPointChecked');
      localStorage.removeItem('productCart');
      localStorage.removeItem('pinCode');

      // Clear any other user-specific data
      localStorage.clear();
    }
  }

  // Handle delete confirmation input
  onDeleteConfirmInput(event: any) {
    const inputValue = event.target.value.trim();
    this.isDeleteConfirmed = inputValue === 'DELETE';
  }


  editAddress(edit: any) {
    //30-04-2024 added dyanamic state list
    this.getStateAndCities();
    setTimeout(()=>{
      this.editRequestId = edit.id
      this.userinfo.patchValue({...edit})
      this.editRequest = true;
    },1000)


  }

  onesApiCallingFlag: boolean = true

  
  setrating(value: any, index: any) {
    this.ratings[index] = value;
    this.ratingIndex = this.ratings[index]
  }
  getFeedback(elem: any, comment: any) {
    const data = {
      ratings: this.ratingIndex,
      comments: comment.value,
      adminApprove: true,
      productSKU: elem,
      userId: this.cartService.getUserIdLocalStorage()
    }

    this.service.addRating(data).subscribe((res: any) => {
      if (res) {
        this.toastr.success("you rated product successfully !!")
        this.service.orderHistory().subscribe((res: any) => {
          if (res.data.length == undefined || res.data.length == 0) {
            this.orderHistoryImg = true;
          } else {
            this.orderHistoryImg = false;
          }

          this.orderHistory = res.data.map((elem: any) => {
            return elem.map((item: any) => {
              return {
                ...item,
                image: `${this.baseUrl}${item.prodImg}`
              }
            })
          })
        })
      } else {
        this.toastr.error("something went wrong")
      }
    })
  }


 


  
  targetdivc(index: any) {
    document.getElementById(index)?.click()
  }

  changeAlpha() {
    this.userinfo.get('phoneNo')?.setValue(this.userinfo.value.phoneNo.replace(/[^0-9]/g, ''))
  }


  repalcePin() {
    this.userinfo.get('pinCode')?.setValue(this.userinfo.value.pinCode.replace(/[^0-9]/g, ''))

  }

  setDefault(index: any, obj: any) {

    // console.log("get selected address",index,obj);
    this.userAddressList.forEach((elm: any) => {
      // console.log("get elm",elm);

      if (elm.isDefault) {

        const data = {
          addressLine1: elm.addressLine1,
          addressLine2: elm.addressLine2,
          addressType: elm.addressType,
          area: elm.area,
          city: elm.city,
          country: elm.country,
          customerName: elm.customerName,
          isDefault: false,
          landMark: elm.landMark,
          phoneNo: String(elm.phoneNo),
          pinCode: parseFloat(elm.pinCode),
          state: elm.state,
          userId: elm.userId,
        }
        // console.log("get data for remove select");

        this.service.putAddress(elm.id, data).subscribe((res: any) => {
          // console.log("get updated address");
          if (res) {
            this.getAddressList()
            // this.toastr.error("remove select work")
          } else {
            // this.toastr.error("remove select not work")
            this.getAddressList()
          }
        })

      }

    })


    //update to checked
    // console.log("OBJ",obj);

    const data = {
      addressLine1: obj.addressLine1,
      addressLine2: obj.addressLine2,
      addressType: obj.addressType,
      area: obj.area,
      city: obj.city,
      country: obj.country,
      customerName: obj.customerName,
      isDefault: true,
      landMark: obj.landMark,
      phoneNo: String(obj.phoneNo),
      pinCode: parseFloat(obj.pinCode),
      state: obj.state,
      userId: obj.userId,
    }
    // console.log("set new default address",data);
    this.service.putAddress(obj.id, data).subscribe((res: any) => {
      // console.log("get updated address");
      if (res) {
        this.toastr.success("Default address has been selected!")
        this.getAddressList()
        // this.toastr.error("remove select work")
      } else {
        // this.toastr.error("remove select not work")
        this.getAddressList()
      }
    })



  }


  //Details Model
  setDetailsModel(item: any) {

    this.orderProductList = item

    //23-02-2024 show shipping charge console.log("get ptotal ---------->",this.orderProductList);
    this.shippingCharge=this.orderProductList[0].shippingCharge
    // console.log("get shiiping charge",this.shippingCharge);
    
    this.orderDetails = item[0]
    
    
    this.invoiceItems = this.orderProductList.length
    this.invoiceQ = this.orderProductList.map((item: any) => item.quantity).reduce((prev: any, next: any) => prev + next);
    this.couponDiscount = this.orderProductList.map((item: any) => item.ptotal).reduce((prev: any, next: any) => prev + next) - (this.orderDetails.totalAmount - Number(this.shippingCharge))
    // console.log("get order Details+++++++++++",this.orderProductList);
    // console.log("order details------",this.orderDetails,"vishal",this.invoiceItems,"cc",this.invoiceQ,"invoice total",this.couponDiscount);

  }

  invoiceDownload() {
    document.getElementById("orderDetailsClose")?.click()
    const data = {
      productList: this.orderProductList,
      OrderDetails: this.orderDetails,
      invoiceItems: this.invoiceItems,
      invoiceQun: this.invoiceQ,
      // couponDiscount: this.couponDiscount
      couponDiscount: this.orderProductList[0].discount
    }
    // console.log("data----------------->",data);

    this.router.navigateByUrl("/invoice", { state: data })
  }

  buyAgain(elem: any) {
    // console.log("get element",elem);
    localStorage.setItem("productId", elem.productId)
    this.router.navigateByUrl("/product")
  }

  getRatingProduct(elem: any) {
    this.ratingProductSKU = elem.productSKU
    // console.log("get SK",this.ratingProductSKU);

    this.service.checkRating(this.cartService.getUserIdLocalStorage(), this.ratingProductSKU).subscribe((res: any) => {
      // console.log("get res vishaaaal",res,typeof(res),res.status);

      if (res.status) {
        this.toastr.warning("Your rated this product!")
      } else {
        // this.toastr.warning("Rated Now!")
        document.getElementById("ratingCommentID")?.click()
      }

    })
  }

  //rating form
  onRatingCommentForm() {

    const data = {
      ratings: this.ratingCommentForm.value.ratings,
      comments: this.ratingCommentForm.value.comments,
      adminApprove: true,
      productSKU: this.ratingProductSKU,
      userId: this.cartService.getUserIdLocalStorage()
    }

    // console.log("get data )000000",this.ratingProductSKU,data);

    this.service.addRating(data).subscribe((res: any) => {
      // console.log("get res=====",res);
      if (res) {
        this.toastr.success("Feedback added")
        this.orderHistoryCall()
        this.ratingCommentForm.reset()
      } else {
        this.toastr.error("Feedback not added, please try later")
      }

    })


  }


  updateMetaTags() {
    this.titleService.setTitle("Dashboard")
    this.meta.updateTag(
      { name: 'description', content: 'manage user order, check order history, edit user information' },
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'dashboard, order summary, order history, user dashboard, user information, manage user information, manage personal information' },
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Dashboard' },
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'dashboard' },
    );
  }


  //30-04-2024 added dyanamic state list
  getStateAndCities(){
    this.service.getAllIndiaState().subscribe((resAllIndiaState:any)=>{
      if(resAllIndiaState.items.length > 0){
        this.statelist=resAllIndiaState.items
        if (this.statelist.length > 0) {
          this.getCities('Maharashtra');
        } 
      }else{
        this.toastr.error("State not found")
      }
    })

  }

  getCities(stateName:any){
      let getStateId=this.statelist.filter((ele:any)=>ele.name == stateName)
      this.service.getCitiesByStateId(getStateId[0].id).subscribe((resCitiesByStateId:any)=>{
        if(resCitiesByStateId.items.length > 0){
          this.citylist=resCitiesByStateId.items
        }else{
          this.toastr.error("Cities not found")
        }
      })
  }



  

  //25-09-2024 wallet
  getWalletVouchers(){
    this.service.getAllWalletVouchers()
    .toPromise()
    .then((resWalletVouchers:any)=>{
      if(resWalletVouchers.length > 0 ){
        this.walletVouchersList=resWalletVouchers
      }
    })
    .catch((error:any)=>{
      // console.log("get error",error);
    })
  }

  async buyNowClick(value:any){
    this.razorPayUserInformation= JSON.parse(this.cartService.getLoginUserLocalStorage())
    console.log("razorPayUserInformation",this.razorPayUserInformation)
    if(this.razorPayUserInformation.email != null && this.razorPayUserInformation.phoneNumber != null){
      if(value.voucherCode){
        const body={
          voucherCode:value.voucherCode,
          userId:this.cartService.getUserIdLocalStorage()
        }
        this.service.postInitiateRecharge(body)
        .toPromise()
        .then(async (resVocherOrderId:any)=>{
          await this.razorPayValidationFunction(resVocherOrderId)
        })
        .catch((error:any)=>{
          this.toastr.error(error.message)
          return { msg: error.message, status: false };
        })
      }

    }else{
      this.toastr.error("User information not found, please login again")
      return 
    }

   
    
  }


  async razorPayValidationFunction(objInsert: any): Promise<{ msg: string, status: boolean }> {
    // Ensure Razorpay script is loaded before proceeding
    try {
      await this.loadRazorpayScript();
    } catch (error) {
      console.error('Razorpay script failed to load:', error);
      this.toastr.error('Payment system is not available. Please try again later.');
      return { msg: "Payment system unavailable. Please try again later.", status: false };
    }

    // Verify Razorpay object is available
    if (typeof (window as any).Razorpay === 'undefined') {
      console.error('Razorpay object not found');
      this.toastr.error('Payment system is not ready. Please refresh the page and try again.');
      return { msg: "Payment system not ready. Please refresh and try again.", status: false };
    }

    let dataOrder = {
      amount: objInsert.rechargeAmount * 100,
      currency: "INR",
      receipt: "Fishtokri",
      notes: {"orderNumber":objInsert.id},
    };
    console.log("Creating Razorpay order for wallet recharge with data:", dataOrder);

    try {
      const resrazorpayOrder = await this.service.razorpayOrder(dataOrder).toPromise();
      console.log("Razorpay wallet recharge order created:", resrazorpayOrder);

      if (resrazorpayOrder.id) {
        const RozarpayOptions = {
          description: 'Thank You For Ordering for FishTokri.',
          currency: 'INR',
          name: 'Fish Tokri',
          key: this.razorpayKey,
          image: './assets/images/logo/favicon.png',
          order_id: resrazorpayOrder.id,
          handler: (respon: any) => {
            console.log("respon",respon,"resrazorpayOrder.id",resrazorpayOrder.id,"objInsert",objInsert)
            this.handleRazorpayResponse(respon, resrazorpayOrder.id, objInsert)
              .then((result) => {
                // Handle success
               
                let getOrderRes:any=result.msg
               
                
                if(getOrderRes.data.razorpayPaymentId != null || getOrderRes.data.razorpayOrderId != null){
                  this.toastr.success(getOrderRes.message)
                  this.getUserWalletBalance()
                }else{
                 
                  this.toastr.warning( getOrderRes)
                }
                return {msg:result.msg, status:true}
              })
              .catch((error) => {
                // Handle error
             
                return {msg:error.msg, status:false}
              });
          },
          prefill: {
            name: this.razorPayUserInformation.phoneNumber,
            email:this.razorPayUserInformation.email,
            phone: this.razorPayUserInformation.phoneNumber,
          },
          theme: {
            color: '#6466e3',
          },
          modal: {
            ondismiss: () => {
              alert("If you have any query regarding wallet, please contact us at- 9220200100")
            },
          },
        };
  
        const successCallback = (paymentid: any) => {
          console.log("Wallet recharge payment successfully happened", paymentid);
        };

        const failureCallback = (e: any) => {
          console.error("Wallet recharge payment failed", e);
          this.toastr.error('Wallet recharge payment failed. Please try again.');
        };

        try {
          console.log("Opening Razorpay wallet recharge modal with options:", RozarpayOptions);
          const razorpayInstance = new (window as any).Razorpay(RozarpayOptions);
          razorpayInstance.open();
          console.log("Razorpay wallet recharge modal opened successfully");
        } catch (razorpayError) {
          console.error("Error opening Razorpay wallet recharge modal:", razorpayError);
          this.toastr.error('Unable to open payment page for wallet recharge. Please try again.');
          return { msg: "Unable to open payment page. Please try again.", status: false };
        }
  
        // Return a promise that resolves when Razorpay completes the payment flow
        return new Promise((resolve, reject) => {
          RozarpayOptions.handler = async (respon: any) => {
            try {
              const result = await this.handleRazorpayResponse(respon, resrazorpayOrder.id, objInsert);
              resolve(result);
            } catch (error) {
              reject(error);
            }
          };
        });
      } else {
        return { msg: "Order Id not created, Please try again or Make order on POD!", status: false };
      }
    } catch (error) {
      return { msg: "Error during Razorpay process, Please try again later!", status: false };
    }
  }



  async handleRazorpayResponse(respon: any, orderId: string, objInsert: any): Promise<{ msg: string, status: boolean }> {
   
  
    if (objInsert.id != null && respon.razorpay_order_id != null && respon.razorpay_payment_id) {
      const updateWalletData = {
        razorpayOrderId: respon.razorpay_order_id,
        razorpayPaymentId: respon.razorpay_payment_id
      };
  
      try {
        const resWalletUpdate: any = await this.service.WalletUpdate(objInsert.id, updateWalletData).toPromise();
        if (resWalletUpdate.status) {
          if (respon.razorpay_payment_id) {
            let dataSignature = {
              razorpayOrderId: orderId,
              razorpayPaymentId: respon.razorpay_payment_id,
              razorpaySignature: respon.razorpay_signature,
            };
            objInsert.razorpayOrderId = orderId;
            objInsert.razorpayPaymentId = respon.razorpay_payment_id;
           
  
            try {
              const resrazorpayVerifySignature: any = await this.service.walletVerifySignature(dataSignature).toPromise();
              if (resrazorpayVerifySignature.data.isValid) {
               
                if (!objInsert.razorpayPaymentId) {
                  return { msg: "Payment Unsuccessful, Payment Id not found, Please try later!", status: false };
                } else if (!objInsert.razorpayOrderId) {
                  return { msg: "Payment Unsuccessful, Order Id not found, Please try later!", status: false };
                } else {
                  return { msg: resrazorpayVerifySignature, status: true };
                }
              } else {
                return { msg: "Signature not verified, Please try again", status: false };
              }
            } catch (error) {
              return { msg: "Error verifying signature, Please try again later!", status: false };
            }
          } else {
            return { msg: "Payment Id not created, Please try again", status: false };
          }
        } else {
          this.toastr.error('Wallet update request failed');
          return { msg: "Wallet update request failed", status: false };
        }
      } catch (errorWallet) {
        this.toastr.error('Wallet update request response failed');
        return { msg: "Error during wallet update", status: false };
      }
    } else {
      return { msg: "Order Id, Razorpay Payment Id, Razorpay Order Id not found, Please try again or Make order on POD!", status: false };
    }
  }




  createResetPasswordForm(){
    this.resetPasswordForm=this.formBuilder.group({
      currentPassword:['',[Validators.required,Validators.minLength(6)]],
      newPassword:['',[Validators.required,Validators.minLength(6)]],
      id:[this.cartService.getUserIdLocalStorage(),[Validators.required]]
    })
  }

  toggleOldPasswordVisibility(): void {
    this.isOldPasswordVisible = !this.isOldPasswordVisible;
  }

  toggleNewPasswordVisibility(): void {
    this.isNewPasswordVisible = !this.isNewPasswordVisible;
  }


  resetPasswordFormSubmit(){
    if(this.resetPasswordForm.valid){
      this.service.resetPasswordCall(this.resetPasswordForm.value)
      .toPromise()
      .then((resPasswordForm:any)=>{
        this.toastr.success('Password reset successfully')
        this.resetResetPasswordForm()
      })
      .catch((error:any)=>{
        this.toastr.error(error.error.message)
      })
    }else{
      this.resetPasswordForm.markAllAsTouched()
    }
  }

  resetResetPasswordForm(){
    this.resetPasswordForm.reset()
    this.resetPasswordForm.controls['id'].setValue(this.cartService.getUserIdLocalStorage())
  }


 


}
