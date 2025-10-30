import { Component, OnDestroy, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
@Component({
    selector: 'app-blog-page',
    templateUrl: './blog-page.component.html',
    styleUrls: ['./blog-page.component.scss'],
    standalone: false
})
export class BlogPageComponent implements OnInit, OnDestroy{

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
