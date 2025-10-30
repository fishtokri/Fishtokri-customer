import { Component, OnDestroy, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
@Component({
    selector: 'app-terms-and-conditions',
    templateUrl: './terms-and-conditions.component.html',
    styleUrls: ['./terms-and-conditions.component.scss'],
    standalone: false
})
export class TermsAndConditionsComponent implements OnInit,OnDestroy{

  constructor(private meta: Meta,private readonly titleService: Title,private router:Router){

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
   
  }


  updateMetaTags(){
    this.titleService.setTitle("Terms & Conditions")
    this.meta.updateTag(
      { name: 'description', content: 'terms and conditions' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'terms and conditions, terms and conditions fishtokri, fishtokri terms and conditions' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Terms and Conditions' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'terms' }, 
    );
  }

}
