import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Providerprofile {

  private baseUrls = `${environment.apiUrl}/serviceProviders`;
  companyId: any;
  constructor(private http: HttpClient, private global: Globalservice) {
    this.companyId = localStorage.getItem('companyId');

  }


  getServiceProviderByData(companyId?: string, providerId?: string) {
    let params: any = {};

    if (companyId) {
      params.companyId = companyId;
    }

    if (providerId) {
      params.ServiceProviderId = providerId;
    }

    return this.http.get(`${this.baseUrls}/getServiceProviderByData`, { params });
  }
}
