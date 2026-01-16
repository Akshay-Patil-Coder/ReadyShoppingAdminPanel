import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Variantservice {
  companyId:any;
  //  private baseUrl = `${environment.apiUrl}`; 

  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
   }
 
   private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }

  addVariant(data: any): Observable<any> {
    return this.http.post(`${this.globalservice.baseUrl}/variants/addVariant`, data,this.globalservice.gettoken());
  }

  getdropodownlist() {
    const companyId = this.getCompanyId();
    return this.http.get(`${this.globalservice.baseUrl}/dynamicCategories/getCategoryWithLeafNodes?companyId=${this.companyId}`,this.globalservice.gettoken())
  }

  getVariantsById(companyId: any)
  {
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

  getVariantsByIdCategory(companyId: any , headId: any, subId: any)
  {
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

  UpdateVariantDetails(data:any)
  {
    return this.http.put(`${this.globalservice.baseUrl}/variants/updateVariantDetails?companyId=${this.companyId}`,data,this.globalservice.gettoken())
  }

}
