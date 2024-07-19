import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, single } from 'rxjs';
import * as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root'
})
export class ProductCartService {
  orderSuccessData: any = signal(localStorage.getItem("orderData"))

  constructor() { }
  localStorageCheck = localStorage.getItem("cartItem") ? JSON.parse(localStorage.getItem('cartItem') || '') : localStorage.setItem("cartItem", "[]")
  cartItem = new BehaviorSubject<any>(this.localStorageCheck);

  // productCartData = localStorage.getItem("productCart") ? JSON.parse(localStorage.getItem('productCart') || '') : localStorage.setItem("productCart", "[]")
  productCartData = localStorage.getItem("productCart") ? this.decryptLocalStorage() : []
  // productCartData = this.decryptLocalStorage()
  productCart = new BehaviorSubject<any>(this.productCartData);

  updateArray(newArray: string[]) {
    this.cartItem.next(newArray);
  }

  getArray(): string[] {
    return this.cartItem.getValue();
  }

  setOrderData() {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
    let productsdata = this.decryptLocalStorage()
    localStorage.setItem("orderData", JSON.stringify(productsdata))
    this.orderSuccessData.set(JSON.stringify(productsdata))
  }

  getOrderData() {
    return this.orderSuccessData()
  }

  orderSuccess() {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
    let productsdata = this.decryptLocalStorage();
    if (productsdata) {
      let array: any = []
      // localStorage.setItem("productCart", JSON.stringify(array))
      this.encryptLocalStorage(array)
      this.productCart.next(array)
    }
  }

  ProductCount(data: any, count: any) {
    let productsdata = JSON.parse(localStorage.getItem("cartItem") || '')
    if (productsdata) {
      let array = productsdata.map((res: any) => {
        if (res.id == data) {
          return { id: res.id, count: count }
        } else {
          return res
        }
      })
      localStorage.setItem("cartItem", JSON.stringify(array))
      this.cartItem.next(array)
    } else {
      localStorage.setItem("cartItem", JSON.stringify([{ id: data, count: 1 }]))
      this.cartItem.next([{ id: data, count: 1 }])
    }
  }

  removeProduct(id: any) {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
    let productsdata = this.decryptLocalStorage()
    if (productsdata) {
      let array = productsdata.map((res: any) => {
        if (res.productId == id) {
          return { ...res, count: 0 }
        } else {
          return res
        }
      })

      // localStorage.setItem("productCart", JSON.stringify(array))
      this.encryptLocalStorage(array)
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
      this.encryptLocalStorage(array2)
      this.productCart.next(array2)
    }
  }

  addProduct(data: any) {
    this.productCart.next(data)
    // let localProductCart = JSON.parse(localStorage.getItem("productCart") || '')
    let localProductCart = this.decryptLocalStorage()
    if (localProductCart) {
      localProductCart.push(data)
    }
  }

  increaseProductCount(id: any, count: any) {
    // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')

    if (count > 10) {
      alert("For bulk order call us on +91 9220200100")
    } else if(count <= 10){
      let productsdata = this.decryptLocalStorage()
      if (productsdata) {
        let array = productsdata.map((res: any) => {
          if (res.productId == id) {
            return { ...res, count: count }
          } else {
            return res
          }
        })
        // localStorage.setItem("productCart", JSON.stringify(array))
        this.encryptLocalStorage(array)

        this.productCart.next(array)
      } else {
        // localStorage.setItem("productCart", JSON.stringify([]))
        this.encryptLocalStorage('[]')
      }
    }
  }

  decrementProductCount(id: any, count: any) {
    if (count >= 1) {
      // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
      let productsdata = this.decryptLocalStorage()
      if (productsdata) {
        let array = productsdata.map((res: any) => {
          if (res.productId == id) {
            return { ...res, count: count }
          } else {
            return res
          }
        })
        // localStorage.setItem("productCart", JSON.stringify(array))
        this.encryptLocalStorage(array)
        this.productCart.next(array)
      } else {
        // localStorage.setItem("productCart", JSON.stringify([]))
        this.encryptLocalStorage('[]')
      }
    } else if (count <= 0) {
      // let productsdata = JSON.parse(localStorage.getItem("productCart") || '')
      let productsdata = this.decryptLocalStorage()
      if (productsdata) {
        let array = productsdata.map((res: any) => {
          if (res.productId == id) {
            return { ...res, count: 0 }
          } else {
            return res
          }
        })

        // localStorage.setItem("productCart", JSON.stringify(array))
        this.encryptLocalStorage(array)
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
        this.encryptLocalStorage(array2)
        this.productCart.next(array2)

      }
    }
  }

  // secure data functions : encrypt and decrypt

  secretKey = "Password@12345#"

  encrypt(data: string) {
    return CryptoJS.AES.encrypt(data, "Password@12345#").toString();
  }

  decrypt(data: string) {
    const decryptedBytes = CryptoJS.AES.decrypt(data, "Password@12345#");
    return decryptedBytes.toString(CryptoJS.enc.Utf8);
  }

  decryptLocalStorage() {
    let localData = localStorage.getItem("productCart") || '';
    const decryptedBytes = CryptoJS.AES.decrypt(localData, "Password@12345#")
    let data = decryptedBytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(data)
  }

  encryptLocalStorage(data: any) {
    if (typeof data == typeof 'String') {
      let encryptedData = CryptoJS.AES.encrypt(data, "Password@12345#").toString();
      localStorage.setItem("productCart", encryptedData)
    } else {
      data = JSON.stringify(data)
      let encryptedData = CryptoJS.AES.encrypt(data, "Password@12345#").toString();
      localStorage.setItem("productCart", encryptedData)
    }
  }

  encryptUserIdLocalStorage(id:any){
    if (typeof id == typeof 'String') {
      let encryptedData = CryptoJS.AES.encrypt(id, "Password@12345#").toString();
      localStorage.setItem("userId", encryptedData)
    } else {
      let data = JSON.stringify(id)
      let encryptedData = CryptoJS.AES.encrypt(data, "Password@12345#").toString();
      localStorage.setItem("userId", encryptedData)
    }
  }

  decryptUserIdLocalStorage() {
    let localData = localStorage.getItem("userId") || '';
    const decryptedBytes = CryptoJS.AES.decrypt(localData, "Password@12345#")
    let data = decryptedBytes.toString(CryptoJS.enc.Utf8);
    return data
  }


  encryptStoreIdLocalStorage(id:any){
    if (typeof id == typeof 'String') {
      let encryptedData = CryptoJS.AES.encrypt(id, "Password@12345#").toString();
      localStorage.setItem("storId", encryptedData)
    } else {
      let data = JSON.stringify(id)
      let encryptedData = CryptoJS.AES.encrypt(data, "Password@12345#").toString();
      localStorage.setItem("storId", encryptedData)
    }
  }

  decryptStoreIdLocalStorage() {
    let localData = localStorage.getItem("storId") || '';
    const decryptedBytes = CryptoJS.AES.decrypt(localData, "Password@12345#")
    let data = decryptedBytes.toString(CryptoJS.enc.Utf8);
    return data
  }

  encryptLoginUserLocalStorage(id:any){
    if (typeof id == typeof 'String') {
      let encryptedData = CryptoJS.AES.encrypt(id, "Password@12345#").toString();
      localStorage.setItem("loginUser", encryptedData)
    } else {
      let data = JSON.stringify(id)
      let encryptedData = CryptoJS.AES.encrypt(data, "Password@12345#").toString();
      localStorage.setItem("loginUser", encryptedData)
    }
  }

  decryptLoginUserLocalStorage() {
    let localData = localStorage.getItem("loginUser") || '';
    const decryptedBytes = CryptoJS.AES.decrypt(localData, "Password@12345#")
    let data = decryptedBytes.toString(CryptoJS.enc.Utf8);
    return data
  }


}
