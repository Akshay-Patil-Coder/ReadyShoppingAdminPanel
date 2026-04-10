import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Loginservice {

  private baseUrl = `${environment.apiUrl}`;


  constructor(private http: HttpClient) { }

  AdminLogin(loginForm:any) {
    return this.http.post(`${this.baseUrl}/admin/login`, loginForm)

  }
  CompanyLogin(loginForm: any) {
    return this.http.post(`${this.baseUrl}/companies/logincompany`, loginForm)
  }
  ServiceProviderLogin(loginForm: any) {
    return this.http.post(`${this.baseUrl}/serviceProviders/loginServiceProvider`, loginForm)
  }

}
