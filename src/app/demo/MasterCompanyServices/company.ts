import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Company {
  private baseUrl = `${environment.apiUrl}`;


  public companyType: any = [];
  public accessvalues: any = [];
  public CompanyDetail: any;
  public CompanyLogo: any;

  constructor(private http: HttpClient, private globalservice: Globalservice) { }

  addCompanies(data: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/companies/addcompanies`, data, this.globalservice.gettoken())
  }
  getCompanies(): Observable<any> {
    return this.http.get(`${this.baseUrl}/companies/getcompanies`, this.globalservice.gettoken())
  }

  getCompanyById() {
    return this.http.get(`${this.baseUrl}/companies/getcompanies?id=${this.globalservice.companyId}`, this.globalservice.gettoken());
  }



  deletecompanies(id: string) {
    return this.http.delete(`${this.baseUrl}/companies/DeleteCompany?companyId=${id}`, this.globalservice.gettoken());
  }



  updateCompany(data: FormData) {
    return this.http.put(`${this.baseUrl}/companies/updatecompanies`, data, this.globalservice.gettoken());
  }


  getFunctionallity(): Observable<any> {
    return this.http.get(`${this.baseUrl}/masterusers/getmasterusers`, this.globalservice.gettoken())
  }
  addadminusers(data: any) {
    return this.http.post(`${this.baseUrl}/adminUser/addadminusers`, data, this.globalservice.gettoken())
  }

  getadminusersformultiple(_id: any):Observable<any> {
    return this.http.get(`${this.baseUrl}/adminUser/getadminusers?companyId=${_id}`,this.globalservice.gettoken())
  }
  getadminusers() {
    return this.http.get(`${this.baseUrl}/adminUser/getadminusers?companyId=${this.globalservice.companyId}`, this.globalservice.gettoken())
  }
  getDataByIFSCCode(IFSC: any) {
    return this.http.get(`https://ifsc.razorpay.com/${IFSC}`)
  }
  addBankDetailOfCompany(data: any) {
    return this.http.put(`${this.baseUrl}/companies/addBankDetailOfCompany`, data, this.globalservice.gettoken())
  }

  getCurrentLocation(Latitude: any, Longitude: any) {
    return this.http.post(`${this.baseUrl}/user/getCurrentLocation`, { Latitude, Longitude }, this.globalservice.gettoken())
  }



  // Thies code used for logincomponent

  fetchCompanyData(companyId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/adminUser/getadminusers?companyId=` + companyId, this.globalservice.gettoken())
  }
  fetchCompanyAccess(companyId: any) {
    this.fetchCompanyData(companyId).subscribe((data) => {
      console.log('Fetched data:', data);
      this.CompanyLogo = data.companyData[0].CompanyLogo;

      this.setCompanyLogo(data.companyData[0])
      this.companyType = data.data[0].assignvalues;
      console.log('Company type:', this.companyType);
      this.setCompanyType(this.companyType);
    });
  }

  fetchAllCompanyData(): Observable<any> {
    return this.http.get(`${this.baseUrl}/adminUser/getadminusersforallcompany`, this.globalservice.gettoken())
  }
  setCompanyLogo(data: any) {
    this.CompanyDetail = data;
    console.log(this.CompanyDetail, 'CompanyDetail')
    this.CompanyLogo = data.CompanyLogo;
    console.log(this.CompanyLogo, 'CompanyLogo')
  }
  setCompanyType(type: any): void {
    this.companyType = type;
    this.companyType.forEach((item: any) => {
      if (!this.accessvalues.includes(item.FunctionallityName)) {
        this.accessvalues.push(item.FunctionallityName)
      }
    });
    console.log(this.accessvalues, 'accessvalues')
  }

  getCompanyType(): string {
    return this.companyType;
  }
  getCompanyDetail() {
    return this.CompanyDetail;
  }
  getCompanyLogo() {
    return this.CompanyLogo
  }
  hasPermission(requiredPermission: string): boolean {
    return this.accessvalues.includes(requiredPermission);
  }


  getCompanyByIdByCompanyId(companyId: any) {
    return this.http.get(
      `${this.baseUrl}/companies/getcompanies?id=${companyId}`,
      this.globalservice.gettoken()
    );
  }



  searchCompanies(companyName: string): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/companies/getcompanies?search=${companyName}`,
      this.globalservice.gettoken()
    );
  }

}
