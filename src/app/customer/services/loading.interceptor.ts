import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoaderService } from './loader.service';
import { environment } from 'src/environments/environment.development';
@Injectable()
export class LoadingInterceptor implements HttpInterceptor {

  private totalRequests = 0;
  baseUrl=environment.apiUrl

  constructor(
    private loadingService: LoaderService
  ) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {

    if (request.url.includes('/api/app/product/search-bar-for-products') || request.url.includes(`${this.baseUrl}/api/app/coupon-master/validate-coupon`)) {
      return next.handle(request);
    }

    this.totalRequests++;

    if (request.url.includes(this.baseUrl)) {
      this.loadingService.setLoading(true);
    }

    return next.handle(request).pipe(
      finalize(() => {

        this.totalRequests--;
        if (this.totalRequests == 0) {
          this.loadingService.setLoading(false);
        }
      })
    );
  }

}
