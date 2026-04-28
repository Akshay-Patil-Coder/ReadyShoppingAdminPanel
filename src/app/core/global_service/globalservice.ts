import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { firstValueFrom } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class Globalservice {
  private http = inject(HttpClient);
  private toastr = inject(ToastrService);
  constructor() {
    this.token = localStorage.getItem('access_token');
    this.assignCompanyIdValues();
  }
  baseUrl = `${environment.apiUrl}`;

  headers: any
  // companyId = "67d133d68c40f43450442c90";

  ProductCategoryImagePath = `${this.baseUrl}/ProductCategories/`
  BrandImageImagePath = `${this.baseUrl}/BrandImage/`
  ProductImage = `${this.baseUrl}/ProductImage/`
  BatchImages = `${this.baseUrl}/BatchImages/`
  FunctionallityLogo = `${this.baseUrl}/FunctionallityLogos/`
  imageBaseUrl = `${this.baseUrl}/CompanyLogos/`;
  BannerImagePath = `${this.baseUrl}/BannerImage/`;



  //Doorsteps service
  serviceProviderImage: any = `${this.baseUrl}/ServiceProviderImage/`
  ServiceCategoryImagePath = `${this.baseUrl}/ServiceCategoryImage/`
  serviceProductImage: any = `${this.baseUrl}/ServiceProductImage/`
  serviceBannerImage: any = `${this.baseUrl}/ServiceBannerImage/`
  
  

  

  UserData: any;
  token: any;
  companyId: any = localStorage.getItem('companyId')
  ServiceProviderId: any;
  async getDataOfUser(): Promise<any> {
    try {
      this.token = localStorage.getItem('access_token') ?? '';

      const result: any = await firstValueFrom(this.verifyToken());

      if (!result?.data) {
        this.toastr.error('Token not verified');
        return null;
      }

      this.UserData = result.data;
      console.log(this.UserData);

      const role = this.UserData.Role ?? this.UserData.role ?? '';
      localStorage.setItem('role', role);

      if (role === 'Admin') {
        const storedCompanyId = localStorage.getItem('companyId');
        if (storedCompanyId) {
          this.companyId = storedCompanyId;
        } else {
          this.companyId = this.UserData.companyId ?? '';
        }
      } else if (role === 'Company') {
        this.companyId = this.UserData.companyId ?? '';
        localStorage.setItem('companyId', this.UserData.companyId)
      } else if (role === 'Service Provider') {
        this.companyId = this.UserData.companyId ?? '';
        if (this.UserData.ServiceProviderId) {
          localStorage.setItem('ServiceProviderId', this.UserData.ServiceProviderId);
        }
      } else {
        this.companyId = this.UserData.companyId ?? '';
      }

      if (this.companyId) {
        localStorage.setItem('companyId', this.companyId);
      }

      return this.UserData;
    } catch (err: any) {
      console.error('getDataOfUser error:', err);
      // this.toastr.error('Failed to fetch user data');
      return null;
    }
  }



  async assignCompanyIdValues() {
    const user = await this.getDataOfUser();
    if (user) {
      console.log('Company ID assigned:', this.companyId);
    }
  }


  verifyToken() {
    return this.http.post(`${this.baseUrl}/companies/verifyToken`, {
      token: localStorage.getItem('access_token')
    })
  }
  assignServiceProviderIdValues() {
    this.ServiceProviderId = localStorage.getItem('ServiceProviderId');
  }

  gettoken() {
    this.addtoken()
    return this.headers
  }

  addtoken() {
    this.token = localStorage.getItem('access_token')
    this.headers = { Authorization: `Bearer ${this.token}` }
    if (!this.token) {
      console.warn("token not found")
    } else {
      this.headers = { Authorization: `Bearer ${this.token}` }
      this.headers = { headers: this.headers }
    }
  }


}
