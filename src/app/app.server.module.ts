import { NgModule } from '@angular/core';
import { ServerModule } from '@angular/platform-server';

import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { SecurityInterceptor } from './_core/_interceptors/security.interceptor';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

@NgModule({
  imports: [
    AppModule,
    ServerModule,
  ],
  bootstrap: [AppComponent],
  providers:[ { provide: HTTP_INTERCEPTORS, useClass: SecurityInterceptor, multi: true },]
})
export class AppServerModule {}
