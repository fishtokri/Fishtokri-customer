import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpHeaders
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class SecurityInterceptor implements HttpInterceptor {

  constructor() { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    let authReq = request;

    // const httpOptions = new HttpHeaders({
    //   "X-Frame-Options": "SAMEORIGIN",
    //   "X-Content-Type-Options": "max-age=31536000",
    // });

    // // authReq = request.clone({ headers: httpOptions });
    // authReq = request.clone({
    //   setHeaders: {
    //     "Permissions-Policy": "camera=*,geolocation=*,microphone=*,autoplay=*,fullscreen=*,picture-in-picture=*,sync-xhr=*,encrypted-media=*,oversized-images=*",
    //     "Strict-Transport-Security": "max-age=31536000; includeSubdomains",
    //     "X-Frame-Options": "SAMEORIGIN",
    //     "X-Content-Type-Options": "nosniff",
    //     "X-Xss-Protection": "1; mode=block",
    //     "Content-Security-Policy": "script-src https: 'unsafe-inline' 'unsafe-eval';style-src https: 'unsafe-inline' 'unsafe-eval';img-src https: data:;font-src https: data:;"
    //   }
    // });
    return next.handle(authReq);
  }
}
