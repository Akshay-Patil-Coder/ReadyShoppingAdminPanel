// service-provider-slot-and-order-management.ts
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { DoorstepProviderservice } from '../../services-doorstep/doorstep-providerservice';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { DoorstepProductservice } from '../../services-doorstep/doorstep-productservice';
import { Appointmentsmanagement } from '../../services-doorstep/appointmentsmanagement';
import { DoorstepTimeSlot } from '../../services-doorstep/doorstep-time-slot';
import { fromEvent, Subject } from 'rxjs';
import { debounceTime, takeUntil, filter, map } from 'rxjs/operators';

@Component({
  selector: 'app-service-provider-slot-and-order-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './service-provider-slot-and-order-management.html',
  styleUrl: './service-provider-slot-and-order-management.scss'
})
export class ServiceProviderSlotAndOrderManagement implements OnInit, OnDestroy {
  
  serviceProviderImage: any;
  serviceProductImage: any;

  serviceProviderList: any[] = [];
  filteredProviders: any[] = [];

  headServices: any[] = [];
  allsubNewServices: any[] = [];

  searchText: string = '';
  searchHeadId: string = '';
  searchSubId: string = '';
  searchCity: string = '';

  selectedProvider: any = null;

  // ── Products with INFINITE SCROLL ──
  selectedProviderProducts: any[] = [];
  filteredModalProducts: any[] = [];
  productsLoading: boolean = false;
  productFilter: string = 'all';
  productSearch: string = '';

  // ── Infinite Scroll Pagination (NEW) ──
  currentProductPage: number = 1;
  productsPerPage: number = 10;
  hasMoreProducts: boolean = true;
  totalProductsCount: number = 0;
  private destroy$ = new Subject<void>();
  private productListScrollListener: any = null;

  // ── ORIGINAL VARIABLES (NOT CHANGED) ──
  companyId: string = '';
  providerId: string = '';

  updateDate: any = new Date();
  ServiceProviderId: string = '';
  ServiceProductId: string = '';

  AvailableSlots: any[] = [];
  BookingSlots: any[] = [];

  selectedOrder: any = null;
  loading: boolean = false;
  opd_time: any = [null, null];
  daysArr: any = [];
  serviceTime: any;

  constructor(
    private router: Router,
    private toaster: ToastrService,
    private global: Globalservice,
    private productService: DoorstepProductservice,
    private Appointmentsmanagementservice: Appointmentsmanagement,
    private doorsteptimeslot: DoorstepTimeSlot,
  ) {
    this.serviceProviderImage = this.global.serviceProviderImage;
    this.serviceProductImage = this.global.serviceProductImage;
  }

  ngOnInit(): void {
    this.companyId = localStorage.getItem('companyId') || '';
    this.providerId = localStorage.getItem('ServiceProviderId') || '';

    if (this.providerId) {
      this.selectedProvider = { _id: this.providerId };
      this.loadProductsForProvider(this.providerId, true);
      setTimeout(() => {
        this.setupProductScrollListener();
      }, 200);
    } else {
      this.toaster.error('Provider not found');
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.removeProductScrollListener();
  }

  // ═══════════════════════════════════════════════════════════
  //  NEW: INFINITE SCROLL FOR PRODUCTS
  // ═══════════════════════════════════════════════════════════

  setupProductScrollListener() {
    this.removeProductScrollListener();
    
    const productList = document.querySelector('.product-list');
    if (!productList) return;

    this.productListScrollListener = fromEvent(productList, 'scroll')
      .pipe(
        debounceTime(200),
        map(() => this.isProductListNearBottom()),
        filter(isNearBottom => isNearBottom && !this.productsLoading && this.hasMoreProducts && this.productFilter === 'all' && !this.productSearch),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.loadMoreProducts();
      });
  }

  private isProductListNearBottom(): boolean {
    const productList = document.querySelector('.product-list');
    if (!productList) return false;
    
    const scrollTop = productList.scrollTop;
    const scrollHeight = productList.scrollHeight;
    const clientHeight = productList.clientHeight;
    const threshold = 100;
    
    return scrollTop + clientHeight >= scrollHeight - threshold;
  }

  private removeProductScrollListener() {
    if (this.productListScrollListener) {
      this.productListScrollListener.unsubscribe();
      this.productListScrollListener = null;
    }
  }

  // NEW: Load products with pagination
  loadProductsForProvider(providerId: string, reset: boolean = true): void {
    if (this.productsLoading) return;

    if (reset) {
      this.currentProductPage = 1;
      this.selectedProviderProducts = [];
      this.filteredModalProducts = [];
      this.hasMoreProducts = true;
      this.totalProductsCount = 0;
    }

    this.productsLoading = true;

    this.productService.getserviceProductByProviderId(providerId, this.currentProductPage, this.productsPerPage)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('Products not found');
            this.productsLoading = false;
            return;
          }

          const newProducts = result?.data || [];
          this.totalProductsCount = result?.total || 0;

          if (reset) {
            this.selectedProviderProducts = newProducts;
          } else {
            this.selectedProviderProducts = [...this.selectedProviderProducts, ...newProducts];
          }

          this.hasMoreProducts = this.selectedProviderProducts.length < this.totalProductsCount;
          this.productsLoading = false;
          this.applyModalFilters();
        },
        error: () => {
          this.toaster.error('Products not found');
          this.productsLoading = false;
        }
      });
  }

  // NEW: Load more products on scroll
  loadMoreProducts() {
    if (this.productsLoading || !this.hasMoreProducts) return;
    
    this.currentProductPage++;
    this.loadProductsForProvider(this.providerId, false);
  }

  // ═══════════════════════════════════════════════════════════
  //  ORIGINAL METHODS (NOT CHANGED - KEEP AS IS)
  // ═══════════════════════════════════════════════════════════

  SubmitTimeSlot() {
    if (!this.opd_time || this.opd_time.length < 2) {
      return this.toaster.error('Please select a valid OPD time range');
    }

    const startDate = new Date(this.opd_time[0]);
    const endDate = new Date(this.opd_time[1]);
    let result = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
      const matchingDay = this.daysArr.find((d: any) => d.Day === dayName && d.isDaySelected);

      if (matchingDay) {
        result.push({
          date: currentDate.toLocaleDateString('en-GB'),
          day: dayName,
          startTime: { ...matchingDay.startTime },
          endTime: { ...matchingDay.endTime }
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (!this.companyId || !this.ServiceProductId || !this.ServiceProviderId || !this.serviceTime || result.length === 0) {
      return this.toaster.error('Please provide all required data');
    }

    const data = {
      companyId: this.companyId,
      ServiceProductId: this.ServiceProductId,
      ServiceProviderId: this.ServiceProviderId,
      ServiceTime: this.serviceTime,
      opd_time: this.opd_time,
      DayTime: result
    };

    this.doorsteptimeslot.addAppointments(data).subscribe({
      next: (result: any) => {
        if (!result) {
          return this.toaster.error('Service slot not created');
        }
        this.toaster.success('Service slots created');
        this.router.navigate(['doorstep-service/manage-time-slot']);
      },
      error: (error: any) => {
        console.error('Error:', error);
        this.toaster.error('Service slot not created');
      }
    });
  }

  getOrders(slot: any) {
    const filters: any = {
      AppointmentId: slot?._id || null
    };

    this.Appointmentsmanagementservice.getServiceOrders(filters).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.success && res.data.length) {
          this.selectedOrder = res.data[0];
        } else {
          this.selectedOrder = null;
        }
      },
      error: (error: any) => {
        this.loading = false;
        this.toaster.error(error.error.message);
        console.error(error);
      }
    });
  }

  makeItBusy(slot: any, productId: string) {
    const TimeSlot = {
      ServiceStartTime: slot.ServiceStartTime,
      ServiceEndTime: slot.ServiceEndTime,
      date: this.updateDate
    };

    const data = {
      ServiceProviderId: this.providerId,
      ServiceProductId: productId,
      TimeSlot
    };

    this.Appointmentsmanagementservice.updateTimeSlotsBooking('booked', data).subscribe({
      next: () => {
        this.toaster.success('Slot booked');
        this.AvailableSlots = this.AvailableSlots.filter((s: any) =>
          !(s.ServiceStartTime === TimeSlot.ServiceStartTime &&
            s.ServiceEndTime === TimeSlot.ServiceEndTime)
        );
      },
      error: () => {
        this.toaster.error('Failed to update slot');
      }
    });
  }

  cancelAppointment(cancelAppointmentSlot: any) {
    const TimeSlot = {
      ServiceStartTime: cancelAppointmentSlot.ServiceStartTime,
      ServiceEndTime: cancelAppointmentSlot.ServiceEndTime,
      date: this.updateDate
    };

    const data = {
      ServiceProviderId: this.ServiceProviderId,
      ServiceProductId: this.ServiceProductId,
      TimeSlot
    };

    this.Appointmentsmanagementservice.updateTimeSlotsBooking('unbooked', data).subscribe({
      next: (result: any) => {
        if (!result) {
          return this.toaster.error('Failed to cancel slot');
        }
        this.toaster.success('Successfully cancelled the slot');
        this.BookingSlots = this.BookingSlots.filter((slot: any) =>
          !(slot.ServiceStartTime === TimeSlot.ServiceStartTime &&
            slot.ServiceEndTime === TimeSlot.ServiceEndTime)
        );
      },
      error: (error: any) => {
        this.toaster.error('Failed to cancel slot');
        console.error(error.message, 'cancel time slot');
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  FILTER METHODS (SLIGHTLY MODIFIED TO RESET PAGINATION)
  // ═══════════════════════════════════════════════════════════

  setProductFilter(filter: string): void {
    this.productFilter = filter;
    // Reset pagination when filter changes
    if (filter !== 'all') {
      this.hasMoreProducts = false;
    } else if (!this.productSearch) {
      this.hasMoreProducts = this.selectedProviderProducts.length < this.totalProductsCount;
    }
    this.applyModalFilters();
  }

  filterModalProducts(): void {
    this.applyModalFilters();
    // Reset infinite scroll when search is active
    if (this.productSearch) {
      this.hasMoreProducts = false;
    } else if (this.productFilter === 'all') {
      this.hasMoreProducts = this.selectedProviderProducts.length < this.totalProductsCount;
    }
  }

  applyModalFilters(): void {
    const query = this.productSearch?.toLowerCase().trim();
    this.filteredModalProducts = this.selectedProviderProducts.filter(product => {
      const matchStatus =
        this.productFilter === 'all' ||
        (this.productFilter === 'active' && product.isActive) ||
        (this.productFilter === 'pending' && !product.isActive);

      const matchSearch = !query || product.ServiceName?.toLowerCase().includes(query);

      return matchStatus && matchSearch;
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  NAVIGATION (ORIGINAL - NOT CHANGED)
  // ═══════════════════════════════════════════════════════════

  manageAppointments(productId: string): void {
    try {
      this.router.navigate(
        ['doorstep-service/appointments-management'],
        { queryParams: { product_id: productId, ServiceProviderId: this.selectedProvider?._id } }
      );
    } catch (error) {
      console.error(error);
    }
  }

  manageTimeSlot(productId: string, serviceTime: string, ServiceProviderId: string): void {
    try {
      this.router.navigate(
        ['doorstep-service/time-slot-managment'],
        { queryParams: { product_id: productId, serviceTime, ServiceProviderId: ServiceProviderId } }
      );
    } catch (error) {
      console.error(error);
    }
  }
}