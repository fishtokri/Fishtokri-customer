import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import * as CryptoJS from 'crypto-js';

export const cartGuard: CanActivateFn = (route, state) => {

  // let cartItem = JSON.parse(localStorage.getItem("productCart") || '')

  let localData = localStorage.getItem("productCart") || '';
  const decryptedBytes = CryptoJS.AES.decrypt(localData, "Password@12345#")
  let data = decryptedBytes.toString(CryptoJS.enc.Utf8);
  let cartItem = JSON.parse(data)

  const router = inject(Router)

  if (cartItem.length > 0) {
    return true
  }
  else {
    router.navigate([''])
    return false
  }
};
