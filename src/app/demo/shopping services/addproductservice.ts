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
  private ImageUrl = `${environment.apiUrl}/ProductImage`;
  private baseUrls = `${environment.apiUrl}/productservices`;
  companyId: any;

  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }

  addProduct(data: FormData) {
    const companyId = this.getCompanyId();
    return this.http.post(`${this.baseUrl}/addVariantProduct`, data, this.globalservice.gettoken());
  }

  getProductsDetails() {
    const companyId = this.getCompanyId();

    const url = `${this.baseUrl}/getProductsById?companyId=${companyId}`;

    return this.http.post(
      url,
      this.globalservice.gettoken()
    );
  }

  getProductsById(productId: any):Observable<any> {
    const companyId = this.getCompanyId();

    return this.http.post(
      `${this.baseUrl}/getProductsById`,
      {},
      {
        params: {
          companyId: companyId,
          ProductId: productId   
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


  updateProductDetail(payload: any): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/UpdateProductDetail`,
      payload,
      this.globalservice.gettoken()
    );
  }



  updateVariantProduct(data: FormData): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/UpdateVariantProduct`,
      data,
      this.globalservice.gettoken()
    );
  }

  updateCommonImages(formData: FormData) {
    return this.http.put(
      `${this.baseUrl}/UpdateCommonImages`,
      formData,
      this.globalservice.gettoken()
    );
  }

  updateCommonVideos(formData: FormData) {
    return this.http.put(
      `${this.baseUrl}/UpdateCommonVideos`,
      formData,
      this.globalservice.gettoken()
    );
  }

  deleteProductOrVariants(payload: {
    ProductId: string;
    deleteType: 'PRODUCT' | 'VARIANT';
    VariantIds?: string[];
  }): Observable<any> {

    return this.http.delete(
      `${this.baseUrl}/DeleteProductOrVariants`,
      {
        body: payload,
        headers: this.globalservice.gettoken().headers 
      }
    );
  }


  getBatch(BatchId?: string, BatchName?: string): Observable<any> {
  let params: any = {};

  if (BatchId) {
    params.BatchId = BatchId;
  }

  if (BatchName) {
    params.BatchName = BatchName;
  }

  return this.http.get(
    `${this.baseUrl}/getBatch`,
    {
      params: params,
      headers: this.globalservice.gettoken().headers
    }
  );
}


}
