import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private baseUrls = `${environment.apiUrl}/serviceCart`;
  companyId: any;
  ProviderId:any;
  constructor(private http: HttpClient, private global: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
    this.ProviderId = localStorage.getItem('ServiceProviderId');
  }



    getAllServiceOrders(providerId?: string) {

    let params = new HttpParams();

    if (this.companyId) {
      params = params.set('companyId', this.companyId);
    }

    if (providerId) {
      params = params.set('ProviderId', providerId);
    }

    return this.http.get(`${this.baseUrls}/getAllServiceOrders`, { params });
  }

  
}
