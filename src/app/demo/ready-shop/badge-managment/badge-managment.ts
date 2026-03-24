import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Badge } from '../../shopping services/badge';

@Component({
  selector: 'app-badge-managment',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule,
    FormsModule,
  ],
  templateUrl: './badge-managment.html',
  styleUrl: './badge-managment.scss'
})
export class BadgeManagment implements OnInit {
  displayupadte: boolean = false;
  selectedImage: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  AllBadge: any[] = [];
  editingBadgeId: string | null = null;
  badgeForm!: FormGroup;
  searchText: string = '';
  searchTimer: any;

  @ViewChild('fileInput') fileInput: any;

  constructor(private fb: FormBuilder, private toastr: ToastrService, private badgetService: Badge, private global: Globalservice) {
    this.badgeForm = this.fb.group({
      BatchName: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadallbadge();
  }

  resetImage() {
    this.fileInput.nativeElement.value = '';
    this.selectedImage = null;
    this.imagePreview = null;
  }
  showupadatemodal() {
    this.displayupadte = true;
    this.editingBadgeId = null;
    this.badgeForm.reset();
    this.selectedImage = null;
    this.imagePreview = null;
  }

  closedialog() {
    this.displayupadte = false;
    this.editingBadgeId = null;
    this.badgeForm.reset();
    this.resetImage();
    this.selectedImage = null;
    this.imagePreview = null;
  }

  onImageChange(event: any) {
    const file: File | null = event.target.files?.[0] ?? null;

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

    if (!allowedTypes.includes(file.type)) {
      this.toastr.error('Only JPG, JPEG, PNG files are allowed');

      this.selectedImage = null;
      this.imagePreview = null;
      event.target.value = '';
      return;
    }

    this.selectedImage = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result;
    };
    reader.readAsDataURL(file);
  }



  loadallbadge() {
    try {
      this.badgetService.getallBadge().subscribe({
        next: (res: any) => {
          this.AllBadge = res?.data;
        },
      })

    } catch (error: any) {
      console.log("loadfFunctionSubCatError", error.error.message)
    }
  }

  addBatch() {
    try {
      if (this.badgeForm.invalid) {
        this.toastr.warning('Please enter badge name');
        return;
      }

      const formData = new FormData();
      formData.append('BatchName', this.badgeForm.value.BatchName);

      if (this.selectedImage) {
        formData.append('BatchLogo', this.selectedImage);
      }

      this.badgetService.addBatch(formData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.toastr.success(res.message);
            this.displayupadte = false;
            this.badgeForm.reset();
            this.loadallbadge();
          }
        },
        error: (error: any) => {
          this.toastr.error('Failed to add badge', error.error.message);
        }
      });
    }
    catch (error: any) {
      console.log('Exception', error.message)
    }
  }



  onedite(badge: any) {
    this.editingBadgeId = badge._id;
    this.badgeForm.patchValue({ BatchName: badge.BatchName });
    this.imagePreview = badge.BatchLogo ? this.global.BatchImages + badge.BatchLogo : null;
    this.selectedImage = null;
    this.displayupadte = true;
  }

  UpdateBatchs() {
    try {
      if (!this.editingBadgeId) return;

      const formData = new FormData();
      formData.append('BatchId', this.editingBadgeId!);
      formData.append('BatchName', this.badgeForm.value.BatchName);

      if (this.selectedImage) {
        formData.append('BatchLogo', this.selectedImage);
      }

      this.badgetService.updateBatch(formData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.toastr.success(res.message);
            this.closedialog();
            this.loadallbadge();
          }
        },
        error: (err: any) => {
          this.toastr.error(err.error?.message || 'Failed to update badge');
        }
      });


    } catch (error: any) {
      this.toastr.error(error.error?.message || 'Failed to update badge');

    }
  }


  onSearchBadge(query: string) {
    const searchText = query?.trim() || '';
    clearTimeout(this.searchTimer);

    this.searchTimer = setTimeout(() => {
      if (!searchText) {
        this.loadallbadge();
        return;
      }

      this.badgetService.searchBadge({ BatchName: searchText }).subscribe({
        next: (res: any) => {
          this.AllBadge = res?.data?.filter((b: any) =>
            b.BatchName.toLowerCase().includes(searchText.toLowerCase())
          ) || [];
        },
        error: () => {
          this.AllBadge = [];
        }
      });
    }, 200);
  }




}