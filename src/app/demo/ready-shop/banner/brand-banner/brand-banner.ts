import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Bannerservice } from 'src/app/demo/shopping services/bannerservice';
import { Categoryservice } from 'src/app/demo/shopping services/categoryservice';

@Component({
  selector: 'app-brand-banner',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './brand-banner.html',
  styleUrl: './brand-banner.scss'
})
export class BrandBanner {
  addBannerForm!: FormGroup;
  MainCategories: any[] = [];
  subCategories: any[] = [];
  brandList: any[] = [];
  positions = [
    { key: 'HEAD', label: 'Head (Main Category Banner)' },
    { key: 'SUB', label: 'Sub (Subcategory Banner)' }
  ];


  imagePreviewUrl: string | null = null;
  imageName: string = 'Upload Image';
  file: File | null = null;
  SelectedHeadCategoryId: any
  companyId: any
  isSubmitting: boolean = false;
  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private bannerService: Bannerservice,
    private categoryService: Categoryservice
  ) { }

  ngOnInit(): void {
    this.addBannerForm = this.fb.group({
      BannerName: ['', Validators.required],
      HeadCategoryId: ['', Validators.required],
      SubCategoryId: ['', Validators.required],
      BrandId: ['', Validators.required],
      BannerPosition: ['', Validators.required],
    });
    this.loadMainCategories();
    this.companyId = localStorage.getItem('companyId');
  }

  // ✅ Load Head Categories
  loadMainCategories() {
    this.categoryService.getCategoryWithLeafNodes(this.companyId).subscribe({
      next: (res: any) => {
        if (res.success && Array.isArray(res.data)) {
          this.MainCategories = res.data;
        } else {
          this.MainCategories = [];
        }
      },
      error: (err) => {
        console.error('Error fetching head categories:', err);
        this.toastr.error('Failed to load head categories');
      }
    });
  }




  // ✅ When Head Category changes → Load Subcategories (Leaf nodes)
  onHeadCategoryChange(event: any) {
    console.log("event.....", event)
    const headId = event.target.value;
    this.subCategories = [];
    if (!headId) return;
    this.categoryService.getCategoryWithLeafNodes(headId).subscribe({
      next: (res: any) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const selectedHead = res.data.find((h: any) => h._id === headId);
          this.subCategories = selectedHead?.leafCategories || [];
        } else {
          this.subCategories = [];
        }
      },
      error: (err) => {
        console.error('Error fetching subcategories:', err);
        this.toastr.error('Failed to load subcategories');
      }
    });
  }


  // ✅ When subcategory changes → load brands by API
  onSubCategoryChange(event: any) {
    const subId = event.target.value;
    const headId = this.addBannerForm.value.HeadCategoryId;
    this.brandList = [];
    this.addBannerForm.patchValue({ BrandId: '' });

    if (!headId || !subId) return;

    this.bannerService.getBrandsByCategory({
      HeadCategoryId: headId,
      SubCategoryId: subId,
      companyId: this.companyId
    }).subscribe({
      next: (res: any) => {
        console.log("res...brand", res)
        if (res.success) {
          this.brandList = res.data || [];
          console.log("this.brandList.....", this.brandList)
        } else {
          this.toastr.warning('No brands found for this category');
        }
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to fetch brands');
      },
    });
  }


  // ✅ Upload Image
  uploadBrandImage(event: any) {
    const file = event.target.files[0];
    if (file && ['jpg', 'jpeg', 'png'].includes(file.name.split('.').pop().toLowerCase())) {
      this.imageName = file.name;
      const reader = new FileReader();
      reader.onload = () => (this.imagePreviewUrl = reader.result as string);
      reader.readAsDataURL(file);
      this.file = file;
    } else {
      this.toastr.error('Please upload a valid image (jpg, jpeg, png)');
    }
  }

  // ✅ Submit Form
  addBannerOfBrand() {
    if (this.addBannerForm.invalid || !this.file) {
      this.toastr.error('Please fill all required fields and upload an image.');
      return;
    }

    this.isSubmitting = true;

    const data = new FormData();
    const formValue = this.addBannerForm.value;
    data.append('BannerName', formValue.BannerName);
    data.append('HeadCategoryId', formValue.HeadCategoryId);
    data.append('SubCategoryId', formValue.SubCategoryId);
    data.append('BrandId', formValue.BrandId);
    data.append('Position', formValue.BannerPosition);
    data.append('BannerImage', this.file);
    data.append('BannerType', 'Brand');
    data.append('companyId', this.companyId);

    this.bannerService.addBanner(data).subscribe({
      next: () => {
        console.log("res save bannerr...", data)
        this.toastr.success('Banner Created Successfully');
        this.addBannerForm.reset();
        this.imagePreviewUrl = null;
        this.imageName = 'Upload Image';
        this.file = null;
        this.subCategories = [];
        this.brandList = [];

         this.isSubmitting = false;
         
        setTimeout(() => {
          window.location.reload();
        }, 500);
      },
      error: () => this.toastr.error('Failed to create banner'),
    });
  }
}
