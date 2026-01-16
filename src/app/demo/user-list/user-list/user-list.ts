import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { Userlistservice } from '../../shopping services/userlistservice';

@Component({
  selector: 'app-user-list',
  imports: [CommonModule,FormsModule,NgbDropdownModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss'
})
export class UserList {

  userList: any[] = [];
  paginatedUsers: any[] = [];

  searchText: string = '';

  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 1;
  pages: number[] = [];

  companyId: any;

  constructor(private userService: Userlistservice) {}

  ngOnInit() {
    this.companyId = localStorage.getItem('companyId');
    this.loadUserList();
  }

  loadUserList() {
    const requestBody = {
      companyId: this.companyId || null
    };
  
    this.userService.getUserDetailByData(requestBody).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.userList = res.data.map((u: any) => ({
            name: u.UserName || '-',
            email: u.Email || '-',
            mobile: u.Phone || '-',
            role: u.Role || '-',
            isActive: u.isActive || '-',
            _id: u._id
          }));
          this.currentPage = 1;
          this.updatePagination();
        }
      },
      error: (err: any) => {
        console.error("API ERROR:", err);
        console.warn("Check if companyId is correct in LocalStorage.");
      }
    });
  }
  

  /** 🔍 Search Filter */
  filterUsers() {
    const text = this.searchText.toLowerCase();
  
    const filtered = this.userList.filter(u =>
      (u.name?.toLowerCase().includes(text) ||
       u.email?.toLowerCase().includes(text))
    );
  
    this.currentPage = 1;  // ⭐ Reset page on search
    this.updatePagination(filtered);
  }
  

  /** 📌 Pagination */
  updatePagination(filteredList = this.userList) {
    this.totalPages = Math.max(1, Math.ceil(filteredList.length / this.pageSize));
    this.pages = Array(this.totalPages).fill(0).map((x, i) => i + 1);
    

    this.paginatedUsers = filteredList.slice(
      (this.currentPage - 1) * this.pageSize,
      this.currentPage * this.pageSize
    );
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  /** Action Buttons */
  editUser(user: any) {
    console.log("Edit user:", user);
  }

  deleteUser(id: string) {
    console.log("Delete user:", id);
  }
}