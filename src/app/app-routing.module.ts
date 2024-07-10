import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {path:'',loadChildren:()=> import('./customer/new-home-page/new-home-page.module').then(m=>m.NewHomePageModule)},
  {path:'home',loadChildren:()=> import('./customer/new-home-page/new-home-page.module').then(m=>m.NewHomePageModule)},
  // { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: '', loadChildren: () => import('./customer/customer.module').then(m => m.CustomerModule) }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    initialNavigation: 'enabledBlocking'
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }