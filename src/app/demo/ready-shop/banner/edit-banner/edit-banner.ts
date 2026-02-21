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
  companyId: any;
  BannerImagePath = `${environment.apiUrl}/BannerImage/`;
  ProductImagePath = `${environment.apiUrl}/ProductImage/`;

  MainCategories: any[] = [];
  allBannersListForUpdate: any[] = [];
  HeadIdForUpdateDetail = '';
  SubIdForUpdateDetail = '';
  UpdateBannerName = '';
  updatedId = '';
  imageName3 = 'Choose file';
  UpdateImagePreviewUrl: string | null = null;
  fileToUpload: File | null = null;
  isLoading = false;
  existingVariants: string[] = [];
  selectedVariants: string[] = []; 
  variantsToAdd: string[] = [];     
  variantsToRemove: string[] = []; 
  allProductsForOffer: any[] = [];
  @Input() selectedBanner: any;
  categoryOptions: Array<{ _id: string; label: string }> = [];

  constructor(
    private bannerService: Bannerservice,private categoryService: Categoryservice,private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.loadMainCategories();
    this.companyId = localStorage.getItem('companyId');
    console.log("company id in bannnerssss......", this.companyId)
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


  getAllBanners() {
    this.allBannersListForUpdate = [];
    this.isLoading = true;
    const params: any = {
      companyId: this.companyId
    };

    if (this.SubIdForUpdateDetail) {
      params.SubCategoryId = this.SubIdForUpdateDetail;
    }
    else if (this.HeadIdForUpdateDetail) {
      params.HeadCategoryId = this.HeadIdForUpdateDetail;
    } else {
      this.isLoading = false;
      return;
    }

    this.bannerService.getBannersById(params).subscribe({
      next: (res: any) => {
        this.allBannersListForUpdate = res?.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.allBannersListForUpdate = [];
        this.isLoading = false;
      }
    });
  }

  openEditModal(banner: any) {
    this.selectedBanner = banner;
    this.UpdateBannerName = banner.BannerName;
    this.updatedId = banner._id;
    this.UpdateImagePreviewUrl = banner.BannerImage? this.BannerImagePath + banner.BannerImage: null;
    // already mapped variants
    this.existingVariants = banner?.VariantsProductsIds? banner.VariantsProductsIds.map((id: any) => id.toString()): [];
    this.selectedVariants = [];
    console.log("existing", this.existingVariants);
    this.loadAllCategoryProducts(banner);
    const modal = new bootstrap.Modal(document.getElementById('editBannerModal'));
    modal.show();
  }

  loadAllCategoryProducts(banner: any) {
    const headCategoryId = banner.HeadCategory[0]?._id;
    const subCategoryId = banner.SubCategory[0]?._id;
    const payload = {
      companyId: this.companyId,
      HeadCategoryId: headCategoryId,
      SubCategoryId: subCategoryId
    };
  
    this.bannerService.getProductsInEdit(payload).subscribe({
      next: (res: any) => {
        this.allProductsForOffer = res.data || [];
        console.log("ALL PRODUCTS", this.allProductsForOffer);
      },
      error: () => {
        this.toastr.error('Failed to load products');
      }
    });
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
    // formData.append('companyId', this.companyId);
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
    const id = product._id.toString();
    if (this.existingVariants.includes(id)) {
      if (this.variantsToRemove.includes(id)) {
        this.variantsToRemove = this.variantsToRemove.filter(x => x !== id);
      } else {
        this.variantsToRemove.push(id);
      }
      return;
    }
    if (this.variantsToAdd.includes(id)) {
      this.variantsToAdd = this.variantsToAdd.filter(x => x !== id);
    } else {
      this.variantsToAdd.push(id);
    }
  }

  isVariantChecked(id: any): boolean {
    id = id.toString();
    if (this.existingVariants.includes(id) && !this.variantsToRemove.includes(id)) {
      return true;
    }
    if (this.variantsToAdd.includes(id)) {
      return true;
    }
    return false;
  }
  
  

  addSelectedProducts() {
    if (this.variantsToAdd.length === 0) {
      this.toastr.warning('Please select variants to add!');
      return;
    }
  
    const payload = {
      BannerId: this.updatedId,
      VariantsProductsId: this.variantsToAdd.map(id => id.toString()),
      BannerType: "Offer"
    };
  
    this.bannerService.updateBannerProducts(payload, 'add').subscribe({
      next: () => {
        this.toastr.success('Products added');
        this.variantsToAdd = [];
        this.getAllBanners();
      }
    });
  }

  removeSelectedProducts() {
    if (this.variantsToRemove.length === 0) {
      this.toastr.warning('Please select variants to remove!');
      return;
    }
  
    const payload = {
      BannerId: this.updatedId,
      VariantsProductsId: this.variantsToRemove.map(id => id.toString()),
      BannerType: "Offer"
    };
  
    this.bannerService.updateBannerProducts(payload, 'delete').subscribe({
      next: () => {
        this.toastr.success('Products removed');
        this.variantsToRemove = [];
        this.getAllBanners();
      }
    });
  }

  DeleteBanner(bannerId: string) {
    console.log("delete banner....id", bannerId)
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
            console.log("delete res......", res)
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

  onHeadCategoryChange(event: any) {
    const headId = event.target.value;
    this.HeadIdForUpdateDetail = headId;
    this.SubIdForUpdateDetail = '';
    this.categoryOptions = [];
    this.allBannersListForUpdate = [];

    if (!headId) return;
    this.bannerService.getdropodownlisttree(headId).subscribe({
      next: (res: any) => {
        this.buildCategoryPaths(res.data || []);
      }
    });
    this.getAllBanners();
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


}
