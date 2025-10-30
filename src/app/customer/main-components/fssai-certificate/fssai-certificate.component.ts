import { Component, OnDestroy, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
@Component({
    selector: 'app-fssai-certificate',
    templateUrl: './fssai-certificate.component.html',
    styleUrls: ['./fssai-certificate.component.scss'],
    standalone: false
})
export class FssaiCertificateComponent implements OnInit,OnDestroy{

  constructor(private meta: Meta, private readonly titleService: Title,private router:Router){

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
