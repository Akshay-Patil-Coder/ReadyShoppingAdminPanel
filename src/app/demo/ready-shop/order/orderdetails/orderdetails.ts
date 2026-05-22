import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDropdownModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Orderservice } from 'src/app/demo/shopping services/orderservice';

@Component({
  selector: 'app-orderdetails',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    FormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './orderdetails.html',
  styleUrl: './orderdetails.scss'
})
export class Orderdetails implements OnInit {
  isModalOpen = false;
  productId: any;
  data: any;
  expandedIndex: number | null = null;
  freeServiceOpen = true;
  paidServiceOpen = false;
  showFullJourney: { [key: number]: boolean } = {};

  /* ============== Per-product state ============== */
  selectedNextStatus: { [productId: string]: string } = {};
  cancelReason: { [productId: string]: string } = {};
  statusUpdating: { [productId: string]: boolean } = {};

  /* ============== Bulk update state ============== */
  bulkNextStatus: string = '';
  bulkCancelReason: string = '';
  bulkUpdating: boolean = false;

  /* ============== OTP modals state ============== */
  productOtpModalOpen = false;
  otpProduct: any = null;
  productOtpInput = '';
  productOtpSent = false;
  productOtpLoading = false;

  fullOrderOtpModalOpen = false;
  fullOrderOtpInput = '';
  fullOrderOtpSent = false;
  fullOrderOtpLoading = false;

  codCollectLoading = false;

  /* ============== Transition maps (backend mirror) ============== */
  ONLINE_TRANSITIONS: { [key: string]: string[] } = {
    INITIATED:      ['PENDING', 'ASSIGNED', 'CANCELED'],
    PENDING:        ['ASSIGNED', 'SHIPPED', 'CANCELED'],
    ASSIGNED:       ['SHIPPED', 'CANCELED'],
    SHIPPED:        ['OUTFORDELIVERY', 'CANCELED'],
    OUTFORDELIVERY: ['CANCELED', 'RETURN'],
    DELIVERED:      [],
    CANCELED:       [],
    RETURN:         []
  };

  COD_TRANSITIONS: { [key: string]: string[] } = {
    INITIATED:      ['ASSIGNED', 'CANCELED'], 
    PENDING:        ['ASSIGNED', 'CANCELED'],
    ASSIGNED:       ['OUTFORDELIVERY', 'CANCELED'],
    OUTFORDELIVERY: ['CANCELED']
  };

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    this.loadorderbyid();
  }

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private modalService: NgbModal,
    private orderservice: Orderservice,
    private globalservice: Globalservice,
    private route: ActivatedRoute
  ) { }

  loadorderbyid() {
    try {
      this.orderservice.getuserorderdetails(this.productId).subscribe({
        next: (result: any) => {
          this.data = result?.data[0];
        }
      });
    } catch (error: any) {
      console.error('Exception error', error);
    }
  }

  getImageUrl(fileName: string): string {
    try {
      return `${this.globalservice.baseUrl}/ProductImage/${fileName}`;
    } catch (err) {
      console.error('❌ getImageUrl failed:', err);
      return '';
    }
  }

  toggleAccordion(idx: number) {
    this.expandedIndex = this.expandedIndex === idx ? null : idx;
  }

  getTotalServiceAmount(paidservice: any[]) {
    let amount = paidservice.reduce((total: number, eachservice: any) => {
      return total + (eachservice.ProductServiceAmount || 0);
    }, 0);
    if (amount) return `₹${amount}`;
    return '';
  }

  openModal() { this.isModalOpen = true; }
  closeModal() { this.isModalOpen = false; }

  orderFlow: string[] = ['INITIATED', 'PENDING', 'ASSIGNED', 'SHIPPED', 'OUTFORDELIVERY', 'DELIVERED', 'RETURN', 'CANCELED'];

  getCurrentStatus(product: any): string {
    return product?.OrderStatus?.[product.OrderStatus.length - 1]?.Status;
  }

  getStatusIndex(status: string): number {
    return this.orderFlow.indexOf(status);
  }

  getCanceledIndex(product: any): number {
    return product?.OrderStatus?.findIndex((s: any) => s.Status === 'CANCELED');
  }

  isCanceled(status: string, product: any): boolean {
    const canceledIndex = this.getCanceledIndex(product);
    if (canceledIndex === -1) return false;
    const statusIndex = product.OrderStatus.findIndex((s: any) => s.Status === status);
    return statusIndex <= canceledIndex;
  }

  isActive(status: string, product: any): boolean {
    const canceledIndex = this.getCanceledIndex(product);
    if (canceledIndex !== -1) return false;
    const currentStatus = this.getCurrentStatus(product);
    if (currentStatus === 'SHIPPED' || currentStatus === 'DELIVERED' || currentStatus === 'RETURN') {
      return false;
    }
    return status === currentStatus;
  }

  isCompleted(status: string, product: any): boolean {
    const canceledIndex = this.getCanceledIndex(product);
    const currentStatus = this.getCurrentStatus(product);
    if (canceledIndex !== -1) return false;
    if (currentStatus === 'RETURN') {
      return this.getStatusIndex(status) <= this.getStatusIndex('SHIPPED');
    }
    return this.getStatusIndex(status) <= this.getStatusIndex(currentStatus);
  }

  getTimelineStatuses(orderStatus: any[]) {
    const timelines = [];
    let temp: any[] = [];
    orderStatus.forEach(s => {
      temp.push(s);
      if (s.Status === 'CANCELED' || s.Status === 'RETURN') {
        timelines.push([...temp]);
        temp = [];
      }
    });
    if (temp.length > 0) timelines.push([...temp]);
    return timelines;
  }

  isReturned(status: string): boolean {
    return status === 'RETURN';
  }

  toggleJourney(idx: number) {
    this.showFullJourney[idx] = !this.showFullJourney[idx];
  }

  getLatestStatusClass(product: any): string {
    const status = product?.OrderStatus?.[product.OrderStatus.length - 1]?.Status;
    switch (status) {
      case 'INITIATED':
      case 'PLACED':
      case 'ASSIGNED':
        return 'ls-placed';
      case 'PENDING':
        return 'ls-processing';
      case 'SHIPPED':
      case 'OUTFORDELIVERY':
        return 'ls-shipped';
      case 'DELIVERED':
        return 'ls-delivered';
      case 'RETURN':
        return 'ls-returned';
      case 'CANCELED':
        return 'ls-canceled';
      default:
        return 'ls-default';
    }
  }

  /* ===================== HELPERS ===================== */

  isCODOrder(): boolean {
    return this.data?.PaymentSession?.paymentGateway === 'COD';
  }

  /* ===================== PAYMENT TYPE HELPERS ===================== */

  getPaymentTypeLabel(): string {
    if (this.isCODOrder()) return 'Cash on Delivery (COD)';
    const gateway = this.data?.PaymentSession?.paymentGateway;
    if (gateway === 'Paytm') return 'Online Payment (Paytm)';
    return gateway || 'Unknown';
  }

  getPaymentTypeIcon(): string {
    return this.isCODOrder() ? '💵' : '💳';
  }

  getPaymentStatusLabel(): string {
    const st = this.data?.PaymentSession?.status;
    switch (st) {
      case 'SUCCESS':   return this.isCODOrder() ? 'Cash Collected' : 'Payment Received';
      case 'PENDING':   return this.isCODOrder() ? 'Cash Pending (collect on delivery)' : 'Payment Pending';
      case 'INITIATED': return 'Payment Initiated (not yet completed)';
      case 'FAILED':    return 'Payment Failed';
      case 'EXPIRED':   return 'Payment Expired';
      default:          return st || '—';
    }
  }

  getPaymentStatusColor(): string {
    const st = this.data?.PaymentSession?.status;
    if (st === 'SUCCESS') return 'success';
    if (st === 'PENDING' || st === 'INITIATED') return 'pending';
    return 'failed';
  }

  /* ===================== STATUS ACTION HELPERS ===================== */

  getNextAllowedStatuses(product: any): string[] {
    const current = this.getCurrentStatus(product);
    const map = this.isCODOrder() ? this.COD_TRANSITIONS : this.ONLINE_TRANSITIONS;
    return map[current] || [];
  }

  canShowStatusActions(product: any): boolean {
    if (!product?.IsActive) return false;
    if (this.isCODOrder() && this.data?.PaymentSession?.status === 'SUCCESS') return false;
    return this.getNextAllowedStatuses(product).length > 0;
  }

  /* ===================== PER-PRODUCT UPDATE ===================== */

  updateStatus(product: any) {
    const newStatus = this.selectedNextStatus[product._id];
    if (!newStatus) {
      this.toastr.warning('Please select a status');
      return;
    }

    if (newStatus === 'CANCELED' &&
      !confirm('Are you sure you want to CANCEL this product?')) return;

    this.statusUpdating[product._id] = true;

    const isCOD = this.isCODOrder();
    const payload: any = {
      orderId: isCOD ? this.data.PaymentSession.orderId : this.data._id,
      NewStatus: newStatus,
      ProductIds: [product._id],
      Reason: this.cancelReason[product._id] || null
    };

    const api$ = isCOD
      ? this.orderservice.updateCODOrderStatus(payload)
      : this.orderservice.updateProductStatus(payload);

    api$.subscribe({
      next: (res: any) => {
        this.toastr.success(res?.message || 'Status updated');
        this.selectedNextStatus[product._id] = '';
        this.cancelReason[product._id] = '';
        this.statusUpdating[product._id] = false;
        this.loadorderbyid();
      },
      error: (err) => {
        this.toastr.error(err?.error?.message || 'Failed to update status');
        this.statusUpdating[product._id] = false;
      }
    });
  }

  /* ===================== BULK UPDATE (ALL PRODUCTS) ===================== */

  getUniqueActiveStatuses(): string[] {
    if (!this.data?.Products?.length) return [];
    const set = new Set<string>();
    this.data.Products
      .filter((p: any) => p.IsActive)
      .forEach((p: any) => {
        const st = this.getCurrentStatus(p);
        if (st) set.add(st);
      });
    return Array.from(set);
  }

  getBulkAllowedStatuses(): string[] {
    const unique = this.getUniqueActiveStatuses();
    if (unique.length === 0) return [];

    const map = this.isCODOrder() ? this.COD_TRANSITIONS : this.ONLINE_TRANSITIONS;

    if (unique.length === 1) {
      return map[unique[0]] || [];
    }

    let common: string[] | null = null;
    for (const status of unique) {
      const allowed = map[status] || [];
      if (common === null) {
        common = [...allowed];
      } else {
        common = common.filter(s => allowed.includes(s));
      }
    }
    return common || [];
  }

  canShowBulkActions(): boolean {
    if (!this.data?.Products?.length) return false;
    if (this.isCODOrder() && this.data?.PaymentSession?.status === 'SUCCESS') return false;
    return this.getBulkAllowedStatuses().length > 0;
  }

  bulkUpdateStatus() {
    if (!this.bulkNextStatus) {
      this.toastr.warning('Please select a status');
      return;
    }

    const confirmMsg = this.bulkNextStatus === 'CANCELED'
      ? 'Are you sure you want to CANCEL ALL active products in this order?'
      : `Move all eligible products to ${this.bulkNextStatus}?`;

    if (!confirm(confirmMsg)) return;

    this.bulkUpdating = true;

    const isCOD = this.isCODOrder();
    const payload: any = {
      orderId: isCOD ? this.data.PaymentSession.orderId : this.data._id,
      NewStatus: this.bulkNextStatus,
      Reason: this.bulkCancelReason || null
    };

    const api$ = isCOD
      ? this.orderservice.updateCODOrderStatus(payload)
      : this.orderservice.updateProductStatus(payload);

    api$.subscribe({
      next: (res: any) => {
        this.toastr.success(res?.message || 'All products updated');
        this.bulkNextStatus = '';
        this.bulkCancelReason = '';
        this.bulkUpdating = false;
        this.loadorderbyid();
      },
      error: (err) => {
        this.toastr.error(err?.error?.message || 'Bulk update failed');
        this.bulkUpdating = false;
      }
    });
  }

  /* ===================== SINGLE PRODUCT OTP ===================== */

  canRequestProductOtp(product: any): boolean {
    return !this.isCODOrder() && this.getCurrentStatus(product) === 'OUTFORDELIVERY';
  }

  openProductOtp(product: any) {
    this.otpProduct = product;
    this.productOtpInput = '';
    this.productOtpSent = false;
    this.productOtpModalOpen = true;
  }

  closeProductOtp() {
    this.productOtpModalOpen = false;
    this.otpProduct = null;
    this.productOtpInput = '';
    this.productOtpSent = false;
  }

  sendProductOtp() {
    if (!this.otpProduct) return;
    this.productOtpLoading = true;
    this.orderservice.requestOtpForProduct(this.data._id, this.otpProduct._id).subscribe({
      next: (res: any) => {
        this.toastr.success(res?.message || 'OTP sent to customer');
        this.productOtpSent = true;
        this.productOtpLoading = false;
      },
      error: (err) => {
        this.toastr.error(err?.error?.message || 'Failed to send OTP');
        this.productOtpLoading = false;
      }
    });
  }

  verifyProductOtp() {
    if (!this.productOtpInput?.toString().trim()) {
      this.toastr.warning('Please enter OTP');
      return;
    }
    this.productOtpLoading = true;
    this.orderservice
      .verifyOtpForProduct(this.data._id, this.otpProduct._id, this.productOtpInput)
      .subscribe({
        next: (res: any) => {
          this.toastr.success(res?.message || 'Product delivered');
          this.closeProductOtp();
          this.productOtpLoading = false;
          this.loadorderbyid();
        },
        error: (err) => {
          this.toastr.error(err?.error?.message || 'OTP verification failed');
          this.productOtpLoading = false;
        }
      });
  }

  /* ===================== FULL-ORDER OTP ===================== */

  hasAnyOutForDelivery(): boolean {
    return this.data?.Products?.some(
      (p: any) => p.IsActive && this.getCurrentStatus(p) === 'OUTFORDELIVERY'
    );
  }

  openFullOrderOtp() {
    this.fullOrderOtpInput = '';
    this.fullOrderOtpSent = false;
    this.fullOrderOtpModalOpen = true;
  }

  closeFullOrderOtp() {
    this.fullOrderOtpModalOpen = false;
    this.fullOrderOtpInput = '';
    this.fullOrderOtpSent = false;
  }

  sendFullOrderOtp() {
    this.fullOrderOtpLoading = true;
    this.orderservice.requestOtpForFullOrder(this.data._id).subscribe({
      next: (res: any) => {
        this.toastr.success(res?.message || 'OTP sent');
        this.fullOrderOtpSent = true;
        this.fullOrderOtpLoading = false;
      },
      error: (err) => {
        this.toastr.error(err?.error?.message || 'Failed to send OTP');
        this.fullOrderOtpLoading = false;
      }
    });
  }

  verifyFullOrderOtp() {
    if (!this.fullOrderOtpInput?.toString().trim()) {
      this.toastr.warning('Please enter OTP');
      return;
    }
    this.fullOrderOtpLoading = true;
    this.orderservice
      .verifyOtpForFullOrder(this.data._id, this.fullOrderOtpInput)
      .subscribe({
        next: (res: any) => {
          this.toastr.success(res?.message || 'Order delivered');
          this.closeFullOrderOtp();
          this.fullOrderOtpLoading = false;
          this.loadorderbyid();
        },
        error: (err) => {
          this.toastr.error(err?.error?.message || 'OTP verification failed');
          this.fullOrderOtpLoading = false;
        }
      });
  }

  /* ===================== COD COLLECTION ===================== */

  canCollectCOD(): boolean {
    if (!this.isCODOrder()) return false;
    if (this.data?.PaymentSession?.status === 'SUCCESS') return false;
    return this.data?.Products?.some(
      (p: any) =>
        p.IsActive &&
        ['OUTFORDELIVERY', 'ASSIGNED', 'PENDING'].includes(this.getCurrentStatus(p))
    );
  }

  collectCOD() {
    if (!confirm('Confirm CASH collection? This will mark eligible products as DELIVERED.')) return;
    this.codCollectLoading = true;
    const payload = { orderId: this.data.PaymentSession.orderId };
    this.orderservice.confirmCODCollection(payload).subscribe({
      next: (res: any) => {
        this.toastr.success(res?.message || 'COD collected & order delivered');
        this.codCollectLoading = false;
        this.loadorderbyid();
      },
      error: (err) => {
        this.toastr.error(err?.error?.message || 'COD collection failed');
        this.codCollectLoading = false;
      }
    });
  }
}