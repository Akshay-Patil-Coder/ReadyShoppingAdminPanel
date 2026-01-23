import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Variantservice {
  companyId: any;
  //  private baseUrl = `${environment.apiUrl}`; 

  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }

  addVariant(data: any): Observable<any> {
    return this.http.post(`${this.globalservice.baseUrl}/variants/addVariant`, data, this.globalservice.gettoken());
  }

  getdropodownlist() {
    const companyId = this.getCompanyId();
    return this.http.get(`${this.globalservice.baseUrl}/dynamicCategories/getCategoryWithLeafNodes?companyId=${this.companyId}`, this.globalservice.gettoken())
  }

   getdropodownlisttree(categoryId:any) {
    const companyId = this.getCompanyId();
    return this.http.get(`${this.globalservice.baseUrl}/dynamicCategories/getCategoryTree?companyId=${this.companyId}&parentCategoryId=${categoryId}`, this.globalservice.gettoken())
  }

  getVariantsById(companyId: any) {
    return this.http.get(
      `${this.globalservice.baseUrl}/variants/getVariantsById`,
      {
        params: {
          companyId: companyId,
        },
        ...this.globalservice.gettoken()
      }
    );
  }

  getVariantsByIdCategory(companyId: any, headId: any, subId: any) {
    return this.http.get(
      `${this.globalservice.baseUrl}/variants/getVariantsById`,
      {
        params: {
          companyId: companyId,
          HeadCategoryId: headId,
          SubCategoryId: subId
        },
        ...this.globalservice.gettoken()
      }
    );
  }

  UpdateVariantDetails(data: any) {
    return this.http.put(`${this.globalservice.baseUrl}/variants/updateVariantDetails?companyId=${this.companyId}`, data, this.globalservice.gettoken())
  }


  getVariantsByIdfilters(filters?: {
    HeadCategoryId?: string;
    SubCategoryId?: string;
    VariantName?: string;
    VariantId?: string;
  }) {

    let url = `${this.globalservice.baseUrl}/variants/getVariantsById?companyId=${this.companyId}`;

    if (filters?.HeadCategoryId) {
      url += `&HeadCategoryId=${filters.HeadCategoryId}`;
    }

    if (filters?.SubCategoryId) {
      url += `&SubCategoryId=${filters.SubCategoryId}`;
    }

    if (filters?.VariantName) {
      url += `&VariantName=${filters.VariantName}`;
    }

    if (filters?.VariantId) {
      url += `&VariantId=${filters.VariantId}`;
    }

    return this.http.get(url, this.globalservice.gettoken());
  }


}
