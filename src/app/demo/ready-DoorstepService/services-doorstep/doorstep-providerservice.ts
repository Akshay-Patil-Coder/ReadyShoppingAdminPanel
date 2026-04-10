import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoorstepProviderservice {

  private baseUrls = `${environment.apiUrl}/serviceProviders`;
companyId:any;
  constructor(private http:HttpClient,private global:Globalservice) { 
     this.companyId = localStorage.getItem('companyId');

  }

    getServiceProviderByHeadId(_id:any) {
    return this.http.get(`${this.baseUrls}/getServiceProviderByData?companyId=${this.companyId}&HeadServiceId=${_id}`);

  }
  getServiceProviderBySubId(_id:any) {
    return this.http.get(`${this.baseUrls}/getServiceProviderByData?companyId=${this.companyId}&SubServiceId=${_id}`);

  }
  getServiceProviderByCompanyId() {
    return this.http.get(`${this.baseUrls}/getServiceProviderByData?companyId=${this.companyId}`);

  }
  // getServiceProviderById() {
  //   return this.http.get(`${this.baseUrls}/getServiceProviderByData?companyId=${this.companyId}&ServiceProviderId=${this.common.ServiceProviderId}`);

  // }
  getServiceProvider() {
    return this.http.get(`${this.baseUrls}/getServiceProviderByData?companyId=${this.companyId}`);

  }
  addServiceProvider(data: any) {
    return this.http.post(`${this.baseUrls}/addServiceProvider`, data,this.global.gettoken());

  }
  updateSubServiceList(operation: any, data: any) {
    return this.http.put(`${this.baseUrls}/updateSubServiceList?companyId=${this.companyId}&operation=` + operation, data,this.global.gettoken());
  }
  updateHeadServiceList(operation: any, data: any) {
    return this.http.put(`${this.baseUrls}/updateHeadServiceList?companyId=${this.companyId}&operation=` + operation, data,this.global.gettoken());

  }
  updateServiceProviderDetail(data: any) {
    return this.http.put(`${this.baseUrls}/updateServiceProviderDetail?companyId=${this.companyId}`, data,this.global.gettoken());

  }
  deleteServiceProvider(id: any) {
    return this.http.delete(`${this.baseUrls}/deleteServiceProvider/${id}`,this.global.gettoken());

  }
}
