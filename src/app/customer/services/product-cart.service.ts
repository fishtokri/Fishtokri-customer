import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ProductCartService {
  orderSuccessData: any = signal(null);
  localStorageCheck: any = [];
  cartItem = new BehaviorSubject<any>(this.localStorageCheck);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Initialize localStorage-dependent properties safely for SSR
    if (isPlatformBrowser(this.platformId)) {
      this.orderSuccessData.set(localStorage.getItem("orderData"));
      this.localStorageCheck = localStorage.getItem("cartItem") ? JSON.parse(localStorage.getItem('cartItem') || '') : [];
      if (!localStorage.getItem("cartItem")) {
        localStorage.setItem("cartItem", "[]");
      }
      this.cartItem.next(this.localStorageCheck);
    }
  }

  // Helper methods for safe localStorage access
  private getLocalStorageItem(key: string): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(key);
    }
    return null;
  }

  private setLocalStorageItem(key: string, value: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(key, value);
    }
  }

  private removeLocalStorageItem(key: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(key);
    }
  }

  // productCartData = localStorage.getItem("productCart") ? JSON.parse(localStorage.getItem('productCart') || '') : localStorage.setItem("productCart", "[]")
  productCartData = this.getLocalStorage()
  // productCartData = this.getLocalStorage()
  productCart = new BehaviorSubject<any>(this.productCartData);

  updateArray(newArray: string[]) {
    this.cartItem.next(newArray);
  }

  getArray(): string[] {
    return this.cartItem.getValue();
  }

  setOrderData() {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
    let productsdata = this.getLocalStorage()
    this.setLocalStorageItem("orderData", JSON.stringify(productsdata))
    this.orderSuccessData.set(JSON.stringify(productsdata))
  }

  getOrderData() {
    return this.orderSuccessData()
  }

  orderSuccess() {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
    let productsdata = this.getLocalStorage();
    if (productsdata) {
      let array: any = []
      // localStorage.setItem("productCart", JSON.stringify(array))
      this.setLocalStorage(array)
      this.productCart.next(array)
    }
  }

  ProductCount(data: any, count: any) {
    let cartData = this.getLocalStorageItem("cartItem");
    let productsdata = cartData ? JSON.parse(cartData) : null;
    if (productsdata) {
      let array = productsdata.map((res: any) => {
        if (res.id == data) {
          return { id: res.id, count: count }
        } else {
          return res
        }
      })
      this.setLocalStorageItem("cartItem", JSON.stringify(array))
      this.cartItem.next(array)
    } else {
      this.setLocalStorageItem("cartItem", JSON.stringify([{ id: data, count: 1 }]))
      this.cartItem.next([{ id: data, count: 1 }])
    }
  }

  removeProduct(id: any) {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
    let productsdata = this.getLocalStorage()
    if (productsdata) {
      let array = productsdata.map((res: any) => {
        if (res.productId == id) {
          return { ...res, count: 0 }
        } else {
          return res
        }
      })

      // localStorage.setItem("productCart", JSON.stringify(array))
      this.setLocalStorage(array)
      this.productCart.next(array)

      let array2 = productsdata.map((res: any) => {
        if (res.productId == id) {
          return false
        } else {
          return res
        }
      })

      array2 = array2.filter((elem: any) => {
        return elem !== false
      })

      // localStorage.setItem("productCart", JSON.stringify(array2))
      this.setLocalStorage(array2)
      this.productCart.next(array2)
    }
  }

  addProduct(data: any) {
    this.productCart.next(data)
    // let localProductCart = JSON.parse(localStorage.getItem("productCart") || '')
    let localProductCart = this.getLocalStorage()
    if (localProductCart) {
      localProductCart.push(data)
    }
  }

  increaseProductCount(id: any, count: any) {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')

    if (count > 10) {
      alert("For bulk order call us on +91 9220200100")
    } else if(count <= 10){
      let productsdata = this.getLocalStorage()
      if (productsdata) {
        let array = productsdata.map((res: any) => {
          if (res.productId == id) {
            return { ...res, count: count }
          } else {
            return res
          }
        })
        // localStorage.setItem("productCart", JSON.stringify(array))
        this.setLocalStorage(array)

        this.productCart.next(array)
      } else {
        // localStorage.setItem("productCart", JSON.stringify([]))
        this.setLocalStorage('[]')
      }
    }
  }

  decrementProductCount(id: any, count: any) {
    if (count >= 1) {
      // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
      let productsdata = this.getLocalStorage()
      if (productsdata) {
        let array = productsdata.map((res: any) => {
          if (res.productId == id) {
            return { ...res, count: count }
          } else {
            return res
          }
        })
        // localStorage.setItem("productCart", JSON.stringify(array))
        this.setLocalStorage(array)
        this.productCart.next(array)
      } else {
        // localStorage.setItem("productCart", JSON.stringify([]))
        this.setLocalStorage('[]')
      }
    } else if (count <= 0) {
      // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
      let productsdata = this.getLocalStorage()
      if (productsdata) {
        let array = productsdata.map((res: any) => {
          if (res.productId == id) {
            return { ...res, count: 0 }
          } else {
            return res
          }
        })

        // localStorage.setItem("productCart", JSON.stringify(array))
        this.setLocalStorage(array)
        this.productCart.next(array)

        let array2 = productsdata.map((res: any) => {
          if (res.productId == id) {
            return false
          } else {
            return res
          }
        })

        array2 = array2.filter((elem: any) => {
          return elem !== false
        })

        // localStorage.setItem("productCart", JSON.stringify(array2))
        this.setLocalStorage(array2)
        this.productCart.next(array2)

      }
    }
  }

  // localStorage functions

  getLocalStorage() {
    let localData = this.getLocalStorageItem("productCart") || '[]';
    try {
      return JSON.parse(localData);
    } catch (error) {
      // Handle legacy encrypted data by clearing it and returning empty array
      console.warn('Found legacy encrypted data in localStorage, clearing it');
      this.removeLocalStorageItem("productCart");
      return [];
    }
  }

  setLocalStorage(data: any) {
    if (typeof data === 'string') {
      this.setLocalStorageItem("productCart", data);
    } else {
      this.setLocalStorageItem("productCart", JSON.stringify(data));
    }
  }

  setUserIdLocalStorage(id: any) {
    if (typeof id === 'string') {
      this.setLocalStorageItem("userId", id);
    } else {
      this.setLocalStorageItem("userId", JSON.stringify(id));
    }
  }

  getUserIdLocalStorage() {
    let userData = this.getLocalStorageItem("userId") || '';
    // Check if it's encrypted data (starts with CryptoJS signature)
    if (userData.startsWith('U2FsdGVkX1')) {
      console.warn('Found legacy encrypted userId, clearing it');
      this.removeLocalStorageItem("userId");
      return '';
    }
    return userData;
  }


  setStoreIdLocalStorage(id: any) {
    if (typeof id === 'string') {
      this.setLocalStorageItem("storId", id);
    } else {
      this.setLocalStorageItem("storId", JSON.stringify(id));
    }
  }

  getStoreIdLocalStorage() {
    let storeData = this.getLocalStorageItem("storId") || '';
    // Check if it's encrypted data (starts with CryptoJS signature)
    if (storeData.startsWith('U2FsdGVkX1')) {
      console.warn('Found legacy encrypted storeId, clearing it');
      this.removeLocalStorageItem("storId");
      return '';
    }
    return storeData;
  }

  setLoginUserLocalStorage(id: any) {
    if (typeof id === 'string') {
      this.setLocalStorageItem("loginUser", id);
    } else {
      this.setLocalStorageItem("loginUser", JSON.stringify(id));
    }
  }

  getLoginUserLocalStorage() {
    let loginData = this.getLocalStorageItem("loginUser") || '';
    // Check if it's encrypted data (starts with CryptoJS signature)
    if (loginData.startsWith('U2FsdGVkX1')) {
      console.warn('Found legacy encrypted loginUser, clearing it');
      this.removeLocalStorageItem("loginUser");
      return '';
    }
    return loginData;
  }


}
