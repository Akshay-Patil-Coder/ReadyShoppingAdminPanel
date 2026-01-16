import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Addproductservice {
  private baseUrl = `${environment.apiUrl}/products`;  
  private baseUrls = `${environment.apiUrl}/productservices`;
  companyId :any;

  constructor(private http : HttpClient , private globalservice :Globalservice) {
    this.companyId = localStorage.getItem('companyId');
   }

   private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }

  addProduct(data: FormData) {
    const companyId = this.getCompanyId();
    return this.http.post(`${this.baseUrl}/addVariantProduct`, data , this.globalservice.gettoken());
  }

  getProductsDetails() {
    const companyId = this.getCompanyId();

  const url = `${this.baseUrl}/getProductsById?companyId=${companyId}`;

  return this.http.post(
    url,
    this.globalservice.gettoken()
  );
  }

  getProductsById(productId: any) {
    const companyId = this.getCompanyId();
  
    return this.http.post(
      `${this.baseUrl}/getProductsById`,
      {},
      {
        params: {
          companyId: companyId,
          ProductId: productId   // 👈 THIS IS REQUIRED
        },
        headers: this.globalservice.gettoken().headers
      }
    );
  }

  getProductServiceLists(headCategoryId: string, subCategoryId: string) {
    const companyId = this.getCompanyId();
  
    return this.http.get(
      `${this.baseUrls}/getProductServicesById`,
      {
        params: {
          companyId: companyId,
          HeadCategoryId: headCategoryId,
          SubCategoryId: subCategoryId
        },
        headers: this.globalservice.gettoken().headers
      }
    );
  }
  
  
}
