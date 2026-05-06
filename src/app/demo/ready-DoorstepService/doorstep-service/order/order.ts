import { Component, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe, DatePipe, DecimalPipe } from '@angular/common';
import { OrderService } from '../../services-doorstep/order-service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [CommonModule, TitleCasePipe, DatePipe, DecimalPipe],
  templateUrl: './order.html',
  styleUrl: './order.scss'
})
export class Order implements OnInit {

  orders: any[] = [];
  isLoading = false;
  expandedOrderId: string | null = null;

  currentPage = 1;
  pageSize = 5;

  get totalOrders(): number { return this.orders.length; }
  get totalPages(): number { return Math.ceil(this.orders.length / this.pageSize); }
  get pageNumbers(): number[] { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }
  get paginatedOrders(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.orders.slice(start, start + this.pageSize);
  }

  constructor(
    private orderService: OrderService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      let providerId = params['providerId'];

      // FIX: If no providerId in route (e.g. provider logged in via sidebar nav),
      // fall back to their own ID stored in localStorage
      if (!providerId) {
        providerId = localStorage.getItem('ServiceProviderId');
      } else {
        let role = localStorage.getItem('role')?.toLowerCase()
        if (role !== 'company' && role !== 'admin') {
          this.router.navigate(['not-found']);
          return ;
        }
      }

      if (!providerId) {
        // Still no ID — redirect back to order management
        console.error('No provider ID found. Redirecting...');
        this.router.navigate(['/doorstep-service/service-order-management']);
        return;
      }

      this.loadOrders(providerId);
    });
  }

  loadOrders(providerId: string) {
    this.isLoading = true;
    this.orderService.getAllServiceOrders(providerId).subscribe({
      next: (res: any) => {
        this.orders = res.data || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.isLoading = false;
      }
    });
  }

  toggleOrder(orderId: string) {
    this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
  }


  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.expandedOrderId = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getOrderNumber(indexOnPage: number): number {
    return (this.currentPage - 1) * this.pageSize + indexOnPage + 1;
  }

  getInitials(name: string = ''): string {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }

  getLastStatus(service: any) {
    const statuses = service?.OrderStatus || [];
    return statuses[statuses.length - 1];
  }

  isOrderComplete(service: any): boolean {
    return service?.OrderStatus?.some((s: any) =>
      s.Status === 'COMPLETED' || s.Status === 'CANCELLED'
    );
  }

  isStatusDone(status: string): boolean {
    return ['INITIATED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(status);
  }

  getPaymentBadgeClass(status: string): string {
    const map: Record<string, string> = {
      SUCCESS: 'badge-success',
      FAILED: 'badge-danger',
      PENDING: 'badge-warning',
      REFUNDED: 'badge-info',
    };
    return map[status] || 'badge-info';
  }

  getTimelineDotClass(status: string): string {
    const map: Record<string, string> = {
      INITIATED: 'tl-dot-done',
      CONFIRMED: 'tl-dot-done',
      IN_PROGRESS: 'tl-dot-done',
      COMPLETED: 'tl-dot-done',
      CANCELLED: 'tl-dot-cancelled',
    };
    return map[status] || 'tl-dot-done';
  }

  onImgError(event: any) {
    event.target.style.display = 'none';
  }

  getTotalServices(): number {
    return this.orders.reduce((sum, o) => sum + (o.Services?.length || 0), 0);
  }

  getTotalRevenue(): number {
    return this.orders.reduce((sum, o) => sum + (o.FinalCartPrice || 0), 0);
  }

  getTotalDiscount(): number {
    return this.orders.reduce((sum, o) => sum + (o.DiscountCartPrice || 0), 0);
  }
}