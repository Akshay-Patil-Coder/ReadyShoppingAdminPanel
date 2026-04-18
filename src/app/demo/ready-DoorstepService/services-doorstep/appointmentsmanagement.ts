import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Appointmentsmanagement {

  private baseUrls = `${environment.apiUrl}/serviceAppointments`;
  companyId: any;
  
  constructor(private http: HttpClient, private global: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  getAppointments(_id: any, provideId: any) {
    return this.http.get(
      `${this.baseUrls}/getAppointments?companyId=${this.global.companyId}&ServiceProviderId=${provideId}&ServiceProductId=${_id}`
    );
  }

  updateTimeSlotsBooking(operation: any, data: any) {
    return this.http.put(
      `${this.baseUrls}/updateTimeSlotsBooking?companyId=${this.global.companyId}&operation=${operation}`, 
      data,
      this.global.gettoken() 
    );
  }
}