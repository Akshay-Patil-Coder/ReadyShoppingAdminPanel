
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { DoorstepProviderservice } from '../../services-doorstep/doorstep-providerservice';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { DoorstepProductservice } from '../../services-doorstep/doorstep-productservice';
@Component({
  selector: 'app-manage-appointments',
  imports: [CommonModule,ReactiveFormsModule,FormsModule],
  templateUrl: './manage-appointments.html',
  styleUrl: './manage-appointments.scss'
})
export class ManageAppointments implements OnInit {

  // ── Image base paths (same pattern as service-provider.ts) ──
  serviceProviderImage: any;
  serviceProductImage: any;

  // ── Provider lists ──
  serviceProviderList: any[] = [];
  filteredProviders: any[] = [];

  // ── Head / Sub categories (same as service-provider.ts) ──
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

  // ── Products inside modal ──
  selectedProviderProducts: any[] = [];
  filteredModalProducts: any[] = [];
  productsLoading: boolean = false;
  productFilter: string = 'all';   // 'all' | 'active' | 'pending'
  productSearch: string = '';

  constructor(
    private router: Router,
    private toaster: ToastrService,
    private global: Globalservice,
    private providerService: DoorstepProviderservice,
    private categoryService: Categoryservice,
    private productService:DoorstepProductservice
  ) {
    this.serviceProviderImage = this.global.serviceProviderImage;
    this.serviceProductImage  = this.global.serviceProductImage;
  }

  ngOnInit(): void {
    this.loadHeadServices();
    this.getAllProviders();
  }

  // ────────────────────────────────────────────────
  //  DATA LOADING
  // ────────────────────────────────────────────────

  /** Load all head categories for filter dropdown (mirrors service-provider.ts) */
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

  /** Fetch all service providers */
  getAllProviders(): void {
    try {
      this.serviceProviderList = [];
      this.filteredProviders   = [];
      this.providerService.getServiceProvider().subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('Service providers not found');
          this.serviceProviderList = result.data;
          this.filteredProviders   = [...this.serviceProviderList];
        },
        error: () => this.toaster.error('Service providers not found')
      });
    } catch (error: any) {
      console.error(error.message);
    }
  }

  /** Load sub-categories recursively for a selected head (mirrors service-provider.ts) */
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

  /** Load products for a specific provider (uses same API as time-slot-management.ts) */
  loadProductsForProvider(providerId: string): void {
    this.productsLoading         = true;
    this.selectedProviderProducts = [];
    this.filteredModalProducts   = [];
    try {
      this.productService.getserviceProductByProviderId(providerId).subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('Products not found');
            this.productsLoading = false;
            return;
          }
          this.selectedProviderProducts = result.data || [];
          this.productsLoading = false;
          this.applyModalFilters();
        },
        error: () => {
          this.toaster.error('Products not found');
          this.productsLoading = false;
        }
      });
    } catch (error: any) {
      console.error(error.message);
      this.productsLoading = false;
    }
  }

  // ────────────────────────────────────────────────
  //  FILTER — PROVIDER LIST
  // ────────────────────────────────────────────────

  /** Client-side filter across name, email, phone, city */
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

  /** Head category changed → reload sub-list + fetch by head */
  onHeadCategoryChange(): void {
    this.allsubNewServices = [];
    this.searchSubId       = '';

    if (!this.searchHeadId) {
      this.getAllProviders();
      return;
    }

    // Fetch providers by head category
    try {
      this.serviceProviderList = [];
      this.filteredProviders   = [];
      this.providerService.getServiceProviderByHeadId(this.searchHeadId).subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('Service providers not found');
          this.serviceProviderList = result.data;
          this.filteredProviders   = [...this.serviceProviderList];
        },
        error: () => this.toaster.error('Service providers not found')
      });
    } catch (error: any) {
      console.error(error.message);
    }

    // Build sub-category list
    this.newsubserviceList(this.searchHeadId, '');
  }

  /** Sub category changed → fetch by sub */
  filterBySubCategory(): void {
    if (!this.searchSubId) {
      this.onHeadCategoryChange();
      return;
    }
    try {
      this.serviceProviderList = [];
      this.filteredProviders   = [];
      this.providerService.getServiceProviderBySubId(this.searchSubId).subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('Service providers not found');
          this.serviceProviderList = result.data;
          this.filteredProviders   = [...this.serviceProviderList];
        },
        error: () => this.toaster.error('Service providers not found')
      });
    } catch (error: any) {
      console.error(error.message);
    }
  }

  /** Reset all filters back to default */
  resetFilter(): void {
    this.searchText    = '';
    this.searchHeadId  = '';
    this.searchSubId   = '';
    this.searchCity    = '';
    this.allsubNewServices = [];
    this.getAllProviders();
  }

  // ────────────────────────────────────────────────
  //  MODAL
  // ────────────────────────────────────────────────

  /** Open modal for a provider and load their products */
  openProviderModal(provider: any): void {
    this.selectedProvider     = provider;
    this.showModal            = true;
    this.productFilter        = 'all';
    this.productSearch        = '';
    this.selectedProviderProducts = [];
    this.filteredModalProducts    = [];
    this.loadProductsForProvider(provider._id);
  }

  /** Close the modal and reset state */
  closeModal(): void {
    this.showModal            = false;
    this.selectedProvider     = null;
    this.selectedProviderProducts = [];
    this.filteredModalProducts    = [];
    this.productSearch        = '';
    this.productFilter        = 'all';
  }

  // ────────────────────────────────────────────────
  //  FILTER — MODAL PRODUCTS
  // ────────────────────────────────────────────────

  /** Set status filter chip */
  setProductFilter(filter: string): void {
    this.productFilter = filter;
    this.applyModalFilters();
  }

  /** Called on product search input */
  filterModalProducts(): void {
    this.applyModalFilters();
  }

  /** Apply both status filter and search text to modal product list */
  applyModalFilters(): void {
    const query = this.productSearch?.toLowerCase().trim();
    this.filteredModalProducts = this.selectedProviderProducts.filter(product => {
      const matchStatus =
        this.productFilter === 'all' ||
        (this.productFilter === 'active'  &&  product.isActive) ||
        (this.productFilter === 'pending' && !product.isActive);

      const matchSearch = !query || product.ServiceName?.toLowerCase().includes(query);

      return matchStatus && matchSearch;
    });
  }

  // ────────────────────────────────────────────────
  //  NAVIGATION (same routes as time-slot-management.ts)
  // ────────────────────────────────────────────────

  /** Navigate to manage-appointments page for a product */
  manageAppointments(productId: string): void {
    try {
      this.router.navigate(
        ['doorstep-service/appointments-management'],
        { queryParams: { product_id: productId,ServiceProviderId: this.selectedProvider?._id } }
      );
    } catch (error) {
      console.error(error);
    }
  }

  /** Navigate to manage-time-slot page for a product */
  manageTimeSlot(productId: string, serviceTime: string,ServiceProviderId:string): void {
    try {
      this.router.navigate(
        ['doorstep-service/time-slot-managment'],
        { queryParams: { product_id: productId, serviceTime ,ServiceProviderId:ServiceProviderId} }
      );
    } catch (error) {
      console.error(error);
    }
  }
}
