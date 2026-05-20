// manage-appointments.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { DoorstepProviderservice } from '../../services-doorstep/doorstep-providerservice';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { DoorstepProductservice } from '../../services-doorstep/doorstep-productservice';
import { fromEvent, Subject } from 'rxjs';
import { debounceTime, takeUntil, filter, map } from 'rxjs/operators';

@Component({
  selector: 'app-manage-appointments',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './manage-appointments.html',
  styleUrl: './manage-appointments.scss'
})
export class ManageAppointments implements OnInit, OnDestroy {

  // ── Image base paths ──
  serviceProviderImage: any;
  serviceProductImage: any;

  // ── Provider lists ──
  serviceProviderList: any[] = [];
  filteredProviders: any[] = [];

  // ── Head / Sub categories ──
  headServices: any[] = [];
  allsubNewServices: any[] = [];

  // ── Filter state ──
  searchText: string = '';
  searchHeadId: string = '';
  searchSubId: string = '';
  searchCity: string = '';

  // ── Modal state ──
  showModal: boolean = false;
  selectedProvider: any = null;

  // ── Products inside modal with INFINITE SCROLL ──
  selectedProviderProducts: any[] = [];
  filteredModalProducts: any[] = [];
  productsLoading: boolean = false;
  productFilter: string = 'all';   // 'all' | 'active' | 'pending'
  productSearch: string = '';

  // ── Infinite Scroll Pagination for Products ──
  currentProductPage: number = 1;
  productsPerPage: number = 10;
  hasMoreProducts: boolean = true;
  totalProductsCount: number = 0;
  private destroy$ = new Subject<void>();
  private modalScrollListener: any = null;

  constructor(
    private router: Router,
    private toaster: ToastrService,
    private global: Globalservice,
    private providerService: DoorstepProviderservice,
    private categoryService: Categoryservice,
    private productService: DoorstepProductservice
  ) {
    this.serviceProviderImage = this.global.serviceProviderImage;
    this.serviceProductImage = this.global.serviceProductImage;
  }

  ngOnInit(): void {
    this.loadHeadServices();
    this.getAllProviders();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.removeModalScrollListener();
  }

  // ────────────────────────────────────────────────
  //  DATA LOADING
  // ────────────────────────────────────────────────

  loadHeadServices(): void {
    try {
      this.categoryService.getServiceCategoryTree().subscribe({
        next: (result: any) => {
          if (result) {
            this.headServices = result.data[0].subcategories;
          }
        },
        error: () => this.toaster.error('Failed to load categories')
      });
    } catch (error) {
      console.error(error);
    }
  }

 trackByProduct(index: number, item: any): string {
  return item?._id || index.toString();
}

  getAllProviders(): void {
    try {
      this.serviceProviderList = [];
      this.filteredProviders = [];
      this.providerService.getServiceProvider().subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('Service providers not found');
          this.serviceProviderList = result.data;
          this.filteredProviders = [...this.serviceProviderList];
        },
        error: () => this.toaster.error('Service providers not found')
      });
    } catch (error: any) {
      console.error(error.message);
    }
  }

  async newsubserviceList(_id: any, categoryName: any): Promise<void> {
    try {
      const result: any = await this.categoryService.getSubSevicesCategory(_id).toPromise();
      if (result.data && result.data.length > 0) {
        for (const data of result.data) {
          await this.newsubserviceList(data._id, data.serviceCategoryName);
        }
      } else {
        if (!this.allsubNewServices.some((cat: any) => cat.id === _id)) {
          this.allsubNewServices.push({ id: _id, name: categoryName });
        }
      }
    } catch (error) {
      console.error('Error in newsubserviceList:', error);
    }
  }

  // ────────────────────────────────────────────────
  //  LOAD PRODUCTS WITH INFINITE SCROLL
  // ────────────────────────────────────────────────

  loadProductsForProvider(providerId: string, reset: boolean = true) {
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

          // Check if more products exist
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

  // loadMoreProducts() {
  //   if (this.productsLoading || !this.hasMoreProducts) return;

  //   this.currentProductPage++;
  //   this.loadProductsForProvider(this.selectedProvider?._id, false);
  // }

  // ────────────────────────────────────────────────
  //  MODAL SCROLL LISTENER
  // ────────────────────────────────────────────────


  loadMoreProducts() {

  if (this.productsLoading || !this.hasMoreProducts) return;

  const modalBody: any = document.querySelector('.at-modal-body');

  // save current scroll position
  const currentScroll = modalBody?.scrollTop || 0;

  this.currentProductPage++;

  this.productsLoading = true;

  this.productService
    .getserviceProductByProviderId(
      this.selectedProvider?._id,
      this.currentProductPage,
      this.productsPerPage
    )
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (result: any) => {

        const newProducts = result?.data || [];

        this.totalProductsCount = result?.total || 0;

        // append only
        this.selectedProviderProducts = [
          ...this.selectedProviderProducts,
          ...newProducts
        ];

        this.hasMoreProducts =
          this.selectedProviderProducts.length < this.totalProductsCount;

        this.applyModalFilters();

        this.productsLoading = false;

        // restore scroll after DOM render
        setTimeout(() => {
          if (modalBody) {
            modalBody.scrollTop = currentScroll;
          }
        }, 0);
      },

      error: () => {
        this.productsLoading = false;
      }
    });
}

  setupModalScrollListener() {
    this.removeModalScrollListener();

    const modalBody = document.querySelector('.at-modal-body');
    if (!modalBody) return;

    this.modalScrollListener = fromEvent(modalBody, 'scroll')
      .pipe(
        debounceTime(200),
        map(() => this.isModalNearBottom()),
        filter(isNearBottom => isNearBottom && !this.productsLoading && this.hasMoreProducts && this.productFilter === 'all' && !this.productSearch),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.loadMoreProducts();
      });
  }

  private isModalNearBottom(): boolean {
    const modalBody = document.querySelector('.at-modal-body');
    if (!modalBody) return false;

    const scrollTop = modalBody.scrollTop;
    const scrollHeight = modalBody.scrollHeight;
    const clientHeight = modalBody.clientHeight;
    const threshold = 100;

    return scrollTop + clientHeight >= scrollHeight - threshold;
  }

  private removeModalScrollListener() {
    if (this.modalScrollListener) {
      this.modalScrollListener.unsubscribe();
      this.modalScrollListener = null;
    }
  }

  // ────────────────────────────────────────────────
  //  FILTER — PROVIDER LIST
  // ────────────────────────────────────────────────

  filterProviders(): void {
    const text = this.searchText?.toLowerCase().trim();
    const city = this.searchCity?.toLowerCase().trim();

    this.filteredProviders = this.serviceProviderList.filter(p => {
      const matchText = !text ||
        `${p.FirstName} ${p.LastName}`.toLowerCase().includes(text) ||
        p.Email?.toLowerCase().includes(text) ||
        p.Phone?.includes(text);

      const matchCity = !city || p.City?.toLowerCase().includes(city);

      return matchText && matchCity;
    });
  }

  onHeadCategoryChange(): void {
    this.allsubNewServices = [];
    this.searchSubId = '';

    if (!this.searchHeadId) {
      this.getAllProviders();
      return;
    }

    try {
      this.serviceProviderList = [];
      this.filteredProviders = [];
      this.providerService.getServiceProviderByHeadId(this.searchHeadId).subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('Service providers not found');
          this.serviceProviderList = result.data;
          this.filteredProviders = [...this.serviceProviderList];
        },
        error: () => this.toaster.error('Service providers not found')
      });
    } catch (error: any) {
      console.error(error.message);
    }

    this.newsubserviceList(this.searchHeadId, '');
  }

  filterBySubCategory(): void {
    if (!this.searchSubId) {
      this.onHeadCategoryChange();
      return;
    }
    try {
      this.serviceProviderList = [];
      this.filteredProviders = [];
      this.providerService.getServiceProviderBySubId(this.searchSubId).subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('Service providers not found');
          this.serviceProviderList = result.data;
          this.filteredProviders = [...this.serviceProviderList];
        },
        error: () => this.toaster.error('Service providers not found')
      });
    } catch (error: any) {
      console.error(error.message);
    }
  }

  resetFilter(): void {
    this.searchText = '';
    this.searchHeadId = '';
    this.searchSubId = '';
    this.searchCity = '';
    this.allsubNewServices = [];
    this.getAllProviders();
  }

  // ────────────────────────────────────────────────
  //  MODAL
  // ────────────────────────────────────────────────

  openProviderModal(provider: any): void {
    this.selectedProvider = provider;
    this.showModal = true;
    this.productFilter = 'all';
    this.productSearch = '';
    this.selectedProviderProducts = [];
    this.filteredModalProducts = [];
    this.hasMoreProducts = true;
    this.currentProductPage = 1;

    // Load products with pagination
    this.loadProductsForProvider(provider._id, true);

    // Setup scroll listener after modal is rendered
    setTimeout(() => {
      this.setupModalScrollListener();
    }, 200);
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedProvider = null;
    this.selectedProviderProducts = [];
    this.filteredModalProducts = [];
    this.productSearch = '';
    this.productFilter = 'all';
    this.hasMoreProducts = true;
    this.currentProductPage = 1;
    this.removeModalScrollListener();
  }

  // ────────────────────────────────────────────────
  //  FILTER — MODAL PRODUCTS
  // ────────────────────────────────────────────────

  setProductFilter(filter: string): void {
    this.productFilter = filter;
    this.applyModalFilters();
  }

  filterModalProducts(): void {
    this.applyModalFilters();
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

  // ────────────────────────────────────────────────
  //  NAVIGATION
  // ────────────────────────────────────────────────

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