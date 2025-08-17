import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const cartGuard: CanActivateFn = (route, state) => {

  // let cartItem = JSON.parse(localStorage.getItem("productCart") || '')

  let localData = localStorage.getItem("productCart") || '[]';
  let cartItem = JSON.parse(localData);

  const router = inject(Router)

  if (cartItem.length > 0) {
    return true
  }
  else {
    router.navigate([''])
    return false
  }
};
