import { Component, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-terms-and-conditions',
  templateUrl: './terms-and-conditions.component.html',
  styleUrls: ['./terms-and-conditions.component.scss']
})
export class TermsAndConditionsComponent implements OnInit{

  constructor(private meta: Meta,private readonly titleService: Title){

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
