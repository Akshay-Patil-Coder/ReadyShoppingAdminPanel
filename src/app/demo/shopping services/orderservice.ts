import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Injectable({
  providedIn: 'root'
})
export class Orderservice {
  companyId: any;

  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }


  getOrders() {
    return this.http.get(`${this.globalservice.baseUrl}/productcart/getAllOrders?companyId=${this.globalservice.companyId}`, this.globalservice.gettoken())
  }
  
 getuserorderdetails(OrderId:any) {
    return this.http.get(`${this.globalservice.baseUrl}/productcart/getAllOrders?companyId=${this.globalservice.companyId}&OrderId=${OrderId}`, this.globalservice.gettoken())
  }

  
  
}
