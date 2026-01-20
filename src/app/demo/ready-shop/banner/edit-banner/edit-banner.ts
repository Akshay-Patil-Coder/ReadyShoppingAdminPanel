import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Bannerservice } from 'src/app/demo/shopping services/bannerservice';
import { Categoryservice } from 'src/app/demo/shopping services/categoryservice';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';
declare var bootstrap: any;


@Component({
  selector: 'app-edit-banner',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-banner.html',
  styleUrl: './edit-banner.scss'
})
export class EditBanner {
  companyId :any;
  BannerImagePath = `${environment.apiUrl}/BannerImage/`;
  ProductImagePath = `${environment.apiUrl}/ProductImage/`;

  MainCategories: any[] = [];
  allSubCatForDetailUpdate: any[] = [];
  allBannersListForUpdate: any[] = [];

  HeadIdForUpdateDetail = '';
  SubIdForUpdateDetail = '';
  UpdateBannerName = '';
  updatedId = '';
  imageName3 = 'Choose file';
  UpdateImagePreviewUrl: string | null = null;
  fileToUpload: File | null = null;
  isLoading = false;

  selectedProducts: string[] = [];
  @Input() selectedBanner: any;

  constructor(
    private bannerService: Bannerservice,
    private categoryService: Categoryservice,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.loadMainCategories();
    this.companyId = localStorage.getItem('companyId');
    console.log("company id in bannnerssss......",this.companyId)
  }

  loadMainCategories() {
    this.categoryService.getCategoryTree().subscribe({
      next: (res: any) => {
        const categoryTree = res?.data?.[0];
        this.MainCategories = categoryTree?.subcategories?.filter((cat: any) => cat.categoryLevel === 1) || [];
      },
      error: () => this.toastr.error('Failed to load categories')
    });
  }

  SubCategoryListForDetailUpdate() {
    const selected = this.MainCategories.find(c => c._id === this.HeadIdForUpdateDetail);
    this.allSubCatForDetailUpdate = selected?.subcategories || [];
  }

  getAllBanners() {
    if (!this.SubIdForUpdateDetail) return;
    this.isLoading = true;
    const params = { companyId: this.companyId, SubCategoryId: this.SubIdForUpdateDetail };

    this.bannerService.getBannersById(params).subscribe({
      next: (res: any) => {
        console.log("res..getall banners...", res)
        this.allBannersListForUpdate = res?.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error('Failed to fetch banners');
        this.isLoading = false;
      }
    });
  }

  openEditModal(banner: any) {
    console.log("banner....", banner)
    this.selectedBanner = banner;
    this.UpdateBannerName = banner.BannerName;
    this.updatedId = banner._id;
    this.UpdateImagePreviewUrl = banner.BannerImage ? this.BannerImagePath + banner.BannerImage : null;
    console.log("this.UpdateImagePreviewUrl..........", this.UpdateImagePreviewUrl)

    const modal = new bootstrap.Modal(document.getElementById('editBannerModal'));
    modal.show();
  }

  uploadUpdatedBannnerimage(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['jpg', 'jpeg', 'png'].includes(ext)) {
      this.toastr.error('Only JPG, JPEG, PNG allowed');
      return;
    }
    this.fileToUpload = file;
    this.imageName3 = file.name;
    const reader = new FileReader();
    reader.onload = () => (this.UpdateImagePreviewUrl = reader.result as string);
    reader.readAsDataURL(file);
  }

  onImageError(event: any) {
    event.target.src = 'assets/images/Defult/image_not_found.png';
  }

  updateFormOfBannerDetailUpdate() {
    if (!this.updatedId || !this.UpdateBannerName) {
      this.toastr.error('Banner name is required');
      return;
    }

    const formData = new FormData();
    formData.append('BannerId', this.updatedId);
    formData.append('BannerName', this.UpdateBannerName);
    formData.append('companyId', this.companyId);
    if (this.fileToUpload) formData.append('BannerImage', this.fileToUpload);

    this.bannerService.updateBannerDetails(formData).subscribe({
      next: (res) => {
        console.log("resupdatedddd....", res)
        this.toastr.success('Banner updated successfully');
        this.getAllBanners();
        const modal = bootstrap.Modal.getInstance(document.getElementById('editBannerModal'));
        modal.hide();
      },
      error: () => this.toastr.error('Failed to update banner')
    });
  }

  toggleProductSelection(product: any) {
    const index = this.selectedProducts.indexOf(product._id);
    if (index > -1) {
      this.selectedProducts.splice(index, 1);
    } else {
      this.selectedProducts.push(product._id);
    }
  }

  addSelectedProducts() {
    if (this.selectedProducts.length === 0) {
      this.toastr.warning('Please select at least one product to add!');
      return;
    }
    this.toastr.success(`${this.selectedProducts.length} product(s) added successfully!`);
    this.selectedProducts = [];
  }

  removeSelectedProducts() {
    if (this.selectedProducts.length === 0) {
      this.toastr.warning('Please select at least one product to delete!');
      return;
    }
    this.selectedBanner.ProductData = this.selectedBanner.ProductData.filter(
      (p: any) => !this.selectedProducts.includes(p._id)
    );
    this.toastr.success(`${this.selectedProducts.length} product(s) remove successfully!`);
    this.selectedProducts = [];
  }

  DeleteBanner(bannerId: string) {
    console.log("delete banner....id",bannerId)
    if (!bannerId) return;
  
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this banner?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    }).then((result) => {
      if (result.isConfirmed) {
  
        this.bannerService.deleteBanner(bannerId, this.companyId).subscribe({
          next: (res: any) => {
            console.log("delete res......",res)
            if (res.success) {
              Swal.fire('Deleted!', 'Banner has been deleted.', 'success');
              this.getAllBanners();
            } else {
              Swal.fire('Error', res.message || 'Failed to delete banner', 'error');
            }
          },
          error: (err) => {
            console.error('Delete error:', err);
            Swal.fire('Error', 'Something went wrong while deleting', 'error');
          }
        });
  
      }
    });
  }
  

}
