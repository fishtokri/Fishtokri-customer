import { Component, OnInit } from '@angular/core';
import { InacinactivityService } from './customer/services/inacinactivity.service';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit{

  constructor(private inactivityService: InacinactivityService){

  }

  ngOnInit(): void {
    
  }
  title = 'Fish-Tokri';

  onActivate() {
 
    window.scroll({ 
            top: 0, 
            left: 0, 
            behavior: 'smooth' 
     });
 }

}
