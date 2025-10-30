import { Component, OnDestroy, OnInit, } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
@Component({
    selector: 'app-privacy-policy',
    templateUrl: './privacy-policy.component.html',
    styleUrls: ['./privacy-policy.component.scss'],
    standalone: false
})
export class PrivacyPolicyComponent implements OnInit, OnDestroy{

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
    this.titleService.setTitle("Privacy Policy")
    this.meta.updateTag(
      { name: 'description', content: 'privacy policy' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'privacy policy, privacy policy fishtokri, fishtokri privacy policy' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Privacy Policy' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'privacy' }, 
    );
  }



}
