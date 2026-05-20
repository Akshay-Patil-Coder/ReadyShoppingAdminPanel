import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { BrandManagementservice } from '../../shopping services/brand-managementservice';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { ToastrService } from 'ngx-toastr';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';


@Component({
  selector: 'app-brand-management',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './brand-management.html',
  styleUrls: ['./brand-management.scss']
})
export class BrandManagement implements OnInit {

  headCategoryList: any[] = [];
  subCategorylist: any[] = [];
  allBrands: any[] = [];
  displayCards: any[] = [];
  selectedHeadId: any = '';
  selectedSubId: any = '';
  searchTimer: any;
  searchQuery: string = '';



  categoryOptions: any[] = [];





  deleteDialogVisible: boolean = false;
  deletePreviewData: any = null;
  selectedBrandId: string = '';

  isDeleting = false;



  constructor(private router: Router, private brandservice: BrandManagementservice, private toastr: ToastrService, private global: Globalservice, private fb: FormBuilder) {

  }

  ngOnInit(): void {
    this.loadfunctionheadcat();
    this.loadallbrand();
  }

  addBrand() {
    this.router.navigate(
      ['ready-shop/brand-management/add-brand-master'],
      { queryParams: { action: 'add' } }
    );
  }

  editBrand(brand: any) {
    console.log("brand", brand)
    this.router.navigate(
      ['ready-shop/brand-management/add-brand-master'],
      { queryParams: { action: 'edit', brandId: brand } }
    );
  }


  loadfunctionheadcat() {
    try {
      this.brandservice.getdropodownlist().subscribe({
        next: (res: any) => {
          try {
            this.headCategoryList = res?.data || res;
          } catch (err: any) {
            console.error('Error inside next block:', err);
          }
        },
        error: (error) => {
          console.error('Error loading Head Categories:', error.message);
        }
      });

    } catch (error: any) {
      console.error('Error loading Head Categories:', error.message);

    }
  }




  loadallbrand() {
    try {
      this.brandservice.getBrandsById().subscribe({
        next: (res: any) => {
          try {
            this.allBrands = res?.data || res || [];
            this.allBrands = this.allBrands.reverse();
            this.displayCards = [...this.allBrands];

          } catch (err: any) {
            console.error('Error inside next block:', err.message);
          }
        },
        error: (error) => {
          console.error('API error loading brands:', error);
        }
      });

    } catch (error: any) {
      console.error('API error loading brands:', error.message);

    }
  }


  onHeadCategoryChange(event: any) {
    const headId = event.target.value;

    this.selectedHeadId = headId;
    this.selectedSubId = '';
    this.categoryOptions = [];
    this.displayCards = [];

    if (!headId) {
      this.loadallbrand();
      return;
    }

    this.displayCards = [];

    this.brandservice.getdropodownlisttree(headId).subscribe((res: any) => {
      this.buildCategoryPaths(res.data || []);
    });


    const filters: any = {};
    filters.HeadCategoryId = headId;
    if (this.searchQuery) filters.BrandName = this.searchQuery;

    this.brandservice.getBrandsById(filters).subscribe((res: any) => {
      this.displayCards = res.data || [];
    });
  }

  onSubCategoryChange(event: any) {
    const subId = event.target.value || '';
    this.selectedSubId = subId;

    const filters: any = {};

    if (this.selectedHeadId) filters.HeadCategoryId = this.selectedHeadId;
    if (subId) filters.SubCategoryId = subId;
    if (this.searchQuery) filters.BrandName = this.searchQuery;

    this.brandservice.getBrandsById(filters).subscribe((res: any) => {
      this.displayCards = res.data || [];
    });

    this.displayCards = [];
  }


  onImgError(event: any) {
    (event.target as HTMLImageElement).src = 'assets/images/Defult/image_not_found.png';
  }


  onSearch(query: string) {
    this.searchQuery = query?.trim() || '';
    clearTimeout(this.searchTimer);

    this.searchTimer = setTimeout(() => {
      try {

        // if (!this.selectedSubId) {
        //   this.displayCards = [];
        //   return;
        // }

        const filters: any = {};
        if (this.searchQuery) filters.BrandName = this.searchQuery;
        if (this.selectedHeadId) filters.HeadCategoryId = this.selectedHeadId;
        if (this.selectedSubId) filters.SubCategoryId = this.selectedSubId;

        this.brandservice.getBrandsById(filters).subscribe({
          next: (res: any) => {
            try {
              this.displayCards = res?.data || res || [];

            } catch (innerErr) {
              console.error('Unexpected error in search:', innerErr)
              this.displayCards = [];
            }
          },

          error: (err) => {
            this.displayCards = [];
          },
        });

      } catch (error: any) {
        console.error('Unexpected error in search:', error.message);
        // this.toastr.error('Unexpected error occurred.', 'Error');
        this.displayCards = [];
      }
    }, 300);
  }


  buildCategoryPaths(categories: any[], parentPath: string = '') {
    categories.forEach(cat => {
      const currentPath = parentPath
        ? `${parentPath} / ${cat.categoryName}`
        : cat.categoryName;

      if (!cat.subcategories || cat.subcategories.length === 0) {
        this.categoryOptions.push({
          _id: cat._id,
          label: currentPath
        });
      }

      if (cat.subcategories?.length) {
        this.buildCategoryPaths(cat.subcategories, currentPath);
      }
    });
  }



  onDeleteClick(brandId: string) {
    this.selectedBrandId = brandId;

    this.brandservice.previewDeleteBrand(brandId).subscribe({
      next: (res: any) => {
        this.deletePreviewData = res.data;
        this.deleteDialogVisible = true;
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to load preview');
      }
    });
  }


  confirmDelete() {
    this.isDeleting = true;
    this.brandservice.deleteBrand(this.selectedBrandId).subscribe({
      next: (response: any) => {
        this.isDeleting = false;
        this.toastr.success(response.message);
        this.deleteDialogVisible = false;
        this.deletePreviewData = null;
        this.loadallbrand();
      },
      error: (err: any) => {
        this.isDeleting = false;
        const errorMsg = err.error?.message || 'Deletion failed';
        this.toastr.error(errorMsg);
      }
    });
  }

}
