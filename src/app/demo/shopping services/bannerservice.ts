import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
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

  updateBannerProducts(data: any, operation: string) {
    const token = localStorage.getItem('access_token');
  
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  
    return this.http.put(
      `${this.baseUrl}/updateProductsById?operation=${operation}`,
      data,
      { headers }
    );
  }
  

  // ✅ 4. Update banner details
  updateBannerDetails(data: FormData): Observable<any> {
    const params = { companyId: this.companyId };
    const token = localStorage.getItem('access_token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.put(
      `${this.baseUrl}/updateBannerDetails`,
      data,
      {
        headers,
        params: params
      }
    );
  }


  // ✅ 5. Delete banner
  deleteBanner(bannerId: string, companyId: string): Observable<any> {
    const params = { _id: bannerId, companyId };
    const token = localStorage.getItem('access_token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.delete(`${this.baseUrl}/deleteBanner`, {
      headers,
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
      .set('SubCategoryId', subCategoryId)
      .set('ListType', 'ProductList');

    return this.http.post(url, body, {
      params
    });
  }

  getProductsInEdit(payload: any): Observable<any> {
    const url = `${environment.apiUrl}/products/getProductsById`;
    const params = new HttpParams()
      .set('companyId', payload.companyId)
      .set('SubCategoryId', payload.SubCategoryId)
      .set('HeadCategoryId', payload.HeadCategoryId)
      .set('ListType', 'ProductList');
  
    return this.http.post(url, payload, {
      params,
      headers: this.globalservice.gettoken().headers
    });
  }
  


  getBannersById(params: any): Observable<any> {
    return this.http.get(`${this.baseUrl}/getBannersById`, {
      params
    });
  }



  getdropodownlisttree(parentCategoryId: string): Observable<any> {
    const companyId = this.getCompanyId();

    return this.http.get(
      `${this.globalservice.baseUrl}/dynamicCategories/getCategoryTree`,
      {
        params: {
          companyId: companyId || '',
          parentCategoryId: parentCategoryId
        },
        headers: this.globalservice.gettoken().headers
      }
    );
  }



}
