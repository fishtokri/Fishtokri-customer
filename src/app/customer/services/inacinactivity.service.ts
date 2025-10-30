import { Injectable, NgZone } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class InacinactivityService {
  private inactivityTimeLimit: number = 900000; // 15 minutes in milliseconds
  private inactivityTimer: any;
  private lastActivityTime: number = Date.now();

  constructor(private ngZone: NgZone) {
    this.resetInactivityTimer();
    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.ngZone.runOutsideAngular(() => {
      document.addEventListener('mousemove', () => this.resetInactivityTimer());
      document.addEventListener('keydown', () => this.resetInactivityTimer());
      document.addEventListener('click', () => this.resetInactivityTimer());
      document.addEventListener('scroll', () => this.resetInactivityTimer());
    });
  }

  private resetInactivityTimer() {
    this.lastActivityTime = Date.now();

    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
    }

    this.ngZone.runOutsideAngular(() => {
      this.inactivityTimer = setTimeout(() => {
        this.logInactiveTime();
        this.refreshPage();
      }, this.inactivityTimeLimit);
    });
  }

  private logInactiveTime() {
    const currentTime = Date.now();
    const inactiveTime = currentTime - this.lastActivityTime;
    console.log(`Inactive for: ${inactiveTime} milliseconds`);
  }

  private refreshPage() {
    location.reload();
  }
}
