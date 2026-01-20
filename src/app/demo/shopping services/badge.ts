import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Injectable({
  providedIn: 'root'
})
export class Badge {
  companyId: any;
  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }


  getallBadge() {
    return this.http.get(`${this.globalservice.baseUrl}/products/getBatch`, this.globalservice.gettoken())
  }

  addBatch(data: FormData) {
    return this.http.post(`${this.globalservice.baseUrl}/products/addBatch`, data, this.globalservice.gettoken());
  }


  updateBatch(data: FormData) {
    return this.http.put(`${this.globalservice.baseUrl}/products/updateBatch`, data, this.globalservice.gettoken());
  }

  // badge.service.ts
  searchBadge(filters?: { BatchName?: string }) {
    let url = `${this.globalservice.baseUrl}/products/getBatch`;

    if (filters?.BatchName) {
      url += `?search=${filters.BatchName}`;
    }

    return this.http.get(url, this.globalservice.gettoken());
  }





}
