// service-product.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { DoorstepProductservice } from '../../services-doorstep/doorstep-productservice';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { fromEvent, Subject } from 'rxjs';
import { debounceTime, takeUntil, filter, map } from 'rxjs/operators';

@Component({
  selector: 'app-service-product',
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    DialogModule,
    NgbDropdownModule
  ],
  templateUrl: './service-product.html',
  styleUrl: './service-product.scss'
})
export class ServiceProduct implements OnInit, OnDestroy {

  productList: any[] = [];
  filteredProducts: any[] = [];

  // Search
  searchText: string = '';

  // Infinite Scroll Pagination
  currentPage = 1;
  itemsPerPage = 10;
  isLoading = false;
  hasMoreProducts = true;
  totalProducts = 0;
  private destroy$ = new Subject<void>();

  // Category
  categoryData: any[] = [];
  availableCategories: any[] = [];
  categoryId: any;
  isCategoryFilterActive = false; // Track if category filter is active

  companyId: any;

  constructor(
    private toastr: ToastrService,
    private router: Router,
    private categoryService: Categoryservice,
    private productService: DoorstepProductservice,
    private globalservice: Globalservice
  ) {
    this.companyId = localStorage.getItem('companyId');
  }

  ngOnInit(): void {
    this.loadProducts();
    this.getAllCategories();
    this.setupScrollListener();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ─── Infinite Scroll Setup ───────────────────────────────────────────────────

  private setupScrollListener() {
    fromEvent(window, 'scroll')
      .pipe(
        debounceTime(200),
        map(() => this.isNearBottom()),
        filter(isNearBottom => isNearBottom && !this.isLoading && this.hasMoreProducts && !this.isCategoryFilterActive),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.loadMoreProducts();
      });
  }

  private isNearBottom(): boolean {
    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    const threshold = 200;
    return scrollPosition >= documentHeight - threshold;
  }

  // ─── Load Products (Server-side) ────────────────────────────────────────────

  loadProducts(reset: boolean = true) {
    if (this.isLoading) return;

    if (reset) {
      this.currentPage = 1;
      this.productList = [];
      this.filteredProducts = [];
      this.hasMoreProducts = true;
    }

    this.isLoading = true;

    this.productService.getserviceProduct(this.currentPage, this.itemsPerPage)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result: any) => {
          if (!result) {
            this.toastr.error('Services not found');
            this.isLoading = false;
            return;
          }

          const newProducts = result?.data || [];
          
          // 🔥 FIX: Get total from response
          this.totalProducts = result?.total || 0;
          
          // 🔥 FIX: Calculate hasMoreProducts correctly
          if (reset) {
            this.productList = newProducts;
            // If we got less products than itemsPerPage OR total products equals loaded products
            this.hasMoreProducts = newProducts.length === this.itemsPerPage && this.productList.length < this.totalProducts;
          } else {
            this.productList = [...this.productList, ...newProducts];
            // Check if we have more products to load
            this.hasMoreProducts = this.productList.length < this.totalProducts;
          }

          console.log('Loaded:', this.productList.length, 'Total:', this.totalProducts, 'HasMore:', this.hasMoreProducts);

          this.filteredProducts = [...this.productList];
          this.isLoading = false;
        },
        error: () => {
          this.toastr.error('Services not found');
          this.isLoading = false;
        }
      });
  }

  loadMoreProducts() {
    if (this.isLoading || !this.hasMoreProducts || this.isCategoryFilterActive) return;

    this.currentPage++;
    this.loadProducts(false);
  }

  // ─── Category ────────────────────────────────────────────────────────────────

  getAllCategories() {
    this.categoryService.getServiceCategoryTree().subscribe({
      next: (result: any) => {
        console.warn('sagar.............',result)
        if (result.success) {
          this.categoryData = result.data;
          this.availableCategories = this.categoryData;
        } else {
          console.error('Cannot get Master Category');
        }
      },
      error: () => console.error('Cannot get Master Category')
    });
  }

  onCategoryChange(selectedValue: any) {
    if (selectedValue === 'goBack') {
      this.getAllCategories();
      return;
    }

    this.categoryId = selectedValue;
    this.isCategoryFilterActive = true;
    this.hasMoreProducts = false; // Disable infinite scroll for category view
    this.isLoading = true;

    this.categoryService.getSubSevicesCategory(selectedValue).subscribe({
      next: (result: any) => {
        if (result.success) {
          this.categoryData = result.data;
          this.availableCategories = this.categoryData;
          this.getProductsByCategory();
        } else {
          console.error('Cannot get Master Category');
          this.isLoading = false;
        }
      },
      error: () => {
        console.error('Cannot get Master Category');
        this.isLoading = false;
      }
    });
  }

  getProductsByCategory() {
    this.categoryService.getServicesCategoryById(this.categoryId).subscribe({
      next: (result: any) => {
        if (result.success) {
          this.productList = result?.data || [];
          this.filteredProducts = [...this.productList];
          this.totalProducts = this.productList.length;
          this.hasMoreProducts = false; // All products loaded at once for category
          this.isLoading = false;
        } else {
          console.error('Cannot get products by category');
          this.isLoading = false;
        }
      },
      error: () => {
        console.error('Cannot get products by category');
        this.isLoading = false;
      }
    });
  }

  // ─── Search & Filter ─────────────────────────────────────────────────────────

  filterProducts() {
    const query = this.searchText.toLowerCase().trim();

    if (!query) {
      this.filteredProducts = [...this.productList];
    } else {
      this.filteredProducts = this.productList.filter(product =>
        (product.ServiceName || '').toLowerCase().includes(query) ||
        (product?.SubServices?.[0]?.serviceCategoryName || '').toLowerCase().includes(query) ||
        (product?.Providers?.[0]?.FirstName || '').toLowerCase().includes(query) ||
        (product?.Providers?.[0]?.LastName || '').toLowerCase().includes(query)
      );
    }
  }

  // ─── Reset on Search/Category Change ─────────────────────────────────────────

  onSearchInput() {
    if (this.searchText) {
      this.filterProducts();
    } else {
      this.resetToInitial();
    }
  }

  resetToInitial() {
    this.isCategoryFilterActive = false;
    this.categoryId = null;
    this.currentPage = 1;
    this.productList = [];
    this.filteredProducts = [];
    this.hasMoreProducts = true;
    this.searchText = '';
    this.loadProducts(true);
  }

  // ─── CRUD Navigation ─────────────────────────────────────────────────────────

  addProduct() {
    this.router.navigate(
      ['doorstep-service/service-product/add-service-product'],
      { queryParams: { action: 'add' } }
    );
  }

  editProduct(product_id: any) {
    this.router.navigate(
      ['doorstep-service/service-product/add-service-product'],
      { queryParams: { action: 'edit', product_id } }
    );
  }

  addImagePage(product_id: any) {
    this.router.navigate(
      ['master-product/add-master-product-images'],
      { queryParams: { action: 'addImage', product_id } }
    );
  }

  addVariants(product_id: any, productName: any, categoryName: any, categoryId: any) {
    this.router.navigate(
      ['master-varient'],
      { queryParams: { product_id, product_name: productName, category_name: categoryName, category_id: categoryId } }
    );
  }

  // ─── Delete ──────────────────────────────────────────────────────────────────

  onClickDeleteProduct(product_id: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This service product will be permanently deleted',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonColor: '#6c757d',
      confirmButtonColor: '#d33'
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.productService.deleteServiceProducts(product_id).subscribe({
        next: (res: any) => {
          this.toastr.success(res?.message || 'Service deleted successfully');
          this.resetToInitial();
        },
        error: (err: any) => {
          this.toastr.error(err?.error?.message || 'Product not deleted');
        }
      });
    });
  }

  // Helper for template
  trackByProductId(index: number, product: any): string {
    return product._id;
  }
}