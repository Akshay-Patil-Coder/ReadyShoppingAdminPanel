import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Bannerservice {
  private baseUrl = `${environment.apiUrl}/masterbanners`;
  companyId: any;

  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  private getCompanyId(): string | null {
    return localStorage.getItem('companyId');
  }

  // ✅ 1. Add new banner
  addBanner(data: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/addbanner`, data, this.globalservice.gettoken());
  }

  // ✅ 2. Get banner by ID
  getBrandsByCategory(params: any): Observable<any> {
    const companyId = this.getCompanyId();
    const query = `?HeadCategoryId=${params.HeadCategoryId}&SubCategoryId=${params.SubCategoryId}&companyId=${params.companyId}`;
    return this.http.get(`${environment.apiUrl}/brands/getBrandsById${query}`, this.globalservice.gettoken());
  }


  // ✅ 3. Update products by ID
  updateProductsById(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/updateProductsById`, payload, this.globalservice.gettoken());
  }

  // ✅ 4. Update banner details
  updateBannerDetails(data: FormData): Observable<any> {
    const params = { companyId: this.companyId };

    return this.http.put(
      `${this.baseUrl}/updateBannerDetails`,
      data,
      {
        headers: this.globalservice.gettoken(),  // assuming this returns HttpHeaders
        params: params
      }
    );
  }


  // ✅ 5. Delete banner
  deleteBanner(bannerId: string, companyId: string): Observable<any> {
    const params = { _id: bannerId, companyId };

    return this.http.delete(`${this.baseUrl}/deleteBanner`, {
      headers: this.globalservice.gettoken(),
      params
    });
  }


  // ✅ 6. Get categories (for brand dropdown)
  getCategories(headId: string, subId: string, companyId: string): Observable<any> {
    const url = `${this.baseUrl}/getCategories/${headId}/${subId}/${companyId}`;

    return this.http.get(url, {
      headers: this.globalservice.gettoken()
    });
  }


  getProductsBySubCategory(subCategoryId: string): Observable<any> {
    const url = `${environment.apiUrl}/products/getProductsById`;

    const body = {
      companyId: this.companyId,
      SubCategoryId: subCategoryId
    };

    const params = new HttpParams()
      .set('companyId', this.companyId)
      .set('SubCategoryId', subCategoryId);

    return this.http.post(url, body, {
      headers: this.globalservice.gettoken(),  // token header
      params                                    // query params
    });
  }


  getBannersById(params: any): Observable<any> {
    return this.http.get(`${this.baseUrl}/getBannersById`, {
      headers: this.globalservice.gettoken(),
      params
    });
  }



}
