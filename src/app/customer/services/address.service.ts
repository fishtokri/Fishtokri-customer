import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AddressService {

  baseURL = environment.apiUrl

  constructor(private http: HttpClient) { }

  addAddress(data:any): Observable<any>{
    // return this.http.post(this.baseURL+`/api/app/address`, data)

    const accessToken = localStorage.getItem("token"); // Replace this with your actual access token
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    });
    return this.http.post(this.baseURL + `/api/app/address`, data, { headers });
  }

  getAddressByUser(id:any): Observable<any> {
    const accessToken = localStorage.getItem("token"); // Replace this with your actual access token
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    });
    return this.http.get(this.baseURL+`/api/app/address`, {headers})
  }

  getAddressZipCode(id:any):Observable<any>{
    return this.http.get(this.baseURL+ `/api/app/order/current-user-adress/${id}`)
  }

  getRelatedPinCodes(id:any):Observable<any>{
    return this.http.get(this.baseURL+`/api/app/store-master/edit-store-by-id/${id}`)
  }

  getTimeSlot(id:any):Observable<any>{
    return this.http.get(this.baseURL+`/api/app/time-slot/time-slot-list-by-store-id/${id}`)
  }

  
}
