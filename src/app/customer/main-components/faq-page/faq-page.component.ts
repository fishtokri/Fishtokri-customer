import { Component, OnDestroy, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
@Component({
    selector: 'app-faq-page',
    templateUrl: './faq-page.component.html',
    styleUrls: ['./faq-page.component.scss'],
    standalone: false
})
export class FaqPageComponent implements OnInit,OnDestroy{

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
    this.titleService.setTitle("FAQ")
    this.meta.updateTag(
      { name: 'description', content: 'faq' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'faq fishtokri, about faq, faq' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'FAQ' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'faq' }, 
    );
  }

}
