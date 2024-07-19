import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { ProductCartService } from '../../services/product-cart.service';
export const commonGuard: CanActivateFn = (route, state) => {
  const productCartService = inject(ProductCartService);
  let userId=productCartService.decryptUserIdLocalStorage();
  
  
  const router=inject(Router) 
   
      if(userId){
        return true
      }
      else{
        router.navigate([''])
        return false
      }
};
