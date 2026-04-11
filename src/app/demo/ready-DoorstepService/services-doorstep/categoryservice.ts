import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Categoryservice {
  private baseUrls = `${environment.apiUrl}/serviceCategories`;
  companyId: any;

  constructor(private http: HttpClient, private global: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  getPlaceSuggestions(query: string): Observable<any> {
    return this.http.get<any>(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`);
  }
  getServiceCategoryTree() {
    return this.http.get(`${this.baseUrls}/getServiceCategoryTree?companyId=${this.companyId}`);
  }
  getSubSevicesCategory(_id: any) {
    return this.http.get(`${this.baseUrls}/getServiceCategoryTree?companyId=${this.companyId}&serviceParentCategoryId=${_id}`);
  }
  getServicesCategoryById(_id: any) {
    return this.http.get(`${this.baseUrls}/getServiceCategoryTree?companyId=${this.companyId}&_id=${_id}`);
  }
  deleteServiceCategory(id: any) {
    return this.http.delete(`${this.baseUrls}/deleteServiceCategory/${id}`, this.global.gettoken());

  }
  addServiceCategory(data: any) {
    return this.http.post(`${this.baseUrls}/addServiceCategory`, data, this.global.gettoken());

  }
  updateServiceCategory(data: any, id: any) {
    return this.http.put(`${this.baseUrls}/updateServiceCategory/${id}`, data, this.global.gettoken());
  }
}
