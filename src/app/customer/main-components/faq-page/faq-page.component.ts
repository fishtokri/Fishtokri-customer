import { Component, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-faq-page',
  templateUrl: './faq-page.component.html',
  styleUrls: ['./faq-page.component.scss']
})
export class FaqPageComponent implements OnInit{

  constructor(private meta: Meta,private readonly titleService: Title){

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
