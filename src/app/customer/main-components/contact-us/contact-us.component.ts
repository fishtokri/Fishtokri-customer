import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl,FormBuilder, FormControl, FormGroup,Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { GlobalService } from '../../services/global.service';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { ProductCartService } from '../../services/product-cart.service';
import { Router } from '@angular/router';
@Component({
    selector: 'app-contact-us',
    templateUrl: './contact-us.component.html',
    styleUrls: ['./contact-us.component.scss'],
    standalone: false
})
export class ContactUsComponent implements OnInit,OnDestroy{
  contactUsForm!: FormGroup;


  constructor(private formBuilder: FormBuilder,private toastr: ToastrService,private globalservice:GlobalService,private meta: Meta, private readonly titleService: Title
    ,private cartService:ProductCartService,private router:Router
  ){

  }
  ngOnDestroy(): void {
    let getPincode=localStorage.getItem('pinCode')
    if(getPincode == null || getPincode === "" || getPincode === undefined){
      this.router.navigateByUrl("/")
      location.reload()
    }
  }

  ngOnInit(): void {
    this.updateMetaTags()

    this.contactUsForm = this.formBuilder.group({
      firstname: new FormControl('',Validators.required),
      lastname: new FormControl('',Validators.required),
      email: new FormControl('',[Validators.required,Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$")]),
      phonenumber: new FormControl('',[Validators.required,Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$")]),
      message: new FormControl('',Validators.required)
      
    });
  }
  

  onSubmit(){
    if (this.contactUsForm.valid) {
      // console.log("get form value",this.contactUsForm.value);
      const data={
        UserId:this.cartService.getUserIdLocalStorage(),
        firstName:this.contactUsForm.value.firstname,
        lastName:this.contactUsForm.value.lastname,
        message:this.contactUsForm.value.message,
        contactNumber:String(this.contactUsForm.value.phonenumber),
        emailID:this.contactUsForm.value.email
      }
      // console.log("get data",data);
      
      this.globalservice.addContactUs(data).subscribe((res:any)=>{
        if(res){
          this.contactUsForm.reset()
          this.toastr.success("Fishtokri contact you soon!")
        }else{
          this.toastr.error("Contact us form not submited, please try later")
        }
        
      },
      (error: any) => {
        if (error.status === 500 || error.error.message === "ModelState is not valid! See ValidationErrors for details.") {
          this.toastr.error("Contact us form not submitted due to login creadentials. Please check your you are logged in.");
        } else {
          this.toastr.error("An error occurred. Please try again later.");
        }
      }
    )
     
     

    }else{
      // console.log("get invalid form");
      this.toastr.warning("Contact us form data not valid")
      return this.contactUsForm.markAllAsTouched();
    }
    
  }


  
  updateMetaTags(){
    this.titleService.setTitle("Contact Us")
    this.meta.updateTag(
      { name: 'description', content: 'contact us' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'contact us fishtokri, contact us, fishtokri contact us' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Contact Us' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'contact' }, 
    );
  }

}
