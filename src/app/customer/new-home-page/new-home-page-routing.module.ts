import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NewHomePageComponent } from './new-home-page.component';

const routes: Routes = [
  { path: '', component: NewHomePageComponent },
  { path: 'home', component: NewHomePageComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NewHomePageRoutingModule { }
