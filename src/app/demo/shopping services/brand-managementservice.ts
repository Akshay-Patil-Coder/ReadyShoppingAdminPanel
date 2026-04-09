import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';


@Injectable({
  providedIn: 'root'
})
export class BrandManagementservice {
  companyId: any;

  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  private getCompanyId(): string | null {
    return localStorage.getItem('companyId');
  }

  getdropodownlist() {
    return this.http.get(`${this.globalservice.baseUrl}/dynamicCategories/getCategoryWithLeafNodes?companyId=${this.companyId}`, this.globalservice.gettoken())
  }
  getdropodownlistwithselectids(headId: any, subId: any) {
    return this.http.get(`${this.globalservice.baseUrl}/dynamicCategories/getCategoryWithLeafNodes?companyId=${this.companyId}&HeadCategoryId=${headId}&selectedCategoryIds=${subId}`, this.globalservice.gettoken())
  }


  addbrands(data: any): Observable<any> {
    return this.http.post(`${this.globalservice.baseUrl}/brands/addbrands`, data, this.globalservice.gettoken());
  }


  getBrandsById(filters?: {
    HeadCategoryId?: string;
    SubCategoryId?: string;
    BrandName?: string;
    BrandId?: string;
  }) {
    let url = `${this.globalservice.baseUrl}/brands/getBrandsById?companyId=${this.companyId}`;

    if (filters?.HeadCategoryId) {
      url += `&HeadCategoryId=${filters.HeadCategoryId}`;
    }
    if (filters?.SubCategoryId) {
      url += `&SubCategoryId=${filters.SubCategoryId}`;
    }
    if (filters?.BrandName) {
      url += `&BrandName=${filters.BrandName}`;
    }
    if (filters?.BrandId) {
      url += `&BrandId=${filters.BrandId}`;
    }
    return this.http.get(url);
  }


  updateBrandDetails(body: any): Observable<any> {
    const url = `${this.globalservice.baseUrl}/brands/updateBrandDetails?companyId=${this.companyId}`;
    return this.http.put(url, body, this.globalservice.gettoken());
  }


  getdropodownlisttree(categoryId: any) {
    const companyId = this.getCompanyId();
    return this.http.get(
      `${this.globalservice.baseUrl}/dynamicCategories/getCategoryTree?companyId=${companyId}&parentCategoryId=${categoryId}`,
      this.globalservice.gettoken()
    );
  }





  previewDeleteBrand(brandId: string) {
  return this.http.get(
    `${this.globalservice.baseUrl}/brands/previewDeleteBrand?brandId=${brandId}&companyId=${this.companyId}`,
    this.globalservice.gettoken()
  );
}

deleteBrand(brandId: string) {
  return this.http.get(
    `${this.globalservice.baseUrl}/brands/deleteBrand?_id=${brandId}&companyId=${this.companyId}`,
    this.globalservice.gettoken()
  );
}

}
