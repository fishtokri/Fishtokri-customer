import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent implements OnInit {
  
  
  constructor() {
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
