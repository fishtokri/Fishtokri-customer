import { Component, ElementRef, OnInit, ViewChild, effect } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductCartService } from '../../services/product-cart.service';
import { GlobalService } from '../../services/global.service';
import { ToastrService } from 'ngx-toastr';
import { CouponService } from '../../services/coupon.service';
import { AddressService } from '../../services/address.service';
import { DatePipe } from '@angular/common'
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment.development';
declare var Razorpay: any;

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss']
})
export class CheckoutComponent implements OnInit {

  addressForm!: FormGroup;
  thegrossValue: any;
  getAddressValue: any = { customerName: 'NA', phoneNo: 'NA', addressLine1: 'NA', id:null };
  todayDM: any;
  todayDMY: any;
  tommorowDM: any;
  dayAfterTomorrowDM: any;
  tommorowDMY: any;
  dayAfterTomorrowDMY: any;
  selectedDay: any;
  selectedSlot: any;
  items: any = 0
  cartItems: any[] = []
  totalPrice: number = 0
  remainingValue: number = 0
  discountedPrice: number = 0
  displaySlot: any = "Select Delivery Slot"
  displaySlotMsg: any = "Choose your slot to continue"
  paymentModeType: any;
  couponDiscount: number = 0
  storeShippingCharge: any = 0

  addressTypeArray: any = [
    { id: '0', location: 'Office' },
    { id: '1', location: 'Home' },
    { id: '2', location: 'Other' },
  ]

  timeSlot: any = [
    { id: 1, time: '06 AM to 09 AM' },
    { id: 1, time: '07 AM to 10 AM' },
    { id: 1, time: '11 AM to 02 PM' },
    { id: 1, time: '03 PM to 06 PM' },
    { id: 1, time: '04 PM to 07 PM' },
  ]

  timeSlotEightAM = ["9:00 AM", "10:00 AM", "11:00 AM",]
  timeSlotTwelvePM = ["12:00 PM", "1:00 PM", "2:00 PM"]
  timeSlotFivePM = ["3:00 PM", "4:00 PM", "5:00 PM"]
  timeSlotNA = ["12:00 AM", "1:00 AM", "2:00 AM", "3:00 AM", "4:00 AM", "5:00 AM", "6:00 AM", "7:00 AM", "8:00 AM",]
  timeSlotAMPM: any = []

  //current day time slot
  todayTimeSlot: any = []
  todayTimeSlotTF: boolean = false;

  deliveryAddressList: any = []

  deliveryAddressStep: boolean = true;
  deliverySlotStep: boolean = false;
  paymentOptionStep: boolean = false;
  addressFormToogle: boolean = false;

  addressBox: boolean = false;

  cartTotal = {
    subtotal: 0,
    couponDiscount: 0,
    redeemPoints: 0,
    deliveryCharges: 0,
    total: 0,
    address: 'NA',
    slot: 'NA',
    date: 'NA',
    payMode: 'NA',
  }

  currentHr: any = ""

  // newTime:any=[]

  indexCart: any = "NA"
  currentDateTime: Date = new Date();
  convstartTime: Date = new Date();
  systemTimeFormat: string;

  baseUrl=environment.apiUrl;
  //11-04-2024 create flag for default set time slot data only once 
  defaultSelectionTimeSlot:boolean=true;

  //30-04-2024 add city and state
  statelist: any = [];
  citylist: any = [];

  //04-07-2024 call once address warning 
  warningDisplayed:boolean = false;
  cTotalAmount:number=0;

  constructor(
    private formBuilder: FormBuilder,
    private addressService: AddressService,
    private couponService: CouponService,
    private toastr: ToastrService,
    private router: Router,
    private cartService: ProductCartService,
    private service: GlobalService,
    public datepipe: DatePipe,
    private meta: Meta, private readonly titleService: Title
  ) {
     //23-02-2024 get shipping charge using storeid
    // this.getShippingChargeOfStore()
    

    if (this.deliveryAddressList.length == 0) {
      this.addressBox = true;
    } else {
      this.addressBox = false;
    }

    // Get the user's locale, or specify a specific locale if needed
    const userLocale = navigator.language || 'en-IN';

    // Create a DateTimeFormat object for the user's locale
    const dateTimeFormat = new Intl.DateTimeFormat(userLocale, {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true, // Set to 'true' for 12-hour format, or 'false' for 24-hour format
    });

    // Get the formatted time string, which will include AM/PM if using 12-hour format
    const formattedTime = dateTimeFormat.format(new Date());

    // Determine the system time format based on the presence of AM/PM
    this.systemTimeFormat = formattedTime.includes('AM') || formattedTime.includes('PM')
      ? '12-hour'
      : '24-hour';

    
    
    effect(() => {
      if (this.service.calculatedValues()) {
          // console.log("inside show wm");
            this.totalPrice=this.service.calculatedValues().subtotal
            this.couponDiscount=this.service.calculatedValues().couponDiscount
            this.remainingValue=this.service.calculatedValues().total
            this.storeShippingCharge=this.service.calculatedValues().deliveryCharges
            this.redeemPoints=this.service.calculatedValues().reedemPoints
            this.cTotalAmount=this.service.calculatedValues().total
        }
    })

  }

  defaultState: string = "Maharashtra";

  selectedDate: any;
  todaydate: any
  tomorrodate: any;
  dayAfterTomorrowDate: any;
  //11-04-2024 get store id from local storage for quick place order
  storeId: any=localStorage.getItem("storId");
  products: any[] = []
  logic: any;
  redeemPoints: number = 0;

  showRedeemPoint: boolean = true
  istimeDisable: boolean = false

  @ViewChild('coupen', { static: true }) coupenInput!: ElementRef<any>;

  checkAddressValid: boolean = false

  loadRazorpayScript() {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }

  ngOnInit() {    
    this.loadRazorpayScript()
    this.getShippingChargeOfStore()
    this.updateMetaTags()

    this.onReload()
    //get current time 25-08-2023
    this.getCurrentTime()

    //24-08-23
    //placeorder button disable (when user click on procedd to pay that tiem place order button activate)
    const placebutton: any = document.getElementById('c-place-order');
    placebutton.setAttribute('disabled', '');

    this.couponService.getLogic().subscribe((res: any) => {
      this.logic = res.items[0]
      // console.log("get the logic", this.logic);
    })

    this.couponService.getTokens().subscribe((res: any) => {
      if (res == null) {
        this.showRedeemPoint = false
      }
    })

    if (localStorage.getItem("appliedCouponCode")) {
      let data = {
        value: localStorage.getItem("appliedCouponCode")
      }
      this.coupenInput.nativeElement.value = localStorage.getItem("appliedCouponCode")
      this.applyCoupon(data, false)
    }


    document.getElementById("addressId")?.classList.add('stepper-bg')
    this.paymentModeType = 'COD'

    //21-08-2023 api update 

    this.service.getAddressById().subscribe((res: any) => {

      this.deliveryAddressList = res.useraddlst.reverse()

      if (this.deliveryAddressList.length == 0) {
        if (this.getAddressValue.customerName == "NA") {
          setTimeout(() => {
            document.getElementById("changeButton")?.click()
            this.showAddForm()
          }, 1000);
        }

        const button: any = document.getElementById('flexRadioDefault1');
        button.setAttribute('disabled', '');
        this.addressBox = true
        this.toastr.warning("Address not found, please add address. Click on Add Address button!")
      } else {
        this.addressBox = false
        let idDefaultAvailable = true
        res.useraddlst.forEach((elm: any) => {

        


          if (elm.isDefault) {
            let storeId = localStorage.getItem("storId")
            this.addressService.getRelatedPinCodes(storeId).subscribe((res: any) => {
              let nogo = true;
              res['getMultiplePinCodes'].map((elem: any) => {
                if (elem.pinCodeId == elm.pinCode) {
                  this.checkAddressValid = true
                  idDefaultAvailable = false
                  this.getAddressValue = {
                    addressLine1: elm.addressLine1,
                    addressLine2: elm.addressLine2,
                    area: elm.area,
                    pinCode: elm.pinCode,
                    landMark: elm.landMark,
                    city: elm.city,
                    state: elm.state,
                    country: elm.country,
                    addressType: elm.addressType,
                    customerName: elm.customerName,
                    phoneNo: elm.phoneNo,
                    id: elm.id
                  }
                }
                else if (nogo) {
                   //04-07-2024 remove warinng messsage when user select address that where we not deliver
                  // console.log("inside else if");
                  if (!this.warningDisplayed) {
                    // Show the warning message only if it hasn't been displayed yet
                    // this.toastr.warning("Default selected address, we are not able to deliver order, please select another address!");
                    this.warningDisplayed = true; // Set the flag to true after displaying the warning
                  }
                
                  this.getAddressValue = {
                    addressLine1: elm.addressLine1,
                    addressLine2: elm.addressLine2,
                    area: elm.area,
                    pinCode: elm.pinCode,
                    landMark: elm.landMark,
                    city: elm.city,
                    state: elm.state,
                    country: elm.country,
                    addressType: elm.addressType,
                    customerName: elm.customerName,
                    phoneNo: elm.phoneNo,
                    id: elm.id
                  }
                  const button: any = document.getElementById('flexRadioDefault1');
                  button.setAttribute('disabled', '');
                }
              })
            });

          } else if (idDefaultAvailable) {
            this.getAddressValue = {
              addressLine1: res.useraddlst[0].addressLine1,
              addressLine2: res.useraddlst[0].addressLine2,
              area: res.useraddlst[0].area,
              pinCode: res.useraddlst[0].pinCode,
              landMark: res.useraddlst[0].landMark,
              city: res.useraddlst[0].city,
              state: res.useraddlst[0].state,
              country: res.useraddlst[0].country,
              addressType: res.useraddlst[0].addressType,
              customerName: res.useraddlst[0].customerName,
              phoneNo: res.useraddlst[0].phoneNo,
              id: res.useraddlst[0].id
            }
          }

        })


        if(this.getAddressValue){
          let storeId = localStorage.getItem("storId");
          this.addressService.getRelatedPinCodes(storeId).subscribe((res: any) => {
            res['getMultiplePinCodes'].map((elem: any) => {
              //15-04-2024 change session storage to local storage
              // if (elem.pinCodeId == sessionStorage.getItem('pinCode')) {
                if (elem.pinCodeId == this.getAddressValue.pinCode ) {
                this.checkAddressValid = true
              }
            })

            //after forloop
            if (this.getAddressValue.id != null || this.getAddressValue.id != undefined || this.getAddressValue.id != "") {

              if (this.getAddressValue.customerName == "NA") {
                const button: any = document.getElementById('flexRadioDefault1');
                button.setAttribute('disabled', '');
                this.toastr.warning("Default address is not selected, please select address!")
              }
    
              this.addressService.getAddressZipCode(this.getAddressValue.id).subscribe((id: any) => {
                this.storeId = id.data
                this.addressService.getTimeSlot(this.storeId).subscribe((res: any) => {
                  this.timeSlot = res.data;
                  // console.log("the res data of the gettimeslot", res, this.checkAddressValid)
                  if (this.timeSlot.length > 0) {
                   
                    if (this.checkAddressValid) {
                      //11-04-2024 remove above message from bellow toaster message , please select timeslot
                      this.toastr.success("Delivery area is selected!")
                      const button: any = document.getElementById('flexRadioDefault1');
                      button.removeAttribute('disabled');
                      document.getElementById('flexRadioDefault1')?.click()
                      const placebutton: any = document.getElementById('c-place-order');
                      placebutton.removeAttribute('disabled');
                    } else {
                      // button.setAttribute('disabled', '');
                      this.toastr.warning("This order can't be shipped to your location, please provide another delivery address!")
                    }
                    this.getTodaySlot()
                  } else {
                    this.toastr.warning("This order can't be shipped to your location, please provide another delivery address!")
                    const button: any = document.getElementById('flexRadioDefault1');
                    button.setAttribute('disabled', '');
                    button.checked = false;
    
                   
                  }
                })
              })
    
            } else {
              console.log("address get but, address not display");
            }
            //end after for loop


          })
        }
       
    
       

      

        //Add default selected logic 26-08-2023 end

      }

    })

    this.addressFormToogle = false;

    this.addressForm = this.formBuilder.group({
      addressLine1: ['', Validators.required],
      addressLine2: ['', Validators.required],
      area: ['', Validators.required],
      pinCode: ['', [Validators.required, Validators.minLength(6)]],
      landMark: ['', Validators.required],
      city: ['', Validators.required],
      state: [{ value: 'Maharashtra', disabled: true }, Validators.required],
      country: [{ value: 'India', disabled: true }, Validators.required],
      addressType: ['', Validators.required],
      customerName: ['', Validators.required],
      phoneNo: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.minLength(10)]],
    });


    var today = new Date();
    var dd = String(today.getDate()).padStart(2, '0');
    var mm = String(today.getMonth() + 1).padStart(2, '0');
    var yyyy = today.getFullYear();

    var geTodayDM = yyyy + '/' + mm + '/' + dd;
    var todayDateS = new Date(geTodayDM)
    this.todaydate = todayDateS
    this.selectedDate = this.todaydate
    var tmonth = todayDateS.toLocaleString('default', { month: 'short' });
    this.todayDM = dd + " " + tmonth
    this.todayDMY = dd + " " + tmonth + " " + yyyy

    var currentDate = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);
    var day = String(currentDate.getDate()).padStart(2, '0');
    var month = String(currentDate.getMonth() + 1).padStart(2, '0');
    var year = currentDate.getFullYear()

    var geNextDM = year + '/' + month + '/' + day;
    var nextDate = new Date(geNextDM)
    this.tomorrodate = nextDate
    var nmonth = nextDate.toLocaleString('default', { month: 'short' });
    this.tommorowDM = day + " " + nmonth
    this.tommorowDMY = day + " " + nmonth + " " + year

    let dayAfterTomorrowDate = new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000);
    let dayAfterTomorrowDay = String(dayAfterTomorrowDate.getDate()).padStart(2, '0');
    let dayAfterTomorrowMonth = String(dayAfterTomorrowDate.getMonth() + 1).padStart(2, '0');
    let dayAfterTomorrowYear = dayAfterTomorrowDate.getFullYear();

    let geDayAfterTomorrowDM = dayAfterTomorrowYear + '/' + dayAfterTomorrowMonth + '/' + dayAfterTomorrowDay;
    this.dayAfterTomorrowDate = new Date(geDayAfterTomorrowDM);
    let datMonthAfterTomorrow = dayAfterTomorrowDate.toLocaleString('default', { month: 'short' });
    this.dayAfterTomorrowDM = dayAfterTomorrowDay + " " + datMonthAfterTomorrow;
    this.dayAfterTomorrowDMY = dayAfterTomorrowDay + " " + datMonthAfterTomorrow + " " + dayAfterTomorrowYear;

   

    this.cartService.productCart.subscribe((res: any) => {
      this.redeemPoint = false
      this.getUserTokens({
        target: {
          checked: false
        }
      })
      this.items = res.length
      if (res.length > 0) {
        this.isCouponApplied = 'someRandomValueSoICanApplyCouponOnEveryChange'
        this.applyCoupon({ value: localStorage.getItem("appliedCouponCode") }, false)
      }
      let total: number = 0
      let array: any = []
      res.map((item: any) => {
        array.push({ ...item, image: `${this.baseUrl}${item['imagePath']}` })
        total += (item.price * item.count)
      })
      this.cartItems = array
      this.totalPrice = total
      this.remainingValue = this.totalPrice
      this.couponDiscount = 0
    })

    //11-04-2024 show all cards for quick place order
    this.showAllCards()

    //12-07-2024 call main function for get calculation
    this.callMainFunction()
  }

  showAllCards(){
    this.deliverySlotStep=true;
    document.getElementById("locationId")?.classList.add('stepper-bg')
    this.slotSelected()
    this.getTodaySlot()
    this.calltimeslottapi()
  }


  //23-04-2024 get shipping charge
  getShippingChargeOfStore(){
    let getStoreId=localStorage.getItem('storId')
    if(getStoreId != null && getStoreId != undefined && getStoreId?.length !=0){
      this.service.getStoreShippingCharge(getStoreId).subscribe((resSC:any)=>{
        if(resSC.status){
          if(resSC.shippingCharge != null && resSC.shippingCharge != undefined){
            this.storeShippingCharge=Number(resSC.shippingCharge)
            // console.log("get store shipping charge",this.storeShippingCharge);
          }else{
            this.storeShippingCharge=0
            // console.log("get store shipping is null",this.storeShippingCharge);
            this.toastr.warning('Store shipping charge not found, Please refresh page')
          }
        }else{
          this.storeShippingCharge=0
          // console.log("not get shipping is null",this.storeShippingCharge);
          this.toastr.warning('Store shipping charge not found, Please refresh page')
        }
  
      })
    }else{
      this.toastr.warning('Store Id not found, Please refresh page or login again')
    }
  }

  onReload() {
    setTimeout(() => {
      var scrollupCheckout: any = document.getElementById("checkoutPageTop")
      scrollupCheckout.scrollIntoView();
    }, 1000)
  }

  getAddress() {

    if (this.addressForm.valid) {
      //Hide address form
      this.addressFormToogle = false;

      const data = {
        customerName: this.addressForm.value.customerName,
        addressLine1: this.addressForm.value.addressLine1,
        addressLine2: this.addressForm.value.addressLine2,
        landMark: this.addressForm.value.landMark,
        pinCode: parseFloat(this.addressForm.value.pinCode),
        country: this.addressForm.value.country ? this.addressForm.value.country : "India",
        city: this.addressForm.value.city,
        state: this.addressForm.value.state ? this.addressForm.value.state : "Maharashtra",
        area: this.addressForm.value.area,
        phoneNo: this.addressForm.value.phoneNo,
        addressType: this.addressForm.value.addressType,
        isDefault: false,
        userId: localStorage.getItem("userId")
      }
      
      this.addressService.addAddress(data).subscribe((res: any) => {
        if (res) {
          this.toastr.success("New address added successfully, please select address!")

          var address = JSON.stringify(data)
          localStorage.setItem("address", address)
          this.addressForm.reset()
          this.service.getAddressById().subscribe((res: any) => {
            this.deliveryAddressList = res.useraddlst.reverse()

            if (this.deliveryAddressList.length == 0) {
              this.addressBox = true;
            } else {
              this.addressBox = false;
              var scrollupCA: any = document.getElementById("changeAddID")
              scrollupCA.scrollIntoView();
            }

          })

        } else {
          this.toastr.error("New address not added.")
        }
      })







    } else {
      return this.addressForm.markAllAsTouched();
    }
  }

  isCouponApplied: any
  doubleCoupons: boolean = false
  redeemPoint: boolean = false;

 



  applyCoupon(coupon: any, toastr: boolean) {
    if (coupon.value == '') {
      this.isCouponApplied = ""
      if (toastr) {
        this.toastr.error("Please Enter Coupon Code")
      }
      this.couponDiscount = 0
      this.discountedPrice = 0
      this.redeemPointsUsedCheck ? this.remainingValue = this.totalPrice - this.redeemPointsUsedCheck : this.remainingValue = this.totalPrice
      localStorage.removeItem("appliedCouponCode")
      return;
    }

    if (this.isCouponApplied === coupon.value) {
      if (toastr) {
        this.toastr.warning("Coupon has already been applied.")
      }
      return;
    } else {
      this.couponService.validateCoupon(coupon.value).subscribe(
        {
          next: (res: any) => {
            if (res.msg == "Sorry! You've Already Availed This Coupon !") {
              this.toastr.error(res.msg)
              return;
            }
            if (!res.status || res.data.isExpired || res.data.isDeleted || res.error) {
              this.isCouponApplied = ""
              if (toastr) {
                this.toastr.error("coupons is not valid")
              }
              this.couponDiscount = 0
              this.discountedPrice = 0
              this.redeemPointsUsedCheck ? this.remainingValue = this.totalPrice - this.redeemPointsUsedCheck : this.remainingValue = this.totalPrice
            } else {
              if (res.data.isPercentage) {
                if (this.totalPrice >= res.data.minimumCartAmount) {
                  this.couponDiscount = (res.data.couponValue / 100) * this.totalPrice
                  // this.remainingValue = this.totalPrice - this.couponDiscount
                  // this.isCouponApplied = coupon.value;
                  // this.doubleCoupons = true
                  if (this.couponDiscount >= res.data.maximumDiscount) {
                    // this.remainingValue = this.totalPrice - res.data.maximumDiscount - this.redeemPointsUsedCheck
                    this.redeemPointsUsedCheck ? this.remainingValue = this.totalPrice - res.data.maximumDiscount - this.redeemPointsUsedCheck : this.remainingValue = this.totalPrice - res.data.maximumDiscount

                    this.isCouponApplied = coupon.value;
                    this.couponDiscount = res.data.maximumDiscount
                    this.doubleCoupons = true
                  } else {
                    // this.remainingValue = this.totalPrice - this.couponDiscount - this.redeemPointsUsedCheck
                    this.redeemPointsUsedCheck ? this.remainingValue = this.totalPrice - this.couponDiscount - this.redeemPointsUsedCheck : this.remainingValue = this.totalPrice - this.couponDiscount

                    this.isCouponApplied = coupon.value;
                    this.doubleCoupons = true
                  }
                  if (localStorage.getItem('appliedCouponCode')) {
                    // console.log("alread exists")
                  } else {
                    if (toastr) {
                      this.toastr.success("Coupon Applied successfully")
                    }
                    localStorage.setItem("appliedCouponCode", coupon.value)
                  }
                } else {
                  if (toastr) {
                    this.toastr.warning(`Amount should be greater than ${res.data.minimumCartAmount}`)
                  }
                }
              } else {
                if (this.totalPrice >= res.data.minimumCartAmount) {
                  if (this.redeemPointsUsedCheck <= 0) {
                    this.couponDiscount = res.data.couponValue
                    this.redeemPointsUsedCheck ? this.remainingValue = this.totalPrice - res.data.couponValue - this.redeemPointsUsedCheck : this.remainingValue = this.totalPrice - res.data.couponValue
                    this.isCouponApplied = coupon.value;
                    this.doubleCoupons = true
                    if (localStorage.getItem('appliedCouponCode')) {
                    } else {
                      if (toastr) {
                        this.toastr.success("Coupon Applied successfully")
                      }
                      localStorage.setItem("appliedCouponCode", coupon.value)
                    }
                  } else {
                    if (this.remainingValue >= res.data.couponValue) {
                      this.couponDiscount = res.data.couponValue
                      this.redeemPointsUsedCheck ? this.remainingValue = this.totalPrice - res.data.couponValue - this.redeemPointsUsedCheck : this.remainingValue = this.totalPrice - res.data.couponValue
                      this.isCouponApplied = coupon.value;
                      this.doubleCoupons = true
                      if (localStorage.getItem('appliedCouponCode')) {
                        // console.log("alread exists")
                      } else {
                        if (toastr) {
                          this.toastr.success("Coupon Applied successfully")
                        }
                        localStorage.setItem("appliedCouponCode", coupon.value)
                      }
                    } else {

                      console.log(this.remainingValue, res.data.couponValue, "***********")
                      this.toastr.warning("You are using maximum redeem point ", "Can not use coupon")

                    }


                  }



                } else {
                  if (toastr) {
                    this.toastr.warning(`Amount should be greater than ${res.data.minimumCartAmount}`)
                  }
                }
              }
            }
          },
          error: (error: any) => {
            console.log("Coupon Validation error", error)
          }
        })
    }
  }

  getItemValue(item: any) {
    this.thegrossValue = item.name
  }

  orderPlace() {
    this.router.navigateByUrl("/order-success")
  }

  getSelectSlot(item: any) {
    if (this.selectedDay == undefined || null || '') {
      this.selectedDay = this.todayDMY
    }

    if(item == undefined){
      this.toastr.error('Please select next day time slot for delivery, after select delivery address!')
    }

    this.selectedSlot = item.timeSlot
    //final

    this.getDeliverySlot()

   

    //11-04-2024 remove above message from bellow toaster message , please select timeslot
    this.toastr.success("Time slot selected!")

    //15-04-2024 when user selected time that time proceed to payment button functionality call here
    this.slotSelected()
  }


  incrementCount(id: any, count: any) {
    // this.removeRedeemPoints()
    this.cartService.increaseProductCount(id, count + 1)
    this.couponDiscount = 0
    this.redeemPoint = false
    this.getUserTokens({
      target: {
        checked: false
      }
    })
    this.isCouponApplied = "forChangingTheCouponAGain"
    if (localStorage.getItem("appliedCouponCode")) {
      let data = {
        value: localStorage.getItem("appliedCouponCode")
      }
      this.coupenInput.nativeElement.value = localStorage.getItem("appliedCouponCode")
      this.applyCoupon(data, false)
    }
    //check product cart 25-08-2023
    this.service.setProductCart()

    this.callMainFunction()
  }

  decrementCount(id: any, count: any) {

    this.cartService.decrementProductCount(id, count - 1)
    this.couponDiscount = 0
    this.redeemPoint = false
    this.getUserTokens({
      target: {
        checked: false
      }
    })
    this.isCouponApplied = "forChangingTheCouponAGain"
    if (this.items == 0) {
      localStorage.removeItem("appliedCouponCode")
      this.isCouponApplied = ''
      this.coupenInput.nativeElement.value = ''
      this.removeRedeemPoints()
    } else {
      if (localStorage.getItem("appliedCouponCode")) {
        let data = {
          value: localStorage.getItem("appliedCouponCode")
        }
        this.applyCoupon(data, false)
      }
    }
    //check product cart 25-08-2023
    this.service.setProductCart()

    if (this.totalPrice < this.logic.minimumCartValue) {
      this.removeRedeemPoints()
    }

    this.callMainFunction()
  }

  couponValueBox: any;

  removeProduct(id: any) {
    // this.removeRedeemPoints()
    this.cartService.removeProduct(id)
    this.couponDiscount = 0
    this.isCouponApplied = "forChangingTheCouponAGain"
    if (this.items == 0) {
      localStorage.removeItem("appliedCouponCode")
      this.isCouponApplied = ''
      this.coupenInput.nativeElement.value = ''
      this.removeRedeemPoints()
    } else {
      if (localStorage.getItem("appliedCouponCode")) {
        let data = {
          value: localStorage.getItem("appliedCouponCode")
        }
        this.applyCoupon(data, false)
      }
    }

    //check product cart 25-08-2023
    this.service.setProductCart()

    if (this.totalPrice < this.logic.minimumCartValue) {
      this.removeRedeemPoints()
    }

    this.callMainFunction()
  }

  getTodayD() {
    this.selectedDay = this.todayDMY
    this.selectedDate = this.todaydate
  }

  getTomorrowD() {
    this.selectedDay = this.tommorowDMY
    this.selectedDate = this.tomorrodate
  }

  getDayAfterTomorrowD() {
    this.selectedDay = this.dayAfterTomorrowDMY
    this.selectedDate = this.dayAfterTomorrowDate
  }

  addUserAddress() {
    // this.addressService.addAddress()
  }


  getDeliverySlot() {
    // this.displaySlot = this.selectedSlot + " " + this.selectedDay
    this.displaySlot = this.selectedSlot
    this.displaySlotMsg = "Selected slot"
    
    //15-04-2024 remove Proceed to Payment from checkout page
    // document.getElementById("pbtn")?.classList.add('pbtn-active')
  }

  addressSelected(event: any) {
    if (this.getAddressValue.customerName == "NA") {
      event.target.checked = false
    } else if (event.target.value == "on") {
      this.deliverySlotStep = true;
      document.getElementById("locationId")?.classList.add('stepper-bg')
    }
  }

  slotSelected() {

   
    
    this.paymentOptionStep = true;
    document.getElementById("paymentId")?.classList.add('stepper-bg')
  }

  showAddForm() {
    //30-04-2024 added dyanamic state list
    this.getStateAndCities();

    this.addressFormToogle = true;
    // this.toastr.success("Scroll up, for add new address!")
    setTimeout(() => {
      document.getElementById("scrollupID")?.click()
      this.addressForm.reset({
        state: "Maharashtra",
        country: "India",
        city: "Select",
        addressType: "Select"
      })
    }, 500)
  }

  scrollUp() {
    var scrollupV: any = document.getElementById("modalHeader")
    scrollupV.scrollIntoView();
  }

  closeAddForm() {
    this.addressFormToogle = false;
  }

  getSelectedAddress(data: any) {
    let i = false;
    let storeId = localStorage.getItem("storId")
    this.addressService.getRelatedPinCodes(storeId).subscribe((res: any) => {
      res['getMultiplePinCodes'].map((elem: any) => {
        if (elem.pinCodeId == data.pinCode) {
          i = true
          this.getAddressValue = {
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2,
            area: data.area,
            pinCode: data.pinCode,
            landMark: data.landMark,
            city: data.city,
            state: data.state,
            country: data.country,
            addressType: data.addressType,
            customerName: data.customerName,
            phoneNo: data.phoneNo,
            id: data.id
          }
          this.addressFormToogle = false;
          this.addressService.getAddressZipCode(this.getAddressValue.id).subscribe((id: any) => {

            //show message if store not avaible to deliver to selected address pincode 18-08-2023
            if (id.data) {
              this.storeId = id
              this.addressService.getTimeSlot(this.storeId.data).subscribe((res: any) => {
                this.timeSlot = res.data
                //11-04-2024 we remove above message from bellow toaster message, please select timeslot!
                this.toastr.success("Delivery area is selected!")
                const button: any = document.getElementById('flexRadioDefault1');
                button.removeAttribute('disabled');
                document.getElementById('flexRadioDefault1')?.click()
                const placebutton: any = document.getElementById('c-place-order');
                placebutton.removeAttribute('disabled');
                this.getTodaySlot()
              })
            } else {
              this.toastr.warning("This order can't be shipped to your location, please provide another delivery address!")
              this.timeSlot = []
              this.getTodaySlot()
              const button: any = document.getElementById('flexRadioDefault1');
              button.setAttribute('disabled', '');
              button.checked = false;
              //slot
              this.deliverySlotStep = false;
              document.getElementById("locationId")?.classList.remove('stepper-bg')

              //payment
              this.paymentOptionStep = false;
              document.getElementById("paymentId")?.classList.remove('stepper-bg')

              //placeorder button disable
              const placebutton: any = document.getElementById('c-place-order');
              placebutton.setAttribute('disabled', '');

            }
          })
        }
      })
      if (!i) {
        this.getAddressValue = {
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2,
          area: data.area,
          pinCode: data.pinCode,
          landMark: data.landMark,
          city: data.city,
          state: data.state,
          country: data.country,
          addressType: data.addressType,
          customerName: data.customerName,
          phoneNo: data.phoneNo,
          id: data.id
        }
        const placebutton: any = document.getElementById('c-place-order');
        placebutton.setAttribute('disabled', '');
        const button: any = document.getElementById('flexRadioDefault1');
        button.setAttribute('disabled', '');
        this.toastr.warning("This order can't be shipped to your location, please provide another delivery address!")
      }
    })




    //Final Address
  }

  changeForm() {
    this.addressForm.patchValue(JSON.parse(localStorage.getItem("address") || ''))
  }

  paymentMode(data: any) {
    this.paymentModeType = data.target.value
  }

  redeemTokens() {
    this.couponService.redeemToken(this.remainingValue).subscribe((res: any) => {
    })
  }

  updateCoupon(data: any) {
    this.couponService.updateCouponCode(data).subscribe((res: any) => {
    })
  }

  productArray: any[] = []
  storeTimeSlot: any;
  productInventory: any[] = [];
  comboId: any;

  productNameAndCount: any[] = []

  placeOrder() {
    console.log("insert order call 1", this.redeemPoints);

    this.cartItems.map((res: any) => {

      this.productNameAndCount.push({ name: res.productName, count: res.count })

      if (typeof res.productAndProMapp === typeof ['some', 'some']) {
        res.productAndProMapp.map((promap: any) => {
          this.productArray.push({ productAndProdMappId: promap, productQuantity: res.count, ComboMasterId: res.ComboMasterId })
        })
        res.productSKU.map((sku: any) => {
          this.productInventory.push({ "quantity": res.count, "skuCode": sku })
        })
      } else {
        this.productArray.push({ productAndProdMappId: res.productAndProMapp, productQuantity: res.count })
        this.productInventory.push({ "quantity": res.count, "skuCode": res.skuCode })
      }
      if (res.comboId) {
        this.comboId
      }
    })

   

    let obj = {
      "customerName": this.getAddressValue.customerName,
      "timeSlot": this.selectedSlot, // this.selectedSlot,
      "userId": localStorage.getItem("userId"),
      "deliveryDate": this.datepipe.transform(this.selectedDate, 'yyyy-MM-dd'),
      "paymentMode": this.paymentModeType == "COD" ? "POD" : "Online",
      "deliveryType": "Home Delivery",
      "isPaid": this.paymentModeType == "COD" ? false : true,
      "address": this.getAddressValue.addressLine1 + ' ' + this.getAddressValue.addressLine2 + ' ' + this.getAddressValue.area + ' ' + this.getAddressValue.city + ' ' + this.getAddressValue.pinCode,
      //12-06-2024 added address id for get user address 
      "addressId":this.getAddressValue.id,
      "phoneNo": this.getAddressValue.phoneNo,
      // "subTotal": this.totalPrice,
      "subTotal": this.service.calculatedValues().subtotal,
      //23-02-2024 add shipping charge
      // "shippingCharge": this.storeShippingCharge.toString(),
      "shippingCharge":this.service.calculatedValues().deliveryCharges.toString(),
      // "discountAmount": this.couponDiscount + this.redeemPoints,
      "discountAmount":  this.service.calculatedValues().couponDiscount + this.service.calculatedValues().reedemPoints,
      //21-02-2024 get picode store id
      // "storeId": this.storeId.data || this.storeId,
      "storeId": localStorage.getItem('storId'),
      // "addressId" : this.getAddressValue.id,  //14-08-2023
      "orderAttributes": this.productArray,
      //23-02-2024 add shipping charge inside remainingValue value, 13-05-2024 roundup value for invoice total amt
      // "totalAmount": Math.ceil(this.remainingValue + Number(this.storeShippingCharge)),
      "totalAmount":  this.service.calculatedValues().total,
      "paymentId":null,
      "ConsumeRedeemPoints": this.service.calculatedValues().reedemPoints
    }

    // console.log("get insert order object------>",obj);
    

    this.cartTotal.subtotal = this.totalPrice;
    this.cartTotal.couponDiscount = this.couponDiscount;
    this.cartTotal.redeemPoints = this.redeemPoints;
    this.cartTotal.deliveryCharges = 0;
    this.cartTotal.total = this.remainingValue;
    this.cartTotal.address = this.getAddressValue;
    this.cartTotal.slot = this.selectedSlot;
    this.cartTotal.date = this.selectedDay;
    this.cartTotal.payMode = this.paymentModeType;

    localStorage.setItem("orderItem", JSON.stringify(obj))
    localStorage.setItem("cartTotal", JSON.stringify(this.cartTotal))

    //11-04-2024 if user try to place order without address that time we show toaster and stop user to make order    
    if(this.getAddressValue.customerName == "NA" || this.getAddressValue.customerName == "" || this.getAddressValue.customerName == undefined || this.getAddressValue.customerName == null
    ){
      this.toastr.warning("Address not found, Please click on Add Address button to add or select address!")
      return
    }

    if (this.paymentModeType == "COD") {

      if(obj.addressId == null || obj.addressId == undefined || obj.addressId == ""){
        this.toastr.warning("Address not found, Please select address again!")
        return
      }
      
      this.couponService.insertOrder(obj).subscribe((res: any) => {
        if (res.status == true) {
          //22-02-2024 check point allocation  COD
          if (this.logic) {
            // console.log("insert order call 4", this.redeemPoints);
            // old code
            // this.couponService.getPointAllocation().subscribe((resValue: any) => {
             
              // if (this.cartTotal.redeemPoints > 0) {
              //   this.redeemPointUser = true;
              // } else {
              //   this.redeemPointUser = false;
              // }
              // console.log("after get flag", this.redeemPointUser);


              // if (resValue.items.length > 0) {
                console.log("COD inside if");
                
                // let cartValue = resValue.items[0].cartValue
                // let rewardPoints = Number(this.cartTotal.total / resValue.items[0].cartValue) * resValue.items[0].rewardPoints
               
                // let data = {
                //   "customerId": localStorage.getItem("userId"),
                //   "redeemPoint": 0, //cart value is not minimum for reem points so we add zero
                //   "redeemPointsUsed": this.redeemPointUser,
                //   "redeemedPoints": this.redeemPointUser ? this.usedRedeemPoints : 0
                // }
                // this.couponService.CheckredeemPoints(data).subscribe((elem: any) => {
                // })

                //newcode 23-02-2024
                let getLocalUserId = localStorage.getItem('userId')
                this.couponService.getUserRedeemPoint(getLocalUserId).subscribe((resUST: any) => {
                  console.log("get subtotal", resUST);
                  if (resUST.status) {
                    let addRedeemPointsUser = resUST.userFinalRedeemPoint
                    console.log("get addRedeemPointsUser", getLocalUserId, addRedeemPointsUser);
                    this.couponService.putUserRedeemPoint(getLocalUserId, addRedeemPointsUser).subscribe((resARP: any) => {
                      console.log("get add redeem points of user", resARP);
                    })
                  } else {
                    // console.log("not get substotal of user");
                  }
                })
                //end



              // } else {
              //   console.log("COD check else value", this.redeemPointUser, this.usedRedeemPoints, this.cartTotal.redeemPoints);

              //   // let data = {
              //   //   "customerId": localStorage.getItem("userId"),
              //   //   "redeemPoint": 0, //cart value is not minimum for reem points so we add zero
              //   //   "redeemPointsUsed": this.redeemPointUser,
              //   //   "redeemedPoints": this.redeemPointUser ? this.usedRedeemPoints : 0
              //   // }
              //   // this.couponService.CheckredeemPoints(data).subscribe((elem: any) => {
              //   // })

              //   //newcode 23-02-2024
              //   let getLocalUserId = localStorage.getItem('userId')
              //   this.couponService.getUserRedeemPoint(getLocalUserId).subscribe((resUST: any) => {
              //     // console.log("get subtotal", resUST, resValue);
              //     if (resUST.status) {
              //       let addRedeemPointsUser =resUST.userFinalRedeemPoint
              //       // console.log("get addRedeemPointsUser", getLocalUserId, addRedeemPointsUser);
              //       this.couponService.putUserRedeemPoint(getLocalUserId, addRedeemPointsUser).subscribe((resARP: any) => {
              //         // console.log("get add redeem points of user", resARP);
              //       })
              //     } else {
              //       // console.log("not get substotal of user");
              //     }
              //   })
              //   //end

              // }
            // })
          }
          //end
          this.couponService.updateProductQuantity(localStorage.getItem("storId"), this.productInventory).subscribe((elem: any) => {
            if (elem.message == 'Success') {
              this.service.calculatedValues.set(
                {
                  subTotal:0,
                  couponDiscount:0,
                  reedemPoints:0,
                  deliveryCharges:0,
                  subtotal:0,
                  total:0,
                  productCount:0
                }
              )
              this.router.navigateByUrl('/order-success')
            }

          })
          this.updateCoupon({
            "customerId": localStorage.getItem("userId"),
            "couponCode": this.isCouponApplied
          })

          const resultString = this.productNameAndCount.map(obj => `${obj.name} x ${obj.count}`).join(', ');

          let obj = {
            phone: this.getAddressValue.phoneNo,
            name: this.getAddressValue.customerName,
            deliveryDate: this.datepipe.transform(this.selectedDate, 'yyyy-MM-dd'),
            deliveryTime: this.selectedSlot,
            address: this.getAddressValue.addressLine1 + ' ' + this.getAddressValue.addressLine2 + ' ' + this.getAddressValue.area + ' ' + this.getAddressValue.city + ' ' + this.getAddressValue.pinCode,
            city: this.getAddressValue.city,
            products: resultString,
            //13-06-2024 roundup price value for whatsapp message
            price: Math.ceil(this.remainingValue + Number(this.storeShippingCharge)),
            paymentMethod: "Payment On Delivery",
            orderNumber:res.data.number
          }

          this.sendWhatsappTemplate(obj)
          localStorage.setItem("orderId", res['data'].id)
          this.cartService.setOrderData()
          this.cartService.orderSuccess()

        } else if (res.status == false) {
          this.toastr.warning("Please add some product into cart!")
        } else {
          this.toastr.warning("Please try later, server issue occurs!")
        }
      })
    } else if (this.paymentModeType == "Online") {
      // console.log("get value of point of sales,this.cartTotal", "cart value total", this.cartTotal.total, "reem points ONLINE", this.redeemPoints);
      const decimalPart = this.remainingValue.toString().split('.')[1] || '00';
      //13-06-2024 round value for razor payment
      let remainingValuestoreShippingCharge=Math.ceil(this.service.calculatedValues().total)
      const RozarpayOptions = {
        description: 'Thank You For Ordering for FishTokri.',
        currency: 'INR',
        //27-02-2024 inside amt for online we added shipping charge (this.storeShippingCharge), 1306-2024 roundup value 
        // amount: (parseInt(this.remainingValue + this.storeShippingCharge + '') + (decimalPart.length == 1 ? decimalPart + '0' : decimalPart)),
        amount: remainingValuestoreShippingCharge * 100,
        name: 'Fish Tokri',             //rzp_live_VZOKepcq84XMtj
        key: 'rzp_test_TcDmj2K2X6hdqG', // rzp_test_TcDmj2K2X6hdqG
        image: './assets/images/logo/favicon.png',
        handler: (respon: any) => {
          console.log("inside handler",respon,obj);
          obj.paymentId =respon.razorpay_payment_id;
          // console.log("get payment id",obj,typeof(respon.razorpay_payment_id),respon.razorpay_payment_id);
          if(respon.razorpay_payment_id && respon.razorpay_payment_id !=null && respon.razorpay_payment_id !=undefined && respon.razorpay_payment_id.length != 0){
           if(obj.addressId == null || obj.addressId == undefined || obj.addressId == "" ){
            alert("Address not found, Please select address again!")
            this.toastr.warning("Address not found, Please select address again!")
            return
           }
           else if(obj.paymentId == null || obj.paymentId == undefined || obj.paymentId == ""){
            alert("Payment Unsuccessful, Payment Id not found, Please try later!")
            this.toastr.warning("Payment Unsuccessful, Payment Id not found, Please try later!")
            return
           }
           else{
            this.couponService.insertOrder(obj).subscribe((res: any) => {
              if (res.status == true) {
                // console.log("get check flag ONLINE PALYMENT", this.cartTotal.redeemPoints);
                // if (this.cartTotal.redeemPoints > 0) {
                //   this.redeemPointUser = true;
                // } else {
                //   this.redeemPointUser = false;
                // }
                // console.log("after get flag ONLINE PALYMENT", this.redeemPointUser);
  
                //22-02-2024 check point allocation  Online
                if (this.logic) {
                  // this.couponService.getPointAllocation().subscribe((resValue: any) => {
                    // console.log("get value of point of sales", resValue);
                    // if (resValue.items.length > 0) {
                      // let cartValue = resValue.items[0].cartValue
                      // let rewardPoints = Number(this.cartTotal.total / resValue.items[0].cartValue) * resValue.items[0].rewardPoints
                    
                      // let data = {
                      //   "customerId": localStorage.getItem("userId"),
                      //   "redeemPoint": 0, //cart value is not minimum for reem points so we add zero
                      //   "redeemPointsUsed": this.redeemPointUser,
                      //   "redeemedPoints": this.redeemPointUser ? this.usedRedeemPoints : 0
                      // }
                      // this.couponService.CheckredeemPoints(data).subscribe((elem: any) => {
                      // })
  
                      //newcode 23-02-2024
                      let getLocalUserId = localStorage.getItem('userId')
                      this.couponService.getUserRedeemPoint(getLocalUserId).subscribe((resUST: any) => {
                        // console.log("get subtotal", resUST, resValue);
                        if (resUST.status) {
                          let addRedeemPointsUser =resUST.userFinalRedeemPoint
                          // console.log("get addRedeemPointsUser", getLocalUserId, addRedeemPointsUser);
                          this.couponService.putUserRedeemPoint(getLocalUserId, addRedeemPointsUser).subscribe((resARP: any) => {
                            // console.log("get add redeem points of user", resARP);
                          })
                        } else {
                          // console.log("not get substotal of user");
                        }
                      })
                      //end
  
                    // } else {
                    //   // console.log("Online check else value", this.redeemPointUser, this.usedRedeemPoints, this.cartTotal.redeemPoints);
  
                    //   let data = {
                    //     "customerId": localStorage.getItem("userId"),
                    //     "redeemPoint": 0, //cart value is not minimum for reem points so we add zero
                    //     "redeemPointsUsed": this.redeemPointUser,
                    //     "redeemedPoints": this.redeemPointUser ? this.usedRedeemPoints : 0
                    //   }
                    //   this.couponService.CheckredeemPoints(data).subscribe((elem: any) => {
                    //   })
  
                    //   //newcode 23-02-2024
                    //   let getLocalUserId = localStorage.getItem('userId')
                    //   this.couponService.getUserRedeemPoint(getLocalUserId).subscribe((resUST: any) => {
                    //     // console.log("get subtotal", resUST, resValue);
                    //     if (resUST.status) {
                    //       let addRedeemPointsUser = Number(resUST.totalAmount / resValue.items[0].cartValue) * resValue.items[0].rewardPoints
                    //       // console.log("get addRedeemPointsUser", getLocalUserId, addRedeemPointsUser);
                    //       this.couponService.putUserRedeemPoint(getLocalUserId, addRedeemPointsUser).subscribe((resARP: any) => {
                    //         // console.log("get add redeem points of user", resARP);
                    //       })
                    //     } else {
                    //       // console.log("not get substotal of user");
                    //     }
                    //   })
                    //   //end
  
                    // }
                  // })
                }
                //end
  
                this.couponService.updateProductQuantity(localStorage.getItem("storId"), this.productInventory).subscribe((elem: any) => {
                  if (elem.message == 'Success') {
                    this.service.calculatedValues.set(
                      {
                        subTotal:0,
                        couponDiscount:0,
                        reedemPoints:0,
                        deliveryCharges:0,
                        subtotal:0,
                        total:0,
                        productCount:0
                      }
                    )
                    this.router.navigateByUrl('/order-success')
                  }
                })
  
                this.updateCoupon({
                  "customerId": localStorage.getItem("userId"),
                  "couponCode": this.isCouponApplied
                })
  
                const resultString = this.productNameAndCount.map(obj => `${obj.name} x ${obj.count}`).join(', ');
  
                let obj = {
                  phone: this.getAddressValue.phoneNo,
                  name: this.getAddressValue.customerName,
                  deliveryDate: this.datepipe.transform(this.selectedDate, 'yyyy-MM-dd'),
                  deliveryTime: this.selectedSlot,
                  address: this.getAddressValue.addressLine1 + ' ' + this.getAddressValue.addressLine2 + ' ' + this.getAddressValue.area + ' ' + this.getAddressValue.city + ' ' + this.getAddressValue.pinCode,
                  city: this.getAddressValue.city,
                  products: resultString,
                  //13-06-2024 roundup price value for whatsapp message
                  price: Math.ceil(this.remainingValue + Number(this.storeShippingCharge)),
                  paymentMethod: "Online Payment",
                  orderNumber:res.data.number
                }
      
                this.sendWhatsappTemplate(obj)
  
                localStorage.setItem("orderId", res['data'].id)
                this.cartService.setOrderData()
                this.cartService.orderSuccess()
              } else if (res.status == false) {
                this.toastr.warning("Please add some product into cart!")
              } else {
                this.toastr.warning("Please try later, server issue occurs!")
              }
            })
           }
          }else{
            alert('Payment Id not created, Please try again or Make order on POD!')
            this.toastr.warning("Payment Id not created, Please try again or Make order on POD!")
          }
        },
        prefill: {
          name: this.getAddressValue.customerName,
          email: this.getAddressValue.customerName + "@gmail.com",
          phone: this.getAddressValue.phoneNo
        },
        theme: {
          color: '#6466e3'
        },
        modal: {
          ondismiss: () => {
            console.log('dismissed')
          }
        }
      }

      const successCallback = (paymentid: any) => {
        console.log("payment successfully happended ********************", paymentid);
      }

      const failureCallback = (e: any) => {
        console.log("payment failed happended ********************", e)
      }

      Razorpay.open(RozarpayOptions, successCallback, failureCallback)
    }


    localStorage.removeItem("appliedCouponCode")
    this.productArray = []
  }


  removeRedeemPoints() {
    this.redeemPoint = false

    this.redeemPointUser = false
    this.remainingValue = this.totalPrice - this.couponDiscount
    this.redeemPoints = 0
    this.redeemPointsUsedCheck = 0
  }

  redeemPointUser: boolean = false
  usedRedeemPoints: any
  redeemPointsUsedCheck: any;
  rewardPoints: any;



  getUserTokens(event: any) {
    //12-07-2024 for userchecked redeemPoint
    console.log("get value", event.target.checked);
    
    localStorage.setItem("redeemPointChecked", event.target.checked)
    this.redeemPoint=event.target.checked
    // if (event.target.checked) {
    //   this.redeemPointUser = true
    //   this.couponService.getTokens().subscribe({
    //     next: (res: any) => {
    //       if (res.isDeleted && res.isExpired) {
    //         this.toastr.error("tokens are expired or deleted")
    //       } else if (this.logic) {
    //         console.log("get res", res);

    //         console.log("get data totalPrice", this.totalPrice, "2 this.logic.minimumCartValue", this.logic.minimumCartValue, "3 res[0].redeemPoint", res[0].redeemPoint, "4 this.logic.rewardPoints", this.logic.rewardPoints, "5 this.logic.minRedeemPoints", this.logic.minRedeemPoints);

    //         if (this.totalPrice > this.logic.minimumCartValue && res[0].redeemPoint > this.logic.rewardPoints) {
    //           this.redeemPoints = parseInt((res[0].redeemPoint / this.logic.rewardPoints) + '') * this.logic.pointValue;

    //           if (this.redeemPoints > this.remainingValue) {
    //             this.toastr.warning("the points are going in puls")
    //             this.redeemPoints = this.remainingValue
    //             this.remainingValue = 0
    //             this.redeemPointsUsedCheck = this.redeemPoints
    //             this.usedRedeemPoints = this.redeemPoints

    //             console.log("get user redeem points", this.usedRedeemPoints);

    //           } else {
    //             // Calculate remaining points after applying the discount
    //             const remainingPoints = res[0].redeemPoint % this.logic.rewardPoints;

    //             // Calculate the actual discount, ensuring it doesn't exceed the total price
    //             const actualDiscount = Math.min(this.redeemPoints, this.totalPrice);

    //             // Calculate used points based on the logic
    //             const usedPoints = Math.min(Math.floor(res[0].redeemPoint / this.logic.rewardPoints), this.totalPrice / this.logic.pointValue);

    //             // Calculate used redeem points
    //             const usedRedeemPoints = usedPoints * this.logic.rewardPoints;

    //             // Calculate remaining value after applying the actual discount
    //             const remainingValue = Math.max(0, this.remainingValue - actualDiscount);

    //             // Update the redeemPointsUsedCheck based on the remainingValue
    //             this.redeemPointsUsedCheck = Math.min(this.redeemPoints, this.remainingValue);

    //             this.remainingValue = remainingValue
    //             this.redeemPointsUsedCheck = this.redeemPoints
    //             this.usedRedeemPoints = usedRedeemPoints

    //             // console.log("get user redeem points", this.usedRedeemPoints);

    //             console.table({
    //               "logicPoints": this.logic.rewardPoints,
    //               "logicValue": this.logic.pointValue,
    //               "totalAmount": this.totalPrice,
    //               "totalPoints": res[0].redeemPoint,
    //               "discountAmount": this.redeemPoints,
    //               "remainingAmount": remainingValue,
    //               "usedredeempoints": usedRedeemPoints,
    //               "remainingPoints": remainingPoints,
    //             });

    //             // console.log("get redeem points", this.redeemPoints);
    //             this.toastr.success("Tokens applied successfully");
    //           }
    //         }

    //         else if (this.totalPrice < this.logic.minimumCartValue) {
    //           // this.toastr.warning("minimum cart value should be greater then ₹ " + this.logic.minimumCartValue)
    //           event.target.checked = false
    //         } else if (res[0].redeemPoint < this.logic.rewardPoints) {
    //           //22-02-2024
    //           // this.toastr.warning("minimum points should be " + this.logic.minRedeemPoints)
    //           this.toastr.warning("minimum redeem points should be " + this.logic.rewardPoints)
    //         } else {
    //           this.toastr.error("something went wrong")
    //         }
    //       } else {
    //         this.toastr.warning("You don't have redeem points or Functionality must be not activated. ")
    //         event.target.checked = false
    //       }
    //     },
    //     error: (err: any) => {
    //       this.toastr.error("Server Error")
    //     }
    //   })
    // } else {
    //   this.redeemPointUser = false
    //   this.remainingValue = this.totalPrice - this.couponDiscount
    //   this.redeemPoints = 0
    //   this.redeemPointsUsedCheck = 0
    // }
  }


  getCurrentTime() {
    let date = new Date();
    let hours = date.getHours();
    // let minutes:any = "00";

    // Check whether AM or PM
    let newformat = hours >= 12 ? 'PM' : 'AM';

    // Find current hour in AM-PM Format
    hours = hours % 12;

    // To display "0" as "12"
    hours = hours ? hours : 12;
    // minutes = minutes < 10 ? '0' + minutes : minutes;

    // console.log(hours + ':' + "00" + ' ' + newformat);
    this.currentHr = hours + ':' + "00" + ' ' + newformat
    this.currentHr = this.currentHr.toString().trim()
    // console.log("get current Hr",this.currentHr,this.currentHr.length,typeof(this.currentHr));

    this.timeSlotEightAM.forEach((elm: any) => {
      this.timeSlotAMPM.push(elm)
    })


    this.timeSlotTwelvePM.forEach((elm: any) => {
      this.timeSlotAMPM.push(elm)
    })

    this.timeSlotFivePM.forEach((elm: any) => {
      this.timeSlotAMPM.push(elm)
    })

    this.timeSlotNA.forEach((elm: any) => {
      this.timeSlotAMPM.push(elm)
    })

    // console.log("get time slot AM PM",this.timeSlotAMPM);

    // console.log("get current time",this.currentHr);

    // console.log("includes", this.timeSlotAMPM.includes(this.currentHr));
    if (this.timeSlotAMPM.includes(this.currentHr)) {
      // console.log("time get check current slot");

      if (this.timeSlotEightAM.includes(this.currentHr)) {
        this.indexCart = "All";
        // console.log("get index Cart inside 8 All *",this.indexCart);
      }
      else if (this.timeSlotTwelvePM.includes(this.currentHr)) {
        this.indexCart = 0;
        // console.log("get index Cart 0 *",this.indexCart);
      } else if (this.timeSlotFivePM.includes(this.currentHr)) {
        this.indexCart = 1;
        // console.log("get index Cart 1 *",this.indexCart);
      } else if (this.timeSlotNA.includes(this.currentHr)) {
        this.indexCart = "All";
        // console.log("get index Cart All *",this.indexCart);
      } else {
        // this.indexCart="NA";
        // console.log("get index Cart INSIDE NA *",this.indexCart);
      }

    } else {
      // console.log("not match any data");
      this.indexCart = "NA";
      // console.log("get index Cart NA *",this.indexCart);
    }

  }



  changeMob() {
    // console.log("function called");
    this.addressForm.get('phoneNo')?.setValue(this.addressForm.value.phoneNo.replace(/[^0-9]/g, ''))

  }

  changePin() {
    // console.log("function called for pin");

    this.addressForm.get('pinCode')?.setValue(this.addressForm.value.pinCode.replace(/[^0-9]/g, ''))
  }


  getTodaySlot() {
    // console.log("get timeslot",this.timeSlot);

    if (this.indexCart == 0) {
      this.todayTimeSlot = this.timeSlot.slice(1)
    }

    if (this.indexCart == 1) {
      this.todayTimeSlot = this.timeSlot.slice(2)
    }

    if (this.indexCart == "All") {
      this.todayTimeSlot = this.timeSlot
    }

    if (this.indexCart == "NA") {
      this.todayTimeSlot = []
    }

    if (this.todayTimeSlot.length > 0) {
      this.todayTimeSlotTF = false;
    } else {
      this.todayTimeSlotTF = false;
    }


    //  console.log("get todayTimeSlot",this.todayTimeSlot);

  }
  calltimeslottapi() {
    this.todayTimeSlot = []
    if (typeof this.storeId == 'string') {
      this.addressService.getTimeSlot(this.storeId).subscribe((res: any) => {
        this.timeSlot = res.data;
        this.todayTimeSlot = res.data
        this.isDisabled();
      })
    } else {
      this.addressService.getTimeSlot(this.storeId.data).subscribe((res: any) => {
        this.timeSlot = res.data;
        this.todayTimeSlot = res.data
        this.isDisabled();
      })
    }
  }


  isDisabled() {
    // console.log('Welcome Anuj', this.data);
    let compareTodayDate = new Date();
    // console.log('compareTodayDate', compareTodayDate, this.todayTimeSlot);
    this.todayTimeSlot.forEach((res: any, index: any) => {
      let times = res.timeSlot.split(' to ');
      // console.log('times', times);
      let responseTime = new Date(this.getFirstDate(times[0]));
      // console.log('responseTime', responseTime);
      responseTime.setMinutes(responseTime.getMinutes() - 30);
      // console.log('modified ', responseTime.toISOString()); // Outputs the modified date
      if (compareTodayDate < responseTime) {
        // console.log(compareTodayDate + ' < ' + responseTime);
        this.todayTimeSlot[index]['isDisabled'] = false;
      } else if (compareTodayDate > responseTime) {
        // console.log(compareTodayDate + ' > ' + responseTime);
        // if(){


        // }else{
        //   this.data[index]['isDisabled'] = true;
        // }
        this.todayTimeSlot[index]['isDisabled'] = true;
      } else {
        this.todayTimeSlot[index]['isDisabled'] = true;
      }
    });

    //11-04-2024 for quick place order
    // console.log("get timeslot with disable",this.todayTimeSlot);
    let availableTimeSlots:any=[]
    this.todayTimeSlot.map((ele:any)=>{
      if(ele.isDisabled == false){
        //today timeslot patch
        availableTimeSlots.push(ele)
      }
    })
   
    
    if(this.defaultSelectionTimeSlot){
      setTimeout(() => {
        if(availableTimeSlots.length > 0){
          //get Today Delivery
          this.getSelectSlot(availableTimeSlots[0])
        }else{
          //get Tomorrow Delivery
          this.getTomorrowD()
          this.getSelectSlot(this.timeSlot[0])
        }
      },2000);
      //15-04-2024 change after 1st load is set as false then user select there own slot
      this.defaultSelectionTimeSlot=false;
      // console.log("after 1st load get value-->",this.defaultSelectionTimeSlot);
    }
    //end 11-04-2024


  }

  getFirstDate(timeString: any) {
    var currentDate = new Date();
    var timeParts = timeString.split(':');
    var hours = parseInt(timeParts[0]);
    var minutes = parseInt(timeParts[1].split(' ')[0]);
    var meridian = timeParts[1].split(' ')[1];
    if (meridian === 'PM' && hours !== 12) {
      hours += 12;
    } else if (meridian === 'AM' && hours === 12) {
      hours = 0;
    }
    currentDate.setHours(hours, minutes, 0, 0);
    return currentDate;
  }


  updateMetaTags() {
    this.titleService.setTitle("Checkout")
    this.meta.updateTag(
      { name: 'description', content: 'checkout' },
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'checkout, checkout fishtokri, fishtokri checkout' },
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Checkout' },
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'checkout' },
    );
  }


  sendWhatsappTemplate(data: any) {
    // console.log("get data whastapp",data);
    //29-04-2024 view product on separate line for whatsapp
    let dataProducts:any = data.products.split(", ")
    let newdataProducts =dataProducts.join('\\n');
    let obj = {
      phone: data.phone,
      name: data.name,
      deliveryDate: data.deliveryDate,
      deliveryTime: data.deliveryTime,
      address: data.address,
      city: data.city,
      products:  newdataProducts,
      price: data.price,
      paymentMethod: data.paymentMethod,
      orderNumber: data.orderNumber 
    }
    // console.log("converted break line get object-->",obj);
    this.service.sendTemplate(obj).subscribe({
      next: (res: any) => {
        console.log(res)
      },
      error: (err: any) => {
        console.log(err)
      }
    })
  }

  //30-04-2024 added dyanamic state list
  getStateAndCities(){
    var headers = new Headers();
    headers.append('X-CSCAPI-KEY', 'Y21qelgyakRacXFBdUF4OEVTWHl5eExFdzNMZDVEWmVtbkZ3QXBBRQ==');

    var requestOptions: any = {
      method: 'GET',
      headers: headers,
      redirect: 'follow',
    };

    fetch('https://api.countrystatecity.in/v1/countries/IN/states', requestOptions)
      .then(response => response.text())
      .then(result => this.statelist=JSON.parse(result)
      )
      .catch(error => 
        console.log('error', error)
        );

        setTimeout(() => {
          // console.log("get state list",this.statelist);
          if (this.statelist.length > 0) {
            this.getCities('Maharashtra');
          } else {
          }
        }, 1500);
  }

  getCities(statecode:any){
      // console.log('get State code', statecode);
      var bac = this.statelist.filter((val: any) => {
        return val.name.includes(statecode);
      });
  
      var headers = new Headers();
      headers.append('X-CSCAPI-KEY', 'Y21qelgyakRacXFBdUF4OEVTWHl5eExFdzNMZDVEWmVtbkZ3QXBBRQ==');
  
      var requestOptions: any = {
        method: 'GET',
        headers: headers,
        redirect: 'follow',
      };
  
      fetch(
        `https://api.countrystatecity.in/v1/countries/IN/states/${bac[0]?.iso2}/cities`,
        requestOptions
      )
        .then(response => response.text())
        .then(result => {
          this.citylist = JSON.parse(result);
          this.citylist.sort((a:any, b:any) => a.name.localeCompare(b.name)); // Sort the citylist alphabetically
          // console.log("get cities",this.citylist);
        })
        .catch(error => console.log('error', error));
  }


  //12-07-2024
  callMainFunction(){
    setTimeout(()=>{
      let calculationObject={
        c_items:this.service.productCartArray(),
        c_redeemPoint:localStorage.getItem("redeemPointChecked") ? localStorage.getItem("redeemPointChecked") : false,
        c_couponApply:localStorage.getItem("appliedCouponCode") ? localStorage.getItem("appliedCouponCode") : null,
        c_userId:localStorage.getItem("userId"),
        c_storeId:localStorage.getItem('storId')
      }
      this.service.getCalculationAPI(calculationObject)
    },500)
  }

}
