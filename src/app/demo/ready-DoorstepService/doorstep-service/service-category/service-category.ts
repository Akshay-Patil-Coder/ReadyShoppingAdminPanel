import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { Globalservice } from 'src/app/core/global_service/globalservice';

declare var bootstrap: any;
@Component({
  selector: 'app-service-category',
  imports: [ 
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    FormsModule
  ],
  templateUrl: './service-category.html',
  styleUrl: './service-category.scss'
})
export class ServiceCategory {
  categoryData: any[] = [];
  categoryForm!: FormGroup;
  deleteId: any;
  isEditMode = false;
  modalRef: any;
  companyId: any;
  imageName = 'Upload Category Image';
  imagePreviewUrl: string | ArrayBuffer | null = null;
  file: File | null = null;
  selectedCategory: any = null;
  breadcrumb = 'catalog';
  isDeleting = false;
  imageBaseUrl :any;
  editImageUrl: string | null = null;
  @ViewChild('fileInput') fileInput!: ElementRef;
  originalCategoryData: any[] = []; 
  searchText: string = '';

  constructor(private fb: FormBuilder,private global:Globalservice, private toastr: ToastrService, private categoryService:Categoryservice ) { 
    this.imageBaseUrl = this.global.ServiceCategoryImagePath
  }

  ngOnInit() {
    this.loadCategories();
    this.initForm();
    this.companyId = localStorage.getItem('companyId');
    const modalEl = document.getElementById('addCategoryModal');

    modalEl?.addEventListener('hidden.bs.modal', () => {
      this.resetImageState();   // 🔥 Reset when modal closes
    });
  }

  initForm() {
    this.categoryForm = this.fb.group({
      _id: [''],
      serviceCategoryName: ['', Validators.required],
      categoryDescription: [''],
      serviceLevel: [1],
      parentId: ['']
    });
  }

  loadCategories() {
    this.categoryService.getServiceCategoryTree().subscribe({
      next: (res: any) => {
        if (res.success) {

          const data = res.data.map((c: any) => ({
            ...c,
            expanded: false
          }));
  
          this.categoryData = data;
          this.originalCategoryData = JSON.parse(JSON.stringify(data));
  
        } else {
          this.categoryData = [];
        }
      },
      error: () => this.toastr.error('Error fetching categories')
    });
  }

  onSearch(event: any) {
    const value = event.target.value.toLowerCase();
    this.searchText = value;
  
    if (!value) {
      this.categoryData = JSON.parse(JSON.stringify(this.originalCategoryData));
      return;
    }
  
    this.categoryData = this.filterCategories(this.originalCategoryData, value);
  }

  filterCategories(categories: any[], search: string): any[] {
    const filtered: any[] = [];
  
    for (const cat of categories) {
  
      const match = cat.serviceCategoryName.toLowerCase().includes(search);
  
      let subcategories: any[] = [];
  
      if (cat.subcategories?.length) {
        subcategories = this.filterCategories(cat.subcategories, search);
      }
  
      if (match || subcategories.length) {
        filtered.push({
          ...cat,
          expanded: true,
          subcategories
        });
      }
    }
  
    return filtered;
  }

  toggle(cat: any, event: MouseEvent) {
    event.stopPropagation();
    cat.expanded = !cat.expanded;
  }

  selectCategory(cat: any) {
    this.selectedCategory = null;
    setTimeout(() => {
      this.selectedCategory = cat;
      this.breadcrumb = cat.serviceCategoryName.toLowerCase();
    });
  }

  get hasRootCategory(): boolean {
    return this.categoryData?.some(cat => cat.serviceLevel === 0);
  }

  get categoryImageUrl(): string | null {
    if (!this.selectedCategory?.serviceImage) return null;
    return this.imageBaseUrl + this.selectedCategory.serviceImage;
  }

  openAddCategoryModal(event?: MouseEvent) {
    event?.stopPropagation();

    if (this.hasRootCategory) {
      this.toastr.info('Only one main (Level 0) category is allowed.');
      return;
    }
    this.resetImageState();
    this.isEditMode = false;
    this.categoryForm.reset({ serviceLevel: 0 });
    this.imagePreviewUrl = null;
    const modal = new bootstrap.Modal(document.getElementById('addCategoryModal'));
    modal.show();
    this.modalRef = modal;
  }

  editCategory(id: string) {
    console.log("edit id.........",id)
    this.isEditMode = true;
    this.imagePreviewUrl = '';
    const category = this.findCategoryById(this.categoryData, id);
    if (category) {
      this.categoryForm.patchValue({
        _id: category._id,
        serviceCategoryName: category.serviceCategoryName,
        categoryDescription: category.Description || '',
        serviceLevel: category.serviceLevel,
        parentId: category.parentId || ''
      });
    }
    this.editImageUrl = category.serviceImage ? this.imageBaseUrl + category.serviceImage : null;
    this.file = null;
    this.imageName = category.serviceImage ? category.serviceImage : 'Upload Category Image';

    const modal = new bootstrap.Modal(document.getElementById('addCategoryModal'));
    modal.show();
    this.modalRef = modal;
  }

  findCategoryById(categories: any[], id: string): any {
    for (const cat of categories) {
      if (cat._id === id) return cat;
      if (cat.subcategories?.length) {
        const found = this.findCategoryById(cat.subcategories, id);
        if (found) return found;
      }
    }
    return null;
  }

  uploadCategoryImage(event: any) {
    const file = <File>event.target.files[0];
  if (!file) return;

  const ext = file.name.split('.').pop()?.toLowerCase();

  // ❌ Invalid file type
  if (!['jpg', 'jpeg', 'png'].includes(ext || '')) {
    this.toastr.error('Only JPG, JPEG, PNG allowed');

    // 🔥 IMPORTANT FIXES
    this.file = null;
    this.imagePreviewUrl = null;
    this.imageName = 'Upload Category Image';

    // 🔥 Clear input field
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }

    return;
  }

  // ✅ Valid file
  const reader = new FileReader();
  reader.onload = () => (this.imagePreviewUrl = reader.result);
  reader.readAsDataURL(file);

  this.file = file;
  this.imageName = file.name;
  }

  onSubmit() {
    if (this.categoryForm.invalid) {
      this.toastr.warning('Please fill all required fields');
      return;
    }

    const formData = new FormData();
    const data = this.categoryForm.value;

    if (this.file) {
      formData.append('serviceImage', this.file);
    }
    formData.append('companyId', this.companyId);
    formData.append('serviceCategoryName', data.serviceCategoryName);
    formData.append('Description', data.categoryDescription || '');
    formData.append('serviceLevel', data.serviceLevel);
    if (data.parentId) {
      formData.append('serviceParentCategoryId', data.parentId);
    }

    if (this.isEditMode) {
      this.categoryService.updateServiceCategory(formData,data._id).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.toastr.success('Category updated');
            const updatedId = data._id;
            this.modalRef.hide();
            this.loadCategories();
            setTimeout(() => {
              const updatedCategory = this.findCategoryById(this.categoryData, updatedId);
              if (updatedCategory) {
                this.selectedCategory = updatedCategory;
              }
            }, 300);
            this.resetImageState();
          }
        },
        error: () => this.toastr.error('Error updating category')
      });
    } else {
      this.categoryService.addServiceCategory(formData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.toastr.success('Category added');
            this.modalRef.hide();
            this.loadCategories();
            this.resetImageState();
          }
        },
        error: () => this.toastr.error('Error adding category')
      });
    }
  }

  resetImageState() {
    this.imagePreviewUrl = null;
    this.editImageUrl = null;
    this.file = null;
    this.imageName = 'Upload Category Image';
  
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  addSubCategory(level: number, parentId: string) {
    this.isEditMode = false;
    this.categoryForm.reset({ serviceLevel: level + 1, parentId });
    const modal = new bootstrap.Modal(document.getElementById('addCategoryModal'));
    modal.show();
    this.modalRef = modal;
  }

  setDeleteId(id: string) {
    this.deleteId = id;
  }

  deleteCategory() {
    if (!this.deleteId || this.isDeleting) return;
    this.isDeleting = true;
    this.categoryService.deleteServiceCategory(this.deleteId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.toastr.success('Category deleted');
          this.loadCategories();
          this.selectedCategory = null;
          this.deleteId = null;
          const modalEl = document.getElementById('deleteModal');
          const modal = bootstrap.Modal.getInstance(modalEl);
          modal?.hide();
        }
        this.isDeleting = false;
      },
      error: () => {
        this.isDeleting = false;
        this.toastr.error('Error deleting category');
      }
    });
  }
}