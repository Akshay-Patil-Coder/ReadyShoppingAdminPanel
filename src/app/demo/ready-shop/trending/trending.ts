import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Trendingproductsservice } from '../../shopping services/trendingproductsservice';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-trending',
  imports: [CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule],
  templateUrl: './trending.html',
  styleUrl: './trending.scss'
})
export class Trending implements OnInit {

  headCategoryList: any[] = [];
  subCategorylist: any[] = [];

  constructor(private fb: FormBuilder, private toastr: ToastrService, private trendingservice: Trendingproductsservice, private global: Globalservice) { }

  ngOnInit(): void {
    this.loadfunctionheadcat()
  }



  loadfunctionheadcat() {
    return this.trendingservice.getdropodownlist().subscribe({
      next: (res: any) => {
        this.headCategoryList = res.data || res;
        console.log('success to load head categories:', res);
      },
      error: (err) => {
        console.error('Failed to load head categories:', err);
      }
    });
  }

  onHeadCategoryChange(event: any) {
    try {
      const selectedId = event.target.value;

      if (!selectedId) {
        this.subCategorylist = [];
        return;
      }

      const selectedCategory = this.headCategoryList.find(x => x._id === selectedId);
      this.subCategorylist = selectedCategory?.leafCategories || [];

      console.log('Sub Category List:', this.subCategorylist);
    } catch (error) {
      console.error('Error in onHeadCategoryChange:', error);
      this.subCategorylist = [];
    }
  }
}
