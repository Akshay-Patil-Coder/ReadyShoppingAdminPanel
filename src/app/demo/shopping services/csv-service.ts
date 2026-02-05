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

  addMultipleVariantProduct(data: FormData) {
    return this.http.post(
      `${this.baseUrl}/addMultipleVariantProduct`,
      data,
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
