import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Categoryservice } from '../../shopping services/categoryservice';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { environment } from 'src/environments/environment';

declare var bootstrap: any;

@Component({
  selector: 'app-product-category',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-category.html',
  styleUrl: './product-category.scss'
})
export class ProductCategory {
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

  constructor(private fb: FormBuilder, private toastr: ToastrService, private categoryService: Categoryservice,private global :Globalservice) {
    this.imageBaseUrl=this.global.ProductCategoryImagePath;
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
      categoryName: ['', Validators.required],
      categoryDescription: [''],
      categoryLevel: [1],
      parentId: ['']
    });
  }

  loadCategories() {
    this.categoryService.getCategoryTree().subscribe({
      next: (res: any) => {
        console.log("res load all categories...",res)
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

  ngAfterViewInit() {
  // Debug logging
  console.log('=== IMAGE DEBUG INFO ===');
  console.log('Base URL from env:', environment.apiUrl);
  console.log('ProductCategoryImagePath:', this.global.ProductCategoryImagePath);
  console.log('imageBaseUrl in component:', this.imageBaseUrl);
  
  // Test with actual data from your response
  if (this.categoryData && this.categoryData.length > 0) {
    const testCategory = this.categoryData[0];
    if (testCategory.imageName) {
      const fullUrl = this.imageBaseUrl + testCategory.imageName;
      console.log('Test full URL:', fullUrl);
      
      // Try to fetch the image to see if it exists
      fetch(fullUrl, { method: 'HEAD', mode: 'no-cors' })
        .then(() => console.log('Image fetch attempt completed'))
        .catch(err => console.error('Image fetch error:', err));
    }
  }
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
  
      const match = cat.categoryName.toLowerCase().includes(search);
  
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
      this.breadcrumb = cat.categoryName.toLowerCase();
    });
  }

  get hasRootCategory(): boolean {
    return this.categoryData?.some(cat => cat.categoryLevel === 0);
  }

  get categoryImageUrl(): string | null {
    if (!this.selectedCategory?.imageName) return null;
    return this.imageBaseUrl + this.selectedCategory.imageName;
  }

  openAddCategoryModal(event?: MouseEvent) {
    event?.stopPropagation();

    if (this.hasRootCategory) {
      this.toastr.info('Only one main (Level 0) category is allowed.');
      return;
    }
    this.resetImageState();
    this.isEditMode = false;
    this.categoryForm.reset({ categoryLevel: 0 });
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
        categoryName: category.categoryName,
        categoryDescription: category.Description || '',
        categoryLevel: category.categoryLevel,
        parentId: category.parentId || ''
      });
       if (category.imageName) {
      this.editImageUrl = this.imageBaseUrl + category.imageName;
      this.imageName = category.imageName;
    } else {
      this.editImageUrl = null;
      this.imageName = 'Upload Category Image';
    }
    }
    this.editImageUrl = category.imageName ? this.imageBaseUrl + category.imageName : null;
    this.file = null;
    this.imageName = category.imageName ? category.imageName : 'Upload Category Image';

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
      formData.append('image', this.file);
    }
    formData.append('companyId', this.companyId);
    formData.append('categoryName', data.categoryName);
    formData.append('Description', data.categoryDescription || '');
    formData.append('categoryLevel', data.categoryLevel);
    if (data.parentId) {
      formData.append('parentCategoryId', data.parentId);
    }

    if (this.isEditMode) {
      this.categoryService.updateCategory(data._id, formData).subscribe({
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
      this.categoryService.addCategory(formData).subscribe({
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
    this.categoryForm.reset({ categoryLevel: level + 1, parentId });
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
    this.categoryService.deleteCategory(this.deleteId).subscribe({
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
