import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Appointmentsmanagement {

  private baseUrls = `${environment.apiUrl}/serviceAppointments`;
  private cartBaseUrls = `${environment.apiUrl}/servicecart`;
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


getServiceOrders(filters: any) {
  let params = new HttpParams().set('companyId', this.global.companyId);

  if (filters.Status)        params = params.set('Status', filters.Status);
  if (filters.ServiceOrderId) params = params.set('ServiceOrderId', filters.ServiceOrderId);
  if (filters.AppointmentId) params = params.set('AppointmentId', filters.AppointmentId);
  if (filters.OrderId)       params = params.set('OrderId', filters.OrderId);
  if (filters.PaymentStatus) params = params.set('PaymentStatus', filters.PaymentStatus);

  return this.http.get(`${this.cartBaseUrls}/getAllServiceOrders`, {
    params,
    ...this.global.gettoken()
  });
}





sendOtp(orderId: string, serviceId: string) {

  return this.http.post(
    `${this.cartBaseUrls}/requestOtp/${orderId}/${serviceId}`,
    {},
    this.global.gettoken()
  );

}



updateServiceStatus(
  orderId: string,
  serviceId: string,
  body: any
) {

  return this.http.post(
    `${this.cartBaseUrls}/updateServiceStatus/${orderId}/${serviceId}`,
    body,
    this.global.gettoken()
  );

}





verifyOtpAndComplete(
  orderId: string,
  serviceId: string,
  body: any
) {

  return this.http.post(
    `${this.cartBaseUrls}/verifyOtpAndComplete/${orderId}/${serviceId}`,
    body,
    this.global.gettoken()
  );

}
  
}