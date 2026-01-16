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

  headCategoryList: any[] = [];
  subCategoryList: any[] = [];

  selectedImages: { file: File; preview: string }[] = [];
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

  selectedHeadCategoryId: string = '';
  selectedLeafCategoryId: string = '';
  companyId:any;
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
    this.serviceForm = this.fb.group({
      headCategoryId: ['', Validators.required],
      subCategoryId: ['', Validators.required],
      serviceName: ['', Validators.required],
      descriptionHead: [''],
      descriptionText: [''],
      points: this.fb.array([this.fb.group({ point: [''] })])
    });
    this.loadServices();
    this.loadHeadCategories();
    this.companyId = localStorage.getItem('companyId');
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

    this.categoryService.getCategoryWithLeafNodes( headId)
      .subscribe({
        next: (res: any) => {
          const data = res?.data || [];
          this.leafCategories = data.length ? data[0].leafCategories : [];
        },
        error: () => this.toastr.error("Failed to load leaf categories")
      });
  }

  loadServices() {
    this.productApi.getProductServiceList().subscribe({
      next: (res: any) => {
        console.log("loadServices....",res)
        const data = res?.data || [];

        this.services = data.map((s: any) => ({
          ...s,
          name: s.ServiceName,
          images: (s.ServiceImages || []).map((img: string) =>
            `${environment.apiUrl}/ProductServiceImage/${img}`
          ),
          rawImages: s.ServiceImages || []
        }));
      },
      error: () => this.toastr.error("Failed to load services")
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
    this.serviceForm.reset();
    while (this.points.length > 1) this.points.removeAt(0);
    this.points.reset();
    this.selectedImages = [];
    this.isEdit = false;
    this.currentEditingServiceId = null;
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files.item(i);
      if (!file) continue;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImages.push({ file: file, preview: e.target.result });
      };
      reader.readAsDataURL(file);
    }
    event.target.value = '';
  }

  removeImage(index: number) {
    this.selectedImages.splice(index, 1);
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

  onSubmit() {
    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();
      this.toastr.warning("Please fill required fields");
      return;
    }

    const payloadDescription = {
      head: this.serviceForm.value.descriptionHead,
      text: this.serviceForm.value.descriptionText,
      points: this.serviceForm.value.points.map((p: any) => p.point).filter((x: any) => x)
    };

    const formData = new FormData();
    formData.append('companyId', this.companyId);
    formData.append('HeadCategoryId', this.serviceForm.value.headCategoryId);
    formData.append('SubCategoryId', this.serviceForm.value.subCategoryId);
    formData.append('ServiceName', this.serviceForm.value.serviceName);
    formData.append('Description', JSON.stringify(payloadDescription));

    this.selectedImages.forEach(img => {
      formData.append('ProductServiceImages', img.file);
    });

    if (this.isEdit && this.currentEditingServiceId) {
      formData.append('ServiceProductId', this.currentEditingServiceId);

      this.productApi.updateProductService(formData, this.currentEditingServiceId)
        .subscribe({
          next: () => {
            this.toastr.success("Service updated successfully");
            this.closedialog();
            this.loadServices();
          },
          error: () => this.toastr.error("Failed to update service")
        });

    } else {
      this.productApi.addProductService(formData)
        .subscribe({
          next: () => {
            this.toastr.success("Product service added successfully");
            this.closedialog();
            this.loadServices();
          },
          error: () => this.toastr.error("Failed to add product service")
        });
    }
  }

  editService(service: any) {
    console.log("resservice,,,......",service)
    this.isEdit = true;
    this.currentEditingServiceId = service._id;
    this.displayupadte = true;
  
    // Correct Description mapping
    let descObj: any = {};
    if (service.Description) {
      try {
        descObj = JSON.parse(service.Description); // parse only if exists
      } catch (e) {
        console.error("Description parse error:", e);
        descObj = {}; // fallback
      }
    } else {
      descObj = {}; // when undefined
    }
    
    console.log("descObj.... ", descObj);

    const headValue = descObj.head || "";
    const textValue = descObj.text || "";
    const pointsValue = descObj.points || [];
  
    // Step 1: patch head category & service name first
    this.serviceForm.patchValue({
      headCategoryId: service.HeadCategoryId,
      serviceName: service.ServiceName,
      descriptionHead: headValue,
      descriptionText: textValue
    });
  
    // Step 2: Load leaf categories for this head category
    this.categoryService.getCategoryWithLeafNodes(service.HeadCategoryId)
      .subscribe({
        next: (res: any) => {
          const data = res?.data || [];
          this.leafCategories = data.length ? data[0].leafCategories : [];
  
          // Step 3: Patch correct SUB CATEGORY ID
          this.serviceForm.patchValue({
            subCategoryId: service.SubCategoryId
          });
        }
      });
  
    // Clear and set points
    while (this.points.length) this.points.removeAt(0);
    
    if (pointsValue.length > 0) {
      pointsValue.forEach((p: any) =>
        this.points.push(this.fb.group({ point: [p] }))
      );
    } else {
      this.points.push(this.fb.group({ point: [''] }));
    }
  
    // Reset selected new images
    this.selectedImages = [];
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
      this.currentImageIndex =
        (this.currentImageIndex + 1) % this.currentImages.length;
    }
  }

  prevImage() {
    if (this.currentImages.length) {
      this.currentImageIndex =
        (this.currentImageIndex - 1 + this.currentImages.length) %
        this.currentImages.length;
    }
  }

  deleteServiceImage(service: any, imageName: string) {
    Swal.fire({
      title: "Are you sure?",
      text: "This image will be deleted permanently.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel"
    }).then((result) => {
      if (result.isConfirmed) {
  
        this.productApi.deleteServiceImage(service._id, imageName)
          .subscribe({
            next: () => {
              this.toastr.success("Image deleted successfully");
  
              // Refresh service list
              this.loadServices();
            },
            error: () => {
              this.toastr.error("Failed to delete image");
            }
          });
  
      }
    });
  }
  
  
  

  deleteCurrentImage() {
    if (!this.currentImages.length || !this.currentServiceIdForImages) return;
  
    const url = this.currentImages[this.currentImageIndex];
    const filename = url.split('/').pop();
  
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
        },
        error: () => this.toastr.error("Failed to delete image")
      });
  }
  
}
