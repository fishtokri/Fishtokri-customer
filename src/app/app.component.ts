import { Component, OnInit } from '@angular/core';
// import { InacinactivityService } from './customer/services/inacinactivity.service';
import { environment } from 'src/environments/environment';
import { getMessaging, getToken, onMessage } from "firebase/messaging";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  message: any = null;
  //private inactivityService: InacinactivityService
  constructor() {
    this.requestPermission();
    this.listen();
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

  requestPermission() {
    const messaging = getMessaging();
    getToken(messaging, 
     { vapidKey: environment.firebase.vapidKey}).then(
       (currentToken) => {
         if (currentToken) {
           console.log("Hurraaa!!! we got the Device token.....");
           console.log(currentToken);
         } else {
           console.log('No registration Device token available. Request permission to generate one.');
         }
     }).catch((err) => {
        console.log('An Device error occurred while retrieving token. ', err);
    });
  }

  listen() {
    const messaging = getMessaging();
    onMessage(messaging, (payload) => {
      console.log('Message received. ', payload);
      this.message=payload;
    });
  }

}
