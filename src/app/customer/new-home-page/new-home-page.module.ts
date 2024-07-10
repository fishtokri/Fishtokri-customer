import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { NewHomePageRoutingModule } from './new-home-page-routing.module';
import { NewHomePageComponent } from './new-home-page.component';
import { CustomerRoutingModule } from '../customer-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { ToastrModule } from 'ngx-toastr';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgxStarRatingModule } from 'ngx-star-rating';
import { HeaderComponent } from '../shared-components/header/header.component';
import { FooterComponent } from '../shared-components/footer/footer.component';
import { ProductCardComponent } from '../components/product-card/product-card.component';
import { AuthService } from '../services/auth.service';
import { RoundUpPipe } from '../services/round-up.pipe';

@NgModule({
  declarations: [
    NewHomePageComponent,
    HeaderComponent,
    FooterComponent,
    ProductCardComponent,
    RoundUpPipe
  ],
  imports: [
    CommonModule,
    NewHomePageRoutingModule,
    CustomerRoutingModule,
    ReactiveFormsModule,
    CarouselModule,
    ToastrModule.forRoot(),
    HttpClientModule,
    FormsModule,
    NgxStarRatingModule,
  ],
  exports:[
    HeaderComponent,
    FooterComponent,
    ProductCardComponent,
    RoundUpPipe
  ],
  providers: [
    HeaderComponent,
    FooterComponent,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthService,
      multi: true,
  },
  ]
})
export class NewHomePageModule { }
