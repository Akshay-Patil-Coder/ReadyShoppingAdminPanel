import { Component, OnInit } from '@angular/core';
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
export class ServiceProduct implements OnInit {

  productList: any[] = [];
  filteredProducts: any[] = [];
  paginatedProducts: any[] = [];

  // Search
  searchText: string = '';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;
  pages: number[] = [];

  // Category
  categoryData: any[] = [];
  availableCategories: any[] = [];
  categoryId: any;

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
    this.getAllProducts();
    this.getAllCategories();
  }

  // ─── Load ────────────────────────────────────────────────────────────────────

  getAllProducts() {
    this.productService.getserviceProduct().subscribe({
      next: (result: any) => {
        if (!result) return this.toastr.error('Services not found');

        this.productList = result?.data || [];
        this.filteredProducts = [...this.productList];
        this.updatePagination();
      },
      error: () => this.toastr.error('Services not found')
    });
  }

  getAllCategories() {
    this.categoryService.getServiceCategoryTree().subscribe({
      next: (result: any) => {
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

  // ─── Search & Filter ─────────────────────────────────────────────────────────


  filterProducts() {
    const query = this.searchText.toLowerCase().trim();

    this.filteredProducts = this.productList.filter(product =>
      (product.ServiceName || '').toLowerCase().includes(query) ||
      (product?.SubServices?.[0]?.serviceCategoryName || '').toLowerCase().includes(query) ||
      (product?.Providers?.[0]?.FirstName || '').toLowerCase().includes(query) ||
      (product?.Providers?.[0]?.LastName || '').toLowerCase().includes(query)
    );

    this.currentPage = 1;
    this.updatePagination();
  }
  // ─── Category Dropdown ───────────────────────────────────────────────────────

  onCategoryChange(selectedValue: any) {
    if (selectedValue === 'goBack') {
      this.getAllCategories();
      return;
    }

    this.categoryId = selectedValue;

    this.categoryService.getSubSevicesCategory(selectedValue).subscribe({
      next: (result: any) => {
        if (result.success) {
          this.categoryData = result.data;
          this.availableCategories = this.categoryData;
          this.getProductsByCategory();
        } else {
          console.error('Cannot get Master Category');
        }
      },
      error: () => console.error('Cannot get Master Category')
    });
  }

  getProductsByCategory() {
    this.categoryService.getServicesCategoryById(this.categoryId).subscribe({
      next: (result: any) => {
        if (result.success) {
          this.productList = result?.data || [];
          this.filteredProducts = [...this.productList];
          this.updatePagination();
        } else {
          console.error('Cannot get products by category');
        }
      },
      error: () => console.error('Cannot get products by category')
    });
  }

  // ─── Pagination ──────────────────────────────────────────────────────────────

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);

    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(start, start + this.itemsPerPage);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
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
          this.getAllProducts();
        },
        error: (err: any) => {
          this.toastr.error(err?.error?.message || 'Product not deleted');
        }
      });
    });
  }

}