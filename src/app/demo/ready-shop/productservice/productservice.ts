import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbDropdownModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { environment } from 'src/environments/environment';
import { Productservice } from '../../shopping services/productservice';
import { Categoryservice } from '../../shopping services/categoryservice';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-productservice',
  standalone: true,
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    FormsModule
  ],
  templateUrl: './productservice.html',
  styleUrls: ['./productservice.scss']
})
export class ProductserviceComponent implements OnInit {
  displayupadte = false;
  serviceForm!: FormGroup;

  selectedImages: { file: File | null; preview: string; isExisting?: boolean; imageName?: string }[] = [];
  services: any[] = [];

  // For image modal
  currentImages: string[] = [];
  currentImageIndex = 0;
  currentServiceIdForImages: string | null = null;

  // Edit mode
  isEdit = false;
  currentEditingServiceId: string | null = null;
  headCategories: any[] = [];
  leafCategories: any[] = [];

  // Loading states
  isLoading = false;
  isSubmitting = false;
  isDeletingImage = false;

  companyId: any;
  ProductServiceImagePath = `${environment.apiUrl}/ProductServiceImage/`;

  @ViewChild('imageModal') imageModal: any;

  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private productApi: Productservice,
    private categoryService: Categoryservice,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadServices();
    this.loadHeadCategories();
    this.companyId = localStorage.getItem('companyId');
  }

  initializeForm() {
    this.serviceForm = this.fb.group({
      headCategoryId: ['', Validators.required],
      subCategoryId: ['', Validators.required],
      serviceName: ['', Validators.required],
      descriptionHead: [''],
      descriptionText: [''],
      points: this.fb.array([this.fb.group({ point: [''] })])
    });
  }

  loadHeadCategories() {
    this.categoryService.getCategoryWithLeafNodes(this.companyId)
      .subscribe({
        next: (res: any) => this.headCategories = res?.data || [],
        error: () => this.toastr.error("Failed to load head categories")
      });
  }

  onHeadCategoryChange(event: any) {
    const headId = event.target.value;

    if (!headId) {
      this.leafCategories = [];
      return;
    }

    this.isLoading = true;
    this.categoryService.getCategoryWithLeafNodes(headId)
      .subscribe({
        next: (res: any) => {
          const data = res?.data || [];
          this.leafCategories = data.length ? data[0].leafCategories : [];
          this.isLoading = false;
        },
        error: () => {
          this.toastr.error("Failed to load leaf categories");
          this.isLoading = false;
        }
      });
  }

  loadServices() {
    this.isLoading = true;
    this.productApi.getProductServiceList().subscribe({
      next: (res: any) => {
        const data = res?.data || [];
        this.services = data.map((s: any) => ({
          ...s,
          name: s.ServiceName,
          images: (s.ServiceImages || []).map((img: string) =>
            `${environment.apiUrl}/ProductServiceImage/${img}`
          ),
          rawImages: s.ServiceImages || []
        }));
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error("Failed to load services");
        this.isLoading = false;
      }
    });
  }

  showupadatemodal() {
    this.displayupadte = true;
  }

  closedialog() {
    this.displayupadte = false;
    this.resetForm();
  }

  resetForm() {
    this.serviceForm.reset({
      headCategoryId: '',
      subCategoryId: '',
      serviceName: '',
      descriptionHead: '',
      descriptionText: ''
    });

    while (this.points.length) {
      this.points.removeAt(0);
    }
    this.points.push(this.fb.group({ point: [''] }));

    this.selectedImages = [];
    this.isEdit = false;
    this.currentEditingServiceId = null;
    this.leafCategories = [];
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files.item(i);
      if (!file) continue;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImages.push({
          file: file,
          preview: e.target.result,
          isExisting: false
        });
      };
      reader.readAsDataURL(file);
    }
    event.target.value = '';
  }

  removeImage(index: number) {
    const image = this.selectedImages[index];

    if (image.isExisting && image.imageName && this.currentEditingServiceId) {
      this.isDeletingImage = true;
      this.productApi
        .deleteServiceImage(this.currentEditingServiceId, image.imageName)
        .subscribe({
          next: () => {
            this.toastr.success("Image deleted successfully");
            this.selectedImages.splice(index, 1);
            this.loadServices();
            this.isDeletingImage = false;
          },
          error: () => {
            this.toastr.error("Failed to delete image");
            this.isDeletingImage = false;
          }
        });
    } else {
      this.selectedImages.splice(index, 1);
      this.toastr.info("Image removed");
    }
  }

  get points(): FormArray {
    return this.serviceForm.get('points') as FormArray;
  }

  addPoint() {
    this.points.push(this.fb.group({ point: [''] }));
  }

  removePoint(index: number) {
    if (this.points.length > 1) this.points.removeAt(index);
    else this.points.at(0).reset();
  }

  // ✅ Separate ADD Function
  addProductService() {
    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();
      this.toastr.warning("Please fill required fields");
      return;
    }

    const pointsValue = this.points.value
      .map((p: any) => p.point)
      .filter((p: string) => p && p.trim() !== '');

    const payloadDescription = {
      Head: this.serviceForm.value.descriptionHead || '',
      TextDescription: this.serviceForm.value.descriptionText || '',
      Points: pointsValue
    };

    const formData = new FormData();
    formData.append('companyId', this.companyId);
    formData.append('HeadCategoryId', this.serviceForm.value.headCategoryId);
    formData.append('SubCategoryId', this.serviceForm.value.subCategoryId);
    formData.append('ServiceName', this.serviceForm.value.serviceName);
    formData.append('Description', JSON.stringify(payloadDescription));

    // Add only new images
    this.selectedImages.forEach(img => {
      if (img.file && !img.isExisting) {
        formData.append('ProductServiceImages', img.file);
      }
    });

    this.isSubmitting = true;
    this.productApi.addProductService(formData)
      .subscribe({
        next: (res: any) => {
          this.toastr.success("Product service added successfully");
          this.closedialog();
          this.loadServices();
          this.isSubmitting = false;
        },
        error: (err: any) => {
          console.error("Add error:", err);
          this.toastr.error("Failed to add product service");
          this.isSubmitting = false;
        }
      });
  }

  // ✅ Separate UPDATE Function
  updateProductService() {
    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();
      this.toastr.warning("Please fill required fields");
      return;
    }

    const pointsValue = this.points.value
      .map((p: any) => p.point)
      .filter((p: string) => p && p.trim() !== '');

    const payloadDescription = {
      Head: this.serviceForm.value.descriptionHead || '',
      TextDescription: this.serviceForm.value.descriptionText || '',
      Points: pointsValue
    };

    const formData = new FormData();
    formData.append('companyId', this.companyId);
    formData.append('HeadCategoryId', this.serviceForm.value.headCategoryId);
    formData.append('SubCategoryId', this.serviceForm.value.subCategoryId);
    formData.append('ServiceName', this.serviceForm.value.serviceName);
    formData.append('Description', JSON.stringify(payloadDescription));
    formData.append('ServiceProductId', this.currentEditingServiceId!);

    // Add only new images (not existing ones)
    this.selectedImages.forEach(img => {
      if (img.file && !img.isExisting) {
        formData.append('ProductServiceImages', img.file);
      }
    });

    this.isSubmitting = true;
    this.productApi.updateProductService(formData, this.currentEditingServiceId!)
      .subscribe({
        next: (res: any) => {
          this.toastr.success("Service updated successfully");
          this.closedialog();
          this.loadServices();
          this.isSubmitting = false;
        },
        error: (err: any) => {
          console.error("Update error:", err);
          this.toastr.error("Failed to update service");
          this.isSubmitting = false;
        }
      });
  }

  // ✅ Main Submit Function (Calls Add or Update based on mode)
  onSubmit() {
    if (this.isEdit) {
      this.updateProductService();
    } else {
      this.addProductService();
    }
  }

  // ✅ Edit Service Function
  editService(service: any) {
    console.log("Full service object:", service);

    this.isEdit = true;
    this.currentEditingServiceId = service._id;
    // this.displayupadte = true;

    let descObj: any = {};
    if (service.Description) {
      if (typeof service.Description === 'string') {
        try {
          descObj = JSON.parse(service.Description);
        } catch (e) {
          console.error("Description parse error:", e);
          descObj = {};
        }
      } else {
        descObj = service.Description;
      }
    }

    // Patch basic values
    this.serviceForm.patchValue({
      headCategoryId: service.HeadCategoryId,
      serviceName: service.ServiceName,
      descriptionHead: descObj.Head || "",
      descriptionText: descObj.TextDescription || ""
    });

    // Load leaf categories
    this.isLoading = true;
    this.categoryService.getCategoryWithLeafNodes(service.HeadCategoryId)
      .subscribe({
        next: (res: any) => {
          const data = res?.data || [];
          this.leafCategories = data.length ? data[0].leafCategories : [];
          this.serviceForm.patchValue({
            subCategoryId: service.SubCategoryId
          });
          
          this.displayupadte = true;

          this.isLoading = false;
        },
        error: (err) => {
          console.error("Error loading leaf categories:", err);
          this.isLoading = false;
        }
      });

    // Set points array
    const pointsValue = descObj.Points || [];
    while (this.points.length) {
      this.points.removeAt(0);
    }

    if (pointsValue.length > 0) {
      pointsValue.forEach((point: string) => {
        this.points.push(this.fb.group({ point: [point] }));
      });
    } else {
      this.points.push(this.fb.group({ point: [''] }));
    }

    // Load existing images
    this.selectedImages = [];
    if (service.ServiceImages && service.ServiceImages.length > 0) {
      service.ServiceImages.forEach((imageName: string) => {
        const imageUrl = `${environment.apiUrl}/ProductServiceImage/${imageName}`;
        this.selectedImages.push({
          file: null,
          preview: imageUrl,
          isExisting: true,
          imageName: imageName
        });
      });
    }
  }

  // Helper methods for readonly display
  getHeadCategoryName(categoryId: string): string {
    if (!categoryId) return 'Not selected';
    const category = this.headCategories.find(c => c._id === categoryId);
    return category ? category.categoryName : 'Unknown Category';
  }

  getSubCategoryName(categoryId: string): string {
    if (!categoryId) return 'Not selected';
    const category = this.leafCategories.find(c => c._id === categoryId);
    return category ? category.categoryName : 'Unknown Category';
  }

  openImageModal(service: any) {
    this.currentServiceIdForImages = service._id;
    this.currentImages = service.images || [];

    if (!this.currentImages.length) {
      this.toastr.info("No images available");
      return;
    }

    this.currentImageIndex = 0;
    this.modalService.open(this.imageModal, { size: 'lg', centered: true });
  }

  onImageError(event: any) {
    event.target.src = 'assets/images/Defult/image_not_found.png';
  }

  nextImage() {
    if (this.currentImages.length) {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.currentImages.length;
    }
  }

  prevImage() {
    if (this.currentImages.length) {
      this.currentImageIndex = (this.currentImageIndex - 1 + this.currentImages.length) % this.currentImages.length;
    }
  }

  deleteCurrentImage() {
    if (!this.currentImages.length || !this.currentServiceIdForImages) return;

    const url = this.currentImages[this.currentImageIndex];
    const filename = url.split('/').pop();

    this.isDeletingImage = true;
    this.productApi.deleteServiceImage(this.currentServiceIdForImages, filename!)
      .subscribe({
        next: () => {
          this.toastr.success("Image deleted");
          this.currentImages.splice(this.currentImageIndex, 1);

          if (!this.currentImages.length) {
            this.modalService.dismissAll();
          } else {
            this.currentImageIndex = 0;
          }

          this.loadServices();
          this.isDeletingImage = false;
        },
        error: () => {
          this.toastr.error("Failed to delete image");
          this.isDeletingImage = false;
        }
      });
  }
}