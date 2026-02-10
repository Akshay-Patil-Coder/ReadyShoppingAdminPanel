import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Injectable({
  providedIn: 'root'
})
export class Companyprofileservice {

  constructor(private http: HttpClient, private globalservice: Globalservice) { }


  getadminusers()
  {
    return this.http.get(`${this.globalservice.baseUrl}/adminUser/getadminusers?companyId=${this.globalservice.companyId}`)
  }

getDataByIFSCCode(IFSC: any) {
    return this.http.get(`https://ifsc.razorpay.com/${IFSC}`)
  }
  addBankDetailOfCompany(data: any) {
    return this.http.put(`${this.globalservice.baseUrl}/companies/addBankDetailOfCompany`, data, this.globalservice.gettoken())
  }
  

}
