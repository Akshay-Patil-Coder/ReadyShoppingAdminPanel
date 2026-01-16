import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Productservice {
  private baseUrl = `${environment.apiUrl}/productservices`;  
  companyId :any;

  constructor(private http: HttpClient , private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }

  addProductService(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/addProductService`, formData , this.globalservice.gettoken());
  }

  getProductServiceList(): Observable<any> {
    return this.http.get(`${this.baseUrl}/getProductServicesById?companyId=${this.companyId}`);
  }

  updateProductService(formData: FormData, productId: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/updateProductsService?companyId=${this.companyId}`,formData , this.globalservice.gettoken());
  }

  deleteServiceImage(productId: string, imageName: string): Observable<any> {
    return this.http.delete(
      `${this.baseUrl}/deleteProductServiceImage/${productId}`,
      {
        body: { 
          ServiceImages: imageName,
          companyId: this.companyId
        },
        headers: this.globalservice.gettoken().headers
      }
    );
  }
  
  
}
