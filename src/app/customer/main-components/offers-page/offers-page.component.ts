import { Component, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-offers-page',
    templateUrl: './offers-page.component.html',
    styleUrls: ['./offers-page.component.scss'],
    standalone: false
})
export class OffersPageComponent implements OnInit{

  constructor(private meta: Meta, private readonly titleService: Title){

  }

 ngOnInit(): void {
  this.updateMetaTags()
 }

 someValue : any= ["some value"];


 updateMetaTags(){
  this.titleService.setTitle("Offers")
  this.meta.updateTag(
    { name: 'description', content: 'offers' }, 
  );
  this.meta.updateTag(
    { name: 'keywords', content: 'offers, offers fishtokri, fishtokri offers' }, 
  );
  this.meta.updateTag(
    { property: 'og:title', content: 'Offers' }, 
  );
  this.meta.updateTag(
    { property: 'og:determiner', content: 'offers' }, 
  );
}

}
