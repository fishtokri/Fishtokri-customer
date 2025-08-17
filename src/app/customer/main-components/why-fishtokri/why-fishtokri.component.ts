import { Component, OnDestroy, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
@Component({
    selector: 'app-why-fishtokri',
    templateUrl: './why-fishtokri.component.html',
    styleUrls: ['./why-fishtokri.component.scss'],
    standalone: false
})
export class WhyFishtokriComponent implements OnInit, OnDestroy{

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
    this.titleService.setTitle("Why Fishtokri")
    this.meta.updateTag(
      { name: 'description', content: 'why fishtokri' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'why fishtokri, fishtokri specifications, specifications' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Why Fishtokri' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'why' }, 
    );
  }

}
