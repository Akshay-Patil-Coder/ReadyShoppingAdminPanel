import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoorstepTimeSlot {
 private baseUrls = `${environment.apiUrl}/serviceAppointments`;
  companyId: any;
  constructor(private http: HttpClient, private global: Globalservice) {
    this.companyId = localStorage.getItem('companyId');

  }



  //used in time slot mangement component
  addAppointments(data: any): Observable<any> {
    return this.http.post(`${this.baseUrls}/addAppointments`, data, this.global.gettoken())
  }
  getAppointments(_id: any, provideId:any) {
    return this.http.get(`${this.baseUrls}/getAppointments?companyId=${this.companyId}&ServiceProviderId=${provideId}&ServiceProductId=${_id}`)
  }
}
