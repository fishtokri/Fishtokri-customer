import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerComponent } from './customer.component';
import { HomePageComponent } from './main-components/home-page/home-page.component';
import { CategoryPageComponent } from './main-components/category-page/category-page.component';
import { ContactUsComponent } from './main-components/contact-us/contact-us.component';
import { ProductPageComponent } from './main-components/product-page/product-page.component';
import { DashboardPageComponent } from './main-components/dashboard-page/dashboard-page.component';
import { OrderTrackingPageComponent } from './main-components/order-tracking-page/order-tracking-page.component';

import { CheckoutComponent } from './main-components/checkout/checkout.component';
import { AboutUsComponent } from './main-components/about-us/about-us.component';
import { FaqPageComponent } from './main-components/faq-page/faq-page.component';
import { NotFoundPageComponent } from './main-components/not-found-page/not-found-page.component';
import { BlogPageComponent } from './main-components/blog-page/blog-page.component';
import { SearchPageComponent } from './main-components/search-page/search-page.component';
import { OrderSuccessPageComponent } from './main-components/order-success-page/order-success-page.component';
import { InvoiceComponent } from './components/invoice/invoice.component';
import { OffersPageComponent } from './main-components/offers-page/offers-page.component';
import { LoyaltyProgramPageComponent } from './main-components/loyalty-program-page/loyalty-program-page.component';
import { commonGuard } from './shared-components/helpers/common.guard';
import { cartGuard } from './shared-components/helpers/cart.guard';
import { PrivacyPolicyComponent } from './main-components/privacy-policy/privacy-policy.component';
import { TermsAndConditionsComponent } from './main-components/terms-and-conditions/terms-and-conditions.component';
import { WhyFishtokriComponent } from './main-components/why-fishtokri/why-fishtokri.component';
import { FssaiCertificateComponent } from './main-components/fssai-certificate/fssai-certificate.component';
import { NewHomePageModule } from './new-home-page/new-home-page.module';
const routes: Routes = [
  // { path: '', component: HomePageComponent },
  // { path: 'home', component: HomePageComponent },
  { path: 'contact-us', component: ContactUsComponent },
  { path: 'product', component: ProductPageComponent },
  { path: 'category', component: CategoryPageComponent },
  { path: 'dashboard', canActivate: [commonGuard], component: DashboardPageComponent },
  { path: 'tracking', canActivate: [commonGuard], component: OrderTrackingPageComponent },
  { path: 'order-success', canActivate: [commonGuard], component: OrderSuccessPageComponent },
  { path: 'checkout', canActivate: [commonGuard, cartGuard], component: CheckoutComponent },
  { path: 'about-us', component: AboutUsComponent },
  { path: 'faq', component: FaqPageComponent },
  { path: 'blog', component: BlogPageComponent },
  { path: 'privacy-policy', component: PrivacyPolicyComponent },
  { path: 'terms-and-conditions', component: TermsAndConditionsComponent },
  { path: 'why-fishtokri', component: WhyFishtokriComponent },
  { path: 'fssai-certificate', component: FssaiCertificateComponent },
  { path: 'search', component: SearchPageComponent },
  { path: 'invoice', canActivate: [commonGuard], component: InvoiceComponent },
  // { path: 'offers',canActivate:[commonGuard], component: OffersPageComponent },
  // { path: 'loyalty-program',canActivate:[commonGuard], component: LoyaltyProgramPageComponent },
  { path: '**', component: NotFoundPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CustomerRoutingModule { }
