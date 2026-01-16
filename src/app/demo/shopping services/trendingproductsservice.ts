import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Injectable({
  providedIn: 'root'
})
export class Trendingproductsservice {
  companyId:any;

  constructor(private http: HttpClient, private globalservice: Globalservice) { 
    this.companyId = localStorage.getItem('companyId');
  }


  getdropodownlist() {
    return this.http.get(`${this.globalservice.baseUrl}/dynamicCategories/getCategoryWithLeafNodes?companyId=${this.companyId}`)
  }
}
