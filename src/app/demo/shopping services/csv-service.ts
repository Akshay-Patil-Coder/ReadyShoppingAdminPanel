import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CsvService {
  private baseUrl = `${environment.apiUrl}/products`;
  companyId: any;
  constructor( private http: HttpClient , private globalservice : Globalservice) {
    this.companyId = localStorage.getItem('companyId');
   }

   previewVariantProductCSV(formData: FormData): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/previewVariantProductCSV`,
      formData ,
      this.globalservice.gettoken()
    );
  }

  addMultipleVariantProduct(payload: {
    companyId: string;
    HeadCategoryId: string;
    SubCategoryId: string;
    BrandId: string;
    ProductsData: any[];
    productImages?: File[];
    productVideos?: File[];
  }) {
    const formData = new FormData();
  
    // REQUIRED FIELDS
    formData.append('companyId', payload.companyId);
    formData.append('HeadCategoryId', payload.HeadCategoryId);
    formData.append('SubCategoryId', payload.SubCategoryId);
    formData.append('BrandId', payload.BrandId);
  
    // PRODUCTS DATA (VERY IMPORTANT: stringify)
    formData.append('ProductsData', JSON.stringify(payload.ProductsData));
  
    // PRODUCT IMAGES
    if (payload.productImages && payload.productImages.length) {
      payload.productImages.forEach(file => {
        formData.append('ProductImages', file);
      });
    }
  
    // PRODUCT VIDEOS
    if (payload.productVideos && payload.productVideos.length) {
      payload.productVideos.forEach(file => {
        formData.append('ProductVideos', file);
      });
    }
  
    return this.http.post(
      `${this.baseUrl}/addMultipleVariantProduct`,
      formData,
      // {
      //   headers: this.globalservice.gettoken() 
      // }
    );
  }
  

  downloadVariantProductCsv() {
    return this.http.get(
      `${this.baseUrl}/getVariantProductCsv`,
      { responseType: 'blob' } 
    );
  }
}
