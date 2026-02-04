import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Categoryservice {

  private baseUrl = `${environment.apiUrl}/dynamicCategories`;
  companyId: any;

  constructor(private http: HttpClient , private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
   }

   private getCompanyId(): any | null {
    return localStorage.getItem('companyId');
  }

  addCategory(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/addCategory`, data, this.globalservice.gettoken());
    
  }

  getCategories(): Observable<any> {
    return this.http.get(`${this.baseUrl}/getCategory` , this.globalservice.gettoken());
  }

  getCategoryTree(): Observable<any> {
    const companyId = this.getCompanyId();
    return this.http.get(`${this.baseUrl}/getCategoryTree`, {
       params: { companyId: companyId! } 
      });
  }

  
getCategoryWithLeafNodes(HeadCategoryId?: any): Observable<any> {
  const companyId = this.getCompanyId();
    const params: any = { companyId };
    if (HeadCategoryId) params.HeadCategoryId = HeadCategoryId;
    return this.http.get(`${this.baseUrl}/getCategoryWithLeafNodes`, { 
      params 
    });
}


  // ✅ Get both Head + Parent + Leaf category structure (optional)
  getCategoryWithHeadAndLeafParentNodes(companyId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/getCategoryWithHeadAndLeafParentNodes`, {
      headers: this.globalservice.gettoken(),
      params: { companyId }
    });
  }

  getCategoryById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/getCategory/${id}`,this.globalservice.gettoken());
  }

  updateCategory(id: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/updateCategory/${id}`, data , this.globalservice.gettoken());
  }

  deleteCategory(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/deleteCategories?_id=${id}&companyId=${this.companyId}` , this.globalservice.gettoken());
  }



}
