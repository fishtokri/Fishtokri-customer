import { Component, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-not-found-page',
    templateUrl: './not-found-page.component.html',
    styleUrls: ['./not-found-page.component.scss'],
    standalone: false
})
export class NotFoundPageComponent implements OnInit{
  constructor(private meta: Meta, private readonly titleService: Title){

  }

  ngOnInit(): void {
    this.updateMetaTags()
  }

  updateMetaTags(){
    this.titleService.setTitle("Not Found")
    this.meta.updateTag(
      { name: 'description', content: 'not found' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'not found, not found fishtokri, fishtokri not found' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Not Found' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'not' }, 
    );
  }

}
