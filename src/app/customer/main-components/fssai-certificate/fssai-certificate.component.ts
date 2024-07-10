import { Component, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-fssai-certificate',
  templateUrl: './fssai-certificate.component.html',
  styleUrls: ['./fssai-certificate.component.scss']
})
export class FssaiCertificateComponent implements OnInit{

  constructor(private meta: Meta, private readonly titleService: Title){

  }

  ngOnInit(): void {
    this.updateMetaTags()
  }

  updateMetaTags(){
    this.titleService.setTitle("FSSAI Certificate")
    this.meta.updateTag(
      { name: 'description', content: 'fssai certificate' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'fssai certificate, fssai certificate fishtokri, fishtokri fssai certificate' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'FSSAI Certificate' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'fssai' }, 
    );
  }

}
