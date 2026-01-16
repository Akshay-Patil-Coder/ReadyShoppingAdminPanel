import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { Addproductservice } from '../../shopping services/addproductservice';
import { ToastrService } from 'ngx-toastr';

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
  itemsPerPage = 10;
  totalPages = 1;
  pages: number[] = [];
  companyId: any;

  constructor(private router: Router, private productService: Addproductservice , private toastr : ToastrService) {

  }

  ngOnInit(): void {
    this.loadUsers();
    this.companyId = localStorage.getItem('companyId');
  }

  loadUsers() {
    this.productService.getProductsDetails().subscribe((res: any) => {
      console.log("getProductsById.............", res)
      if (res.success) {

        // Your API returns array → res.data
        this.userList = res.data.map((p: any) => ({
          _id: p._id,
          ProductName: p.ProductName,
          BrandName: p?.Brands?.[0]?.BrandName || '-',
          Price: p?.VariantProducts?.[0]?.Price || '0'
        }));

        this.filteredUsers = [...this.userList];
        this.updatePagination();
      }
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


  addProduct() {
    this.router.navigate(
      ['ready-shop/product-add/add-product'],
      { queryParams: { action: 'add' } }
    );
  }

  editUser(user: any) {
    console.log("Edit User:", user);
    // Navigate to edit screen
    this.router.navigate(['ready-shop/product-add/edit-product'], { queryParams: { id: user._id } });
  }

  deleteUser(id: string) {
    console.log("delete main product...",id)
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }
  
    const payload = {
      ProductId: id,          // 👈 main product id
      deleteType: 'PRODUCT' as const
    };
  
    this.productService.deleteProductOrVariants(payload)
      .subscribe({
        next: (res) => {
          // ✅ Remove from UI only after API success
          this.userList = this.userList.filter(u => u._id !== id);
          this.toastr.success(res.message || 'Product deleted successfully');
        },
        error: (err) => {
          console.error(err);
          this.toastr.error( err.res.message||'Failed to delete product');
        }
      });
  }
}
