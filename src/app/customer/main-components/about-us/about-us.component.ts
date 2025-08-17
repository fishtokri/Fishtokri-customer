import { Component, OnDestroy, OnInit } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { Meta } from '@angular/platform-browser';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
@Component({
    selector: 'app-about-us',
    templateUrl: './about-us.component.html',
    styleUrls: ['./about-us.component.scss'],
    standalone: false
})
export class AboutUsComponent implements OnInit,OnDestroy{
  showMoreStates: boolean[] = []; 

  showMoreStatesTeam: boolean[] = []; 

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
    this.titleService.setTitle("About Us")
    this.meta.updateTag(
      { name: 'description', content: 'about us' }, 
    );
    this.meta.updateTag(
      { name: 'keywords', content: 'about fishtokri, about us, fishtokri' }, 
    );
    this.meta.updateTag(
      { property: 'og:title', content: 'About Us' }, 
    );
    this.meta.updateTag(
      { property: 'og:determiner', content: 'about' }, 
    );
  }

  customOption: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    center : true,
    autoWidth : true,
    smartSpeed : 1200,
    margin : 15,
    navSpeed: 800,
    navText: ['', ''],
    autoplay: true,      
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 1
      },
      740: {
        items: 2
      },
      940: {
        items: 2.8
      },
      1024: {
        items: 3.8
      }
    },
    nav: false
  }



  slides = [
    { id: 1, img: "https://dummyimage.com/350x150/423b42/fff",name:'Jyoti Pokhare',review:'I have been ordering from fishtokri for a long time now and indeed its the best place to buy fresh fish. They have a wide variety of fish and the quality is top notch. Absolute fan of how the fish is cut and neatly packed. Love fishtokri.' },
    { id: 2, img: "https://dummyimage.com/350x150/2a2b7a/fff",name:'Yuwaraj Gurjar',review:'Fish Tokri is always super prompt to help and in delivery. Their fishes are always very fresh and clean. You can simply pour them directly in the pan for cooking. I have ordering with them since last 3/4 years and recommended to many friends and relatives and each one is happy with their services.' },
    { id: 3, img: "https://dummyimage.com/350x150/1a2b7a/fff",name:'Rashmi Nair', review:'I have been ordering from Fishtokri from last 7 years. They have always delivered fresh, cut & cleaned fish as per ones requirement. The packaging & the punctuality is highly commendable. I would always recommend Fishtokri to anyone.'},
    { id: 4, img: "https://dummyimage.com/350x150/7a2b7a/fff",name:'Sanjiv Kumar',review:'Fishtokri was refered to me by my mother in law after I moved to mumbai 6months back. Quality of fishes delivered are indeed best & ready to cook directly. Apart from quality fishes, the response & customer handling is exceptional.' },
    { id: 5, img: "https://dummyimage.com/350x150/9a2b7a/fff",name:'Biraja Tripathy',review:'I have tried so many fish delivery options. But Fishtokri stands out. Every time I have got fresh fish and I have ordered on weekdays as well as weekends. The price is surprisingly reasonable. Most online options charge a hefty premium.' },
   
  ];


  slidesTeam = [
    { id: 1, img: "../assets/images/team/shridhar.jpg",name:'Shridhar Shende',reviewHeader:'Visionary behind Fishtokri',review:'Shridhar Shende is the visionary behind Fishtokri. Despite being a pure vegetarian, he empathized with the challenges fish lovers face, from visiting the market to cleaning fish at home. As an IT engineer, he drives the tech and automation behind Fishtokri, ensuring a seamless experience for customers. Known for his calm demeanor and forward-thinking approach, Shridhar is the backbone of the company’s technological advancements.' },
    { id: 2, img: "../assets/images/team/pankaj.jpg",name:'Pankaj Adsule',reviewHeader:'Co-founder of Fishtokri',review:'Pankaj Adsule, co-founder of Fishtokri, is the driving force behind transforming Shridhar’s idea into a thriving business. He oversees daily operations, including procurement, processing, and delivery, ensuring everything runs smoothly. An engineer by qualification and a passionate seafood lover born and raised in Thane, Pankaj is also the familiar voice that customers hear when they reach out. His expertise in execution makes him the backbone of Fishtokris day-to-day success.' },
    { id: 3, img: "../assets/images/team/sureshpatil.jpg",name:'Suresh Patil',reviewHeader:'Third Pillar of Fishtokri', review:'Suresh Patil is the third pillar of Fishtokri, bringing 28 years of experience in fish retailing and wholesaling. A proud member of the Koli community, known for their deep-rooted tradition in fishing, Suresh has an unmatched eye for fresh fish. He oversees the early morning fish hauls from various Mumbai docks and leverages his wide network across fishing ports in India. His expertise ensures that Fishtokri delivers the freshest seafood every day.'},
  ];


  review(reviewString:any,maxlength:any,index:any){
    if (this.showMoreStates[index]) {
      return reviewString;  
    } else if (reviewString.length > maxlength) {
      return reviewString.substring(0, maxlength) + '...'; 
    } else {
      return reviewString;
    }
  }

  toggleShowMore(index: number) {
    this.showMoreStates[index] = !this.showMoreStates[index]; 
  }

  reviewTeam(reviewString:any,maxlength:any,index:any){
    if (this.showMoreStatesTeam[index]) {
      return reviewString;  
    } else if (reviewString.length > maxlength) {
      return reviewString.substring(0, maxlength) + '...'; 
    } else {
      return reviewString;
    }
  }

  toggleShowMoreTeam(index: number) {
    this.showMoreStatesTeam[index] = !this.showMoreStatesTeam[index]; 
  }

}
