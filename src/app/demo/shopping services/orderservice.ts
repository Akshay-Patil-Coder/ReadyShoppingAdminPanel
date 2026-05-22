import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Injectable({
  providedIn: 'root'
})
export class Orderservice {
  companyId: any;

  constructor(private http: HttpClient, private globalservice: Globalservice) {
    this.companyId = localStorage.getItem('companyId');
  }

  getOrders() {
    return this.http.get(
      `${this.globalservice.baseUrl}/productcart/getAllOrders?companyId=${this.globalservice.companyId}`,
      this.globalservice.gettoken()
    );
  }

  getuserorderdetails(OrderId: any) {
    return this.http.get(
      `${this.globalservice.baseUrl}/productcart/getAllOrders?companyId=${this.globalservice.companyId}&OrderId=${OrderId}`,
      this.globalservice.gettoken()
    );
  }

  /* ===== STATUS UPDATE ===== */
  updateProductStatus(payload: any) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/updateProductStatus`,
      payload,
      this.globalservice.gettoken()
    );
  }

  updateCODOrderStatus(payload: any) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/cod/update-status`,
      payload,
      this.globalservice.gettoken()
    );
  }

  /* ===== OTP — Single Product ===== */
  requestOtpForProduct(orderId: string, productId: string) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/${orderId}/products/${productId}/request-otp`,
      {},
      this.globalservice.gettoken()
    );
  }

  resendOtpForProduct(orderId: string, productId: string) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/${orderId}/products/${productId}/resend-otp`,
      {},
      this.globalservice.gettoken()
    );
  }

  verifyOtpForProduct(orderId: string, productId: string, otp: string) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/${orderId}/products/${productId}/verify-otp`,
      { otp },
      this.globalservice.gettoken()
    );
  }

  /* ===== OTP — Full Order ===== */
  requestOtpForFullOrder(orderId: string) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/${orderId}/request-otp`,
      {},
      this.globalservice.gettoken()
    );
  }

  resendOtpForFullOrder(orderId: string) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/${orderId}/resend-otp`,
      {},
      this.globalservice.gettoken()
    );
  }

  verifyOtpForFullOrder(orderId: string, otp: string) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/${orderId}/verify-otp`,
      { otp },
      this.globalservice.gettoken()
    );
  }

  /* ===== COD ===== */
  confirmCODCollection(payload: any) {
    return this.http.post(
      `${this.globalservice.baseUrl}/productcart/cod/collect`,
      payload,
      this.globalservice.gettoken()
    );
  }
}