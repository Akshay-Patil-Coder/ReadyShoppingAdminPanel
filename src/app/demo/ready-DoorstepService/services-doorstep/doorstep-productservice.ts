import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoorstepProductservice {
  private baseUrls = `${environment.apiUrl}/serviceProducts`;
  companyId: any;
  constructor(private http: HttpClient, private global: Globalservice) {
    this.companyId = localStorage.getItem('companyId');

  }

  // getserviceProduct() {
  //   return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}`);
  // }

  // doorstep-productservice.ts
  getserviceProduct(page: number = 1, limit: number = 10) {
    return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&page=${page}&limit=${limit}`);
  }


  getserviceProductByCategoryName(data: any) {
    return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&CategoryName=${data}`);
  }
  // getserviceProductByCategoryNameAndServiceProvider(data:any){
  //   return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&CategoryName=${data}&ProviderId=${this.global.ServiceProviderId}`);
  // }
  addserviceProduct(data: any) {
    return this.http.post(`${this.baseUrls}/addserviceproduct`, data, this.global.gettoken());
  }
  getserviceProductById(_id: any) {
    return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&ServiceProductId=${_id}`);
  }
  // getserviceProductByProviderId(id: any) {
  //   return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&ProviderId=${id}`);
  // }

  
  getserviceProductByProviderId(id: any, page: number = 1, limit: number = 10) {
    return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&ProviderId=${id}&page=${page}&limit=${limit}`);
  }

  // getserviceProductBySubId(_id: any) {
  //   return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&SubServiceId=${_id}`);
  // }

  getserviceProductBySubId(_id: any, page: number = 1) {
    return this.http.get(
      `${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&SubServiceId=${_id}&page=${page}&perPage=10`
    );
  }

  // getserviceProductByAndProviderId(_id:any){
  //   return this.http.get(`${this.baseUrls}/getServiceProductByData?companyId=${this.companyId}&SubServiceId=${_id}&ProviderId=${this.common.ServiceProviderId}`);
  // }
  deleteServiceImage(id: any, data: any) {
    return this.http.put(`${this.baseUrls}/deleteServiceImage/${id}`, data, this.global.gettoken());
  }
  updateServiceProduct(data: any) {
    return this.http.put(`${this.baseUrls}/updateServiceProducts?companyId=${this.companyId}`, data, this.global.gettoken());

  }
  generateBlankCSVServiceProducts() {
    return this.http.post(`${this.baseUrls}/generateBlankCSVServiceProducts`, '', this.global.gettoken());

  }
  uploadcsv(data: any) {
    return this.http.post(`${this.baseUrls}/uploadServiceProductsCsv`, data, this.global.gettoken());

  }
  deleteServiceProducts(_id: any) {
    return this.http.delete(`${this.baseUrls}/deleteServiceProducts/${_id}`, this.global.gettoken());

  }



  //   updateTimeSlotsBooking(operation:any,data:any){
  //     return this.http.put(`${this.baseUrls}serceappointment/updateTimeSlotsBooking?companyId=${this.companyId}&operation=${operation}`,data,this.global.gettoken())
  //   }

  //   addMasterServices(data:any){
  //   return this.http.post(`${this.baseUrls}masterservices/addservices`,data,this.global.gettoken())
  // }
  // updateMasterServices(_id:any,data:any){
  //   return this.http.put(`${this.baseUrls}masterservices/updateservices/${_id}`,data,this.global.gettoken())
  // }

}
