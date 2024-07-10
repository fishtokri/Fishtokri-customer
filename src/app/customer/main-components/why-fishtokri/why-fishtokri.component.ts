import { Component, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
@Component({
  selector: 'app-why-fishtokri',
  templateUrl: './why-fishtokri.component.html',
  styleUrls: ['./why-fishtokri.component.scss']
})
export class WhyFishtokriComponent implements OnInit{

  constructor(private meta: Meta,private readonly titleService: Title){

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
