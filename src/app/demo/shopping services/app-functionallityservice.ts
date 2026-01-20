import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Injectable({
  providedIn: 'root'
})
export class AppFunctionallityservice {

  companyId: any;
  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }


  getallAppFunctionallity() {
    return this.http.get(`${this.globalservice.baseUrl}/masterusers/getmasterusers`, this.globalservice.gettoken())
  }

  addAppFunctionallity(data: FormData) {
    return this.http.post(`${this.globalservice.baseUrl}/masterusers/addmasterusers`, data, this.globalservice.gettoken());
  }

  updateAppFunctionallity(id: string, data: FormData) {
    return this.http.put(`${this.globalservice.baseUrl}/masterusers/updatemasterusers/${id}`,data,this.globalservice.gettoken());
  }

}
