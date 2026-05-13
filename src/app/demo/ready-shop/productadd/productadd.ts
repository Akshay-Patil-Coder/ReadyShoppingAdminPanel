import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { Addproductservice } from '../../shopping services/addproductservice';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Component({
  selector: 'app-productadd',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    FormsModule
  ],
  templateUrl: './productadd.html',
  styleUrl: './productadd.scss'
})
export class Productadd implements OnInit {
  userList: any[] = [];
  filteredUsers: any[] = [];
  paginatedUsers: any[] = [];

  // Search
  searchText: string = '';

  // Pagination
  currentPage = 1;
  itemsPerPage = 12;
  totalPages = 1;
  pages: number[] = [];
  companyId: any;



isLoading: boolean = false;

  constructor(private router: Router, private productService: Addproductservice, private toastr: ToastrService,private globalservices:Globalservice) {

  }

  ngOnInit(): void {
    this.loadUsers();
    this.companyId = localStorage.getItem('companyId');
  }

  loadUsers() {
     this.isLoading = true;
    this.productService.getProductsDetails().subscribe((res: any) => {
      if (res.success) {
        // Your API returns array → res.data
        this.userList = res.data.map((p: any) => ({
          _id: p._id,
          ProductName: p.ProductName,
          BrandName: p?.Brands?.[0]?.BrandName || '-',
          Price: p?.VariantProducts?.[0]?.Price || '0',

          ProductImage:
    p?.CommonImages?.length > 0
      ? this.globalservices.ProductImage + p.CommonImages[0]
      : 'assets/no-image.png'
        }));

        this.filteredUsers = [...this.userList];
        this.updatePagination();
      }
            this.isLoading = false;

    });
  }
  filterUsers() {
    const query = this.searchText.toLowerCase().trim();

    this.filteredUsers = this.userList.filter(user =>
      (user.ProductName || '').toLowerCase().includes(query) ||
      (user.BrandName || '').toLowerCase().includes(query) ||
      String(user.Price || '').toLowerCase().includes(query)
    );

    this.currentPage = 1;
    this.updatePagination();;
  }

  // Pagination Logic
  updatePagination() {
    this.totalPages = Math.ceil(this.filteredUsers.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);

    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedUsers = this.filteredUsers.slice(start, start + this.itemsPerPage);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  get visiblePages(): number[] {
    const maxVisible = 5; // how many buttons you want

    let start = Math.max(1, this.currentPage - 2);
    let end = Math.min(this.totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  addProduct() {
    this.router.navigate(
      ['ready-shop/product-add/add-product'],
      { queryParams: { action: 'add' } }
    );
  }

  editUser(user: any) {
    // Navigate to edit screen
    this.router.navigate(['ready-shop/product-add/edit-product'], { queryParams: { id: user._id } });
  }


  deleteUser(id: string) {

    Swal.fire({
      title: 'Are you sure?',
      text: 'This product will be permanently deleted',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonColor: '#6c757d',
      confirmButtonColor: '#d33'
    }).then((result) => {

      if (!result.isConfirmed) return;

      const payload = {
        ProductId: id,
        deleteType: 'PRODUCT' as const
      };
      this.productService.deleteProductOrVariants(payload)
        .subscribe({
          next: (res) => {
            this.toastr.success(res.message || 'Product deleted successfully');
            this.loadUsers();
          },

          error: (err) => {
            console.error(err);
            this.toastr.error(
              err?.error?.message || 'Failed to delete product'
            );
          }
        });

    });

  }


}
