import { Injectable } from '@angular/core';
import { getAnalytics, logEvent } from "firebase/analytics";
@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private analytics = getAnalytics();
  constructor() { }

  logAnalyticsEvent(eventTitle: any) {
    logEvent(this.analytics, eventTitle);
  }
}
