import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormControl,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { DoorstepProductservice } from '../../services-doorstep/doorstep-productservice';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { DialogModule } from 'primeng/dialog';
import { DoorstepProviderservice } from '../../services-doorstep/doorstep-providerservice';
import { catchError, debounceTime, distinctUntilChanged, filter, of, switchMap } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-service-provider-product',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, DialogModule],
  templateUrl: './add-service-provider-product.html',
  styleUrl: './add-service-provider-product.scss'
})
export class AddServiceProviderProduct implements OnInit {

  displayupadte = false;

  addMasterProductForm!: FormGroup;
  searchControl = new FormControl();

  MainCategories: any[] = [];
  allSubCategoryList: any[] = [];

  service_parts: any[] = [{ partName: '', partPrice: null }];

  selectedImages: any[] = [];
  selectedFilesV: File[] = [];
  newImagePreviewList: string[] = [];

  filteredProducts: any[] = [];
  paginatedProducts: any[] = [];

  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 0;
  pages: number[] = [];

  serviceProductImage = '';
  companyId: any;
  providerId: any;
  ServiceProductId: any; // null = Add mode, set = Edit mode

  isLoading = false;
  SubServiceId: any;
  CategoryNameNew: any;
  allBrandsListInSubCategory: any[] = [];
  suggestions: any[] = [];





  page = 1;
  limit = 10;

  isScrollLoading = false;
  hasMoreData = true;

  // ✅ FIX: Single source of truth for edit mode
  get isEditMode(): boolean {
    return !!this.ServiceProductId;
  }

  constructor(
    private toaster: ToastrService,
    public router: Router,
    public fb: FormBuilder,
    private global: Globalservice,
    private categoryServices: Categoryservice,
    private productService: DoorstepProductservice,
    private providerService: DoorstepProviderservice
  ) {
    this.serviceProductImage = this.global.serviceProductImage;
    this.companyId = localStorage.getItem('companyId');
    this.providerId = localStorage.getItem('ServiceProviderId');

    this.addMasterProductForm = this.fb.group({
      ServiceName: ['', Validators.required],
      service_description: ['', Validators.required],
      service_base_price: ['', Validators.required],
      HeadServiceId: ['', Validators.required],
      SubServiceId: ['', Validators.required],
      offerPercentage: [''],
      serviceTime: [null],
      googleLocation: ['', Validators.required]
    });

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(q => q && q.length > 2),
      switchMap(q => this.categoryServices.getPlaceSuggestions(q).pipe(
        catchError(() => of([]))
      ))
    ).subscribe(data => this.suggestions = data);
  }

  ngOnInit(): void {
    this.allMainCategories();
    this.resetAndLoadProducts();
  }

  resetAndLoadProducts() {

    this.page = 1;

    this.filteredProducts = [];

    this.paginatedProducts = [];

    this.hasMoreData = true;

    this.getAllProducts();

  }


  // getAllProducts() {
  //   this.productService.getserviceProductByProviderId(this.providerId).subscribe({
  //     next: (result: any) => {
  //       // ✅ FIX: Simplified filter — trust the API, only do minimal client check
  //       this.filteredProducts = result?.data || [];
  //       this.currentPage = 1;
  //       this.updatePagination();
  //     },
  //     error: () => this.toaster.error('Services not found')
  //   });
  // }

  getAllProducts() {

    if (this.isScrollLoading || !this.hasMoreData) {
      return;
    }

    this.isScrollLoading = true;

    this.productService
      .getserviceProductByProviderId(
        this.providerId,
        this.page,
        this.limit
      )
      .subscribe({

        next: (result: any) => {

          const newData = result?.data || [];

          // NO MORE DATA
          if (newData.length < this.limit) {
            this.hasMoreData = false;
          }

          // APPEND DATA
          this.filteredProducts = [
            ...this.filteredProducts,
            ...newData
          ];

          this.paginatedProducts = [
            ...this.filteredProducts
          ];

          // NEXT PAGE
          this.page++;

          this.isScrollLoading = false;

        },

        error: () => {

          this.isScrollLoading = false;

          this.toaster.error(
            'Services not found'
          );

        }

      });

  }

  onScroll(event: any) {

    const element = event.target;

    const atBottom =
      element.scrollHeight -
      element.scrollTop <=
      element.clientHeight + 100;

    if (atBottom) {

      this.getAllProducts();

    }

  }

  SubCategoryList() {
    this.allSubCategoryList = [];
    // ✅ FIX: Reset SubServiceId when head category changes
    this.addMasterProductForm.get('SubServiceId')?.setValue('');
    const id = this.addMasterProductForm.get('HeadServiceId')?.value;
    if (id) {
      this.fetchCategories(id, '', '');
    }
  }

  allMainCategories() {
    this.categoryServices.getServiceCategoryTree().subscribe((res: any) => {
      this.MainCategories = res?.data?.[0]?.subcategories || [];
    });
  }

  getAllBrandsInSubcategory() {
    const raw = this.addMasterProductForm.get('SubServiceId')?.value;
    if (!raw) return;

    const rawStr = String(raw);
    const parts = rawStr.split(' ');
    const id = parts[0];
    const name = parts.slice(1).join(' ');

    this.SubServiceId = id;
    this.CategoryNameNew = name;

    this.providerService.getServiceProviderBySubId(id).subscribe((res: any) => {
      this.allBrandsListInSubCategory = res?.data || [];
    });
  }

  fetchCategories(id: any, name: any, img: any) {
    this.categoryServices.getSubSevicesCategory(id).subscribe((res: any) => {
      if (res?.data?.length) {
        res.data.forEach((d: any) => this.fetchCategories(d._id, d.serviceCategoryName, d.serviceImage));
      } else {
        const exists = this.allSubCategoryList.some(item => item.id === id);
        if (!exists) {
          this.allSubCategoryList.push({ id, name });
        }
      }
    });
  }

  selectPlace(place: any) {
    this.searchControl.setValue(place.display_name, { emitEvent: false });
    this.addMasterProductForm.patchValue({ googleLocation: place.display_name });
    this.suggestions = [];
  }

  showupadatemodal() {
    this.displayupadte = true;
    // ✅ FIX: Clear ServiceProductId to properly enter Add mode
    this.ServiceProductId = null;
    this.addMasterProductForm.reset();
    this.service_parts = [{ partName: '', partPrice: null }];
    this.newImagePreviewList = [];
    this.selectedFilesV = [];
    this.selectedImages = [];
    this.suggestions = [];
    this.searchControl.setValue('');
    this.allSubCategoryList = [];
  }

  closedialog() {
    this.displayupadte = false;
    this.isLoading = false;
    this.ServiceProductId = null;
    this.selectedImages = [];
    this.newImagePreviewList = [];
    this.selectedFilesV = [];
    this.suggestions = [];
    this.searchControl.setValue('');
  }

  // ================= PAGINATION =================
  updatePagination() {
    this.totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(start, start + this.itemsPerPage);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  // ================= IMAGE =================
  uploadCategoryImage(event: any) {
    const files = event.target.files;
    for (let file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (['jpg', 'jpeg', 'png'].includes(ext!)) {
        this.selectedFilesV.push(file);
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.newImagePreviewList.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  removeNewImage(i: number) {
    this.selectedFilesV.splice(i, 1);
    this.newImagePreviewList.splice(i, 1);
  }

  onClickDeleteVariantImage(img: any) {
    const payload = { serviceImages: img };
    this.productService.deleteServiceImage(this.ServiceProductId, payload).subscribe(() => {
      this.toaster.success('Image deleted');
      this.selectedImages = this.selectedImages.filter(x => x !== img);
    });
  }

  // ================= PARTS =================
  addField() {
    if (this.service_parts.every(f => f.partName && f.partPrice !== null)) {
      this.service_parts.push({ partName: '', partPrice: null });
    } else {
      this.toaster.warning('Fill previous fields first');
    }
  }

  deleteField(i: number) {
    this.service_parts.splice(i, 1);
  }

  trackByIndex(i: number) {
    return i;
  }

  syncLocation() {
    if (this.searchControl.value) {
      this.addMasterProductForm.patchValue({
        googleLocation: this.searchControl.value
      });
    }
  }

  // ✅ FIX: Helper to extract clean SubServiceId
  private getCleanSubServiceId(raw: string): string {
    if (!raw) return '';
    return raw.includes(' ') ? raw.split(' ')[0] : raw;
  }

  // ================= SAVE (Add) =================
  Save() {
    if (this.addMasterProductForm.invalid) {
      this.addMasterProductForm.markAllAsTouched();
      this.toaster.error('Please fill all required fields');
      return;
    }

    if (!this.providerId) {
      this.toaster.error('Provider ID not found');
      return;
    }

    this.isLoading = true;
    const formValue = this.addMasterProductForm.value;
    const formData = new FormData();

    // ✅ FIX: Always strip name from SubServiceId
    const subServiceId = this.getCleanSubServiceId(formValue.SubServiceId);

    formData.append('ServiceName', formValue.ServiceName);
    formData.append('service_description', formValue.service_description);
    formData.append('service_base_price', formValue.service_base_price);
    formData.append('HeadServiceId', formValue.HeadServiceId);
    formData.append('SubServiceId', subServiceId);
    formData.append('googleLocation', formValue.googleLocation);
    formData.append('companyId', this.companyId);
    formData.append('ProviderId', this.providerId);

    if (formValue.offerPercentage) formData.append('offerPercentage', formValue.offerPercentage);
    if (formValue.serviceTime) formData.append('serviceTime', formValue.serviceTime);

    const validParts = this.service_parts.filter(p => p.partName && p.partPrice);
    if (validParts.length) {
      formData.append('service_parts', JSON.stringify(validParts));
    }

    this.selectedFilesV.forEach(file => formData.append('serviceImages', file));

    this.productService.addserviceProduct(formData).subscribe({
      next: () => {
        this.toaster.success('Service added successfully');
        this.isLoading = false;
        this.closedialog();
        this.resetAndLoadProducts();
      },
      error: (err: any) => {
        this.isLoading = false;
        const message = err.error?.message || err.message || 'Error adding service';
        this.toaster.error(message);
      }
    });
  }

  // ================= EDIT =================
  editProduct(id: any) {
    this.displayupadte = true;
    // ✅ FIX: Set ServiceProductId correctly so isEditMode returns true
    this.ServiceProductId = id;
    this.newImagePreviewList = [];
    this.selectedFilesV = [];

    this.productService.getserviceProductById(id).subscribe((res: any) => {
      const d = res.data[0];

      // ✅ FIX: Fetch sub-categories for the head category first
      if (d.HeadServiceId) {
        this.fetchCategories(d.HeadServiceId, '', '');
      }

      this.addMasterProductForm.patchValue({
        ServiceName: d.ServiceName,
        service_description: d.service_description,
        service_base_price: d.service_base_price,
        HeadServiceId: d.HeadServiceId,
        // ✅ FIX: Store only raw ID in form on edit (no name suffix)
        SubServiceId: d.SubServiceId,
        offerPercentage: d.offerPercentage,
        serviceTime: d.serviceTime,
        googleLocation: d.googleLocation
      });

      if (d.googleLocation) {
        this.searchControl.setValue(d.googleLocation, { emitEvent: false });
      }

      this.selectedImages = d.serviceImages || [];
      this.service_parts = d.service_parts?.length
        ? d.service_parts
        : [{ partName: '', partPrice: null }];
    });
  }

  // ================= UPDATE =================
  Update() {
    if (!this.ServiceProductId) {
      this.toaster.error('Product ID missing');
      return;
    }

    if (this.addMasterProductForm.invalid) {
      this.addMasterProductForm.markAllAsTouched();
      this.toaster.error('Please fill all required fields');
      return;
    }

    this.isLoading = true;
    const formValue = this.addMasterProductForm.value;
    const formData = new FormData();

    // ✅ FIX: Strip name from SubServiceId in Update too
    const subServiceId = this.getCleanSubServiceId(formValue.SubServiceId);

    formData.append('ServiceProductId', this.ServiceProductId);
    formData.append('companyId', this.companyId);
    formData.append('ProviderId', this.providerId);
    formData.append('ServiceName', formValue.ServiceName);
    formData.append('service_description', formValue.service_description);
    formData.append('service_base_price', formValue.service_base_price);
    formData.append('HeadServiceId', formValue.HeadServiceId);
    formData.append('SubServiceId', subServiceId); // ✅ FIXED
    formData.append('googleLocation', formValue.googleLocation);

    if (formValue.offerPercentage) formData.append('offerPercentage', formValue.offerPercentage);
    if (formValue.serviceTime) formData.append('serviceTime', formValue.serviceTime);

    formData.append('service_parts', JSON.stringify(this.service_parts));
    this.selectedFilesV.forEach(file => formData.append('serviceImages', file));

    this.productService.updateServiceProduct(formData).subscribe({
      next: () => {
        this.toaster.success('Service updated successfully');
        this.isLoading = false;
        this.closedialog();
        this.resetAndLoadProducts();
      },
      error: (err: any) => {
        this.isLoading = false;
        this.toaster.error(err?.error?.message || 'Update failed');
      }
    });
  }

  // ================= DELETE =================
  onClickDeleteProduct(product_id: any) {
    if (!product_id) {
      this.toaster.error('Invalid product');
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'This service product will be permanently deleted',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33'
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.productService.deleteServiceProducts(product_id).subscribe({
        next: (res: any) => {
          this.toaster.success(res?.message || 'Service deleted successfully');
          this.filteredProducts = this.filteredProducts.filter(p => p._id !== product_id);
          // ✅ FIX: Adjust page if current page becomes empty after delete
          if (this.paginatedProducts.length === 1 && this.currentPage > 1) {
            this.currentPage--;
          }
          this.resetAndLoadProducts();
        },
        error: (err: any) => {
          this.toaster.error(err?.error?.message || 'Delete failed');
        }
      });
    });
  }


  preventNegative(event: KeyboardEvent) {
    if (event.key === '-' || event.key === '+') {
      event.preventDefault();
    }
  }


  limitWords(text: string, limit: number = 5): string {
    if (!text) return '—';
    const words = text.trim().split(/\s+/);
    return words.length > limit
      ? words.slice(0, limit).join(' ') + '...'
      : text;
  }

}