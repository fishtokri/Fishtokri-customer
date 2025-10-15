import { NgModule } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { CustomerRoutingModule } from './customer-routing.module';
import { CategoriesComponent } from './components/categories/categories.component';
import { SellerComponent } from './components/seller/seller.component';
import { OffersComponent } from './components/offers/offers.component';
import { ProductComponent } from './components/product/product.component';
import { RecommendationsComponent } from './components/recommendations/recommendations.component';
import { CategoriesListComponent } from './components/categories-list/categories-list.component';
import { ContactUsComponent } from './main-components/contact-us/contact-us.component';
import { CheckoutComponent } from './main-components/checkout/checkout.component';
import { FishJourneyComponent } from './components/fish-journey/fish-journey.component';
import { BannerSliderComponent } from './components/banner-slider/banner-slider.component';
import { HeaderCategoryComponent } from './components/header-category/header-category.component';
import { HeaderComponent } from './shared-components/header/header.component';
import { FooterComponent } from './shared-components/footer/footer.component';
import { CustomerComponent } from './customer.component';
import { HomePageComponent } from './main-components/home-page/home-page.component';
import { ProductCardComponent } from './components/product-card/product-card.component';
import { CategoryPageComponent } from './main-components/category-page/category-page.component';
import { ProductPageComponent } from './main-components/product-page/product-page.component';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { DashboardPageComponent } from './main-components/dashboard-page/dashboard-page.component';
import { OrderTrackingPageComponent } from './main-components/order-tracking-page/order-tracking-page.component';
import { FaqPageComponent } from './main-components/faq-page/faq-page.component';
import { AboutUsComponent } from './main-components/about-us/about-us.component';
import { NotFoundPageComponent } from './main-components/not-found-page/not-found-page.component';
import { BlogPageComponent } from './main-components/blog-page/blog-page.component';
import { SearchPageComponent } from './main-components/search-page/search-page.component';
import lottie from 'lottie-web';
import { defineElement } from 'lord-icon-element';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthService } from './services/auth.service';
import { OrderSuccessPageComponent } from './main-components/order-success-page/order-success-page.component';
import { ToastrModule } from 'ngx-toastr';
import { StarRatingModule } from 'angular-star-rating';
import { InvoiceComponent } from './components/invoice/invoice.component';
import { OffersPageComponent } from './main-components/offers-page/offers-page.component';
import { LoyaltyProgramPageComponent } from './main-components/loyalty-program-page/loyalty-program-page.component';
import { PrivacyPolicyComponent } from './main-components/privacy-policy/privacy-policy.component';
import { TermsAndConditionsComponent } from './main-components/terms-and-conditions/terms-and-conditions.component';
import { WhyFishtokriComponent } from './main-components/why-fishtokri/why-fishtokri.component';
import { FssaiCertificateComponent } from './main-components/fssai-certificate/fssai-certificate.component';
// import { RoundUpPipe } from './services/round-up.pipe';
import { NewHomePageModule } from './new-home-page/new-home-page.module';
import { ZipCodePopupComponent } from './components/zip-code-popup/zip-code-popup.component';
@NgModule({
  declarations: [
    CategoriesComponent,
    SellerComponent,
    OffersComponent,
    ProductComponent,
    RecommendationsComponent,
    CategoriesListComponent,
    ContactUsComponent,
    CheckoutComponent,
    FishJourneyComponent,
    BannerSliderComponent,
    HeaderCategoryComponent,
    // HeaderComponent,
    // FooterComponent,
    CustomerComponent,
    HomePageComponent,
    // ProductCardComponent,
    CategoryPageComponent,
    ProductPageComponent,
    DashboardPageComponent,
    OrderTrackingPageComponent,
    FaqPageComponent,
    AboutUsComponent,
    NotFoundPageComponent,
    BlogPageComponent,
    SearchPageComponent,
    OrderSuccessPageComponent,
    InvoiceComponent,
    OffersPageComponent,
    LoyaltyProgramPageComponent,
    PrivacyPolicyComponent,
    TermsAndConditionsComponent,
    WhyFishtokriComponent,
    FssaiCertificateComponent,
    ZipCodePopupComponent,
    // RoundUpPipe,
  ],
  imports: [
    CommonModule,
    CustomerRoutingModule,
    ReactiveFormsModule,
    CarouselModule,
    ToastrModule.forRoot(),
    HttpClientModule,
    FormsModule,
    StarRatingModule,
    NewHomePageModule
  ],
  exports: [
    // HeaderComponent,
    // FooterComponent
  ],
  providers: [
    // HeaderComponent,
    // FooterComponent,
    DecimalPipe,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthService,
      multi: true,
    },
  ]
})
export class CustomerModule { }
