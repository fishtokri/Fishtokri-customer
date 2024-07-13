import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const commonGuard: CanActivateFn = (route, state) => {
  let userId=localStorage.getItem('userId');
  // console.log(userId,"Token in Guard");
  
  
  const router=inject(Router) 
   
      if(userId){
        // console.log("Authguards Applied Sucessfully");
        return true
      }
      else{
        router.navigate([''])
        return false
      }
};
