import { Component, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-blog-page',
  templateUrl: './blog-page.component.html',
  styleUrls: ['./blog-page.component.scss']
})
export class BlogPageComponent implements OnInit{

  constructor(private meta: Meta,private readonly titleService: Title){

  }

  ngOnInit(): void {
    this.updateMetaTags()
  }

  updateMetaTags(){
    this.titleService.setTitle("Blog")
    this.meta.updateTag(
      { name: 'description', content: 'blog' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'blog fishtokri, blog, fishtokri blog' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'Blog' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'blog' }, 
    );
  }

}
