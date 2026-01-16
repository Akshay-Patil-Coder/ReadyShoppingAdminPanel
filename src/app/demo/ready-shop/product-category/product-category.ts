import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Categoryservice } from '../../shopping services/categoryservice';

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
  deleteId = '';
  isEditMode = false;
  modalRef: any;
  companyId: any;


  imageName = 'Upload Category Image';
  imagePreviewUrl: string | ArrayBuffer | null = null;
  file: File | null = null;

  constructor(private fb: FormBuilder, private toastr: ToastrService, private categoryService: Categoryservice) {}

  ngOnInit() {
    this.loadCategories();
    this.initForm();
     this.companyId = localStorage.getItem('companyId');
    console.log("companyId..",this.companyId)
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
        if (res.success) {
          this.categoryData = res.data;
        } else {
          this.categoryData = [];
        }
      },
      error: () => this.toastr.error('Error fetching categories')
    });
  }

  get hasRootCategory(): boolean {
    return this.categoryData?.some(cat => cat.categoryLevel === 0);
  }

  openAddCategoryModal(event?: MouseEvent) {
    event?.stopPropagation();

    if (this.hasRootCategory) {
      this.toastr.info('Only one main (Level 0) category is allowed.');
      return;
    }
  
    this.isEditMode = false;
    this.categoryForm.reset({ categoryLevel: 0 });
    this.imagePreviewUrl = null;
  
    const modal = new bootstrap.Modal(document.getElementById('addCategoryModal'));
    modal.show();
    this.modalRef = modal;
  }

  editCategory(id: string) {
    this.isEditMode = true;
    const category = this.findCategoryById(this.categoryData, id);
    if (category) {
      this.categoryForm.patchValue({
        _id: category._id,
        categoryName: category.categoryName,
        categoryDescription: category.Description || '',
        categoryLevel: category.categoryLevel,
        parentId: category.parentId || ''
      });
    }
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
    if (!['jpg', 'jpeg', 'png'].includes(ext || '')) {
      this.toastr.error('Only JPG, JPEG, PNG allowed');
      return;
    }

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

    if (this.file) formData.append('image', this.file); 
    formData.append('companyId', this.companyId);
    formData.append('categoryName', data.categoryName);
    formData.append('Description', data.categoryDescription);
    formData.append('categoryLevel', data.categoryLevel);
    if (data.parentId) {
      formData.append('parentCategoryId', data.parentId);
    }

    if (this.isEditMode) {
      this.categoryService.updateCategory(data._id, formData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.toastr.success('Category updated');
            this.modalRef.hide();
            this.loadCategories();
          }
        },
        error: () => this.toastr.error('Error updating category')
      });
    } else {
      this.categoryService.addCategory(formData).subscribe({
        next: (res: any) => {
          console.log("add category....",res)
          if (res.success) {
            this.toastr.success('Category added');
            this.modalRef.hide();
            this.loadCategories();
          }
        },
        error: () => this.toastr.error('Error adding category')
      });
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
    if (!this.deleteId) return;

    this.categoryService.deleteCategory(this.deleteId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.toastr.success('Category deleted');
          this.loadCategories();
        }
      },
      error: () => this.toastr.error('Error deleting category')
    });
  }
}
