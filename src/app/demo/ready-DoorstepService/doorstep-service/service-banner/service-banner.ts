import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { DoorstepBannerservice } from '../../services-doorstep/doorstep-bannerservice';
import { DoorstepProductservice } from '../../services-doorstep/doorstep-productservice';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-service-banner',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './service-banner.html',
  styleUrl: './service-banner.scss',
})
export class ServiceBanner implements OnInit {

  // ===== TAB STATE =====
  changable: any = 'Add';
  AddBannerType: any = 'AddOfferBanner';
  EditBanner: any = 'EditDetail';
  EditProduct: any = 'Adding';

  // ===== MODAL VISIBILITY =====
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;

  // ===== EDIT MODAL TABS =====
  editTab: 'info' | 'products' = 'info';
  productEditTab: 'add' | 'delete' = 'add';

  // ===== SELECTED BANNERS =====
  selectedBannerForEdit: any = null;
  bannerToDelete: any = null;

  // ===== FORMS =====
  addBannerFormOfBrand!: FormGroup;
  updateDetailOfBannerForm!: FormGroup;
  addBannerFormOfOffers!: FormGroup;

  // ===== IMAGE/FILE HANDLES =====
  imagePreviewUrl: string | null = null;
  imagePreviewUrlForOffers: string | null = null;
  UpdateImagePreviewUrl: string | null = null;
  imageName: string = 'upload image';
  imageName2: string = 'upload image';
  imageName3: string = 'upload image';
  file: any;
  file2: any;
  file3: any;

  // ===== CATEGORY DATA =====
  MainCategories: any[] = [];
  allSubCategoryList: { id: any; name: string; image: string }[] = [];
  allSubCatForDetailUpdate: { id: any; name: string; image: string }[] = [];
  allSubCategoryListOfOffer: { id: any; name: string; image: string }[] = [];
  selectedCategory: any;
  selectedCategoryForOffer: any;

  // ===== PRODUCT DATA =====
  allBrandsListInSubCategory: any[] = [];
  allProductListInSubCategory: any[] = [];
  newProductListToAddInOffers: any[] = [];
  ProductsAlltoDelete: any[] = [];
  productListToAdd: any[] = [];
  ProductListToaddInOfferBanner: any[] = [];

  // ===== BANNER DATA =====
  allBannersListForUpdate: any[] = [];

  // ===== SELECTED IDs =====
  SubCategoryId: any;
  SubCategoryIdForOffer: any = null;
  selectableBrand: any;
  HeadIdForUpdateDetail: any = '';
  SubIdForUpdateDetail: any = '';
  UpdateBannerName: any = '';
  updatedId: any = '';
  BannerIdOfOffer: any = '';

  // ===== UI STATE =====
  dataList: boolean = false;
  showFormToUdateDetail: boolean = false;
  openUpdate: boolean = false;

  // ===== PATHS =====
  productImg!: string;
  BannerImagePath!: string;

  // ===== COMPUTED PROPERTIES =====
  get totalBanners(): number {
    return this.allBannersListForUpdate?.length || 0;
  }

  get activeOffers(): number {
    return this.allBannersListForUpdate?.filter((b: any) => b.BannerType === 'Offer').length || 0;
  }

  get totalLinkedProducts(): number {
    return this.allBannersListForUpdate?.reduce(
      (acc: number, b: any) => acc + (b.ServicesInfo?.length || 0), 0
    ) || 0;
  }

  constructor(
    public fb: FormBuilder,
    private toaster: ToastrService,
    private categoryServices: Categoryservice,
    private global: Globalservice,
    private bannerServices: DoorstepBannerservice,
    private productServices: DoorstepProductservice
  ) {
    this.addBannerFormOfBrand = this.fb.group({
      BannerName: ['', [Validators.required]],
      HeadCategoryId: ['', [Validators.required]],
      SubCategoryId: ['', [Validators.required]],
      Position: ['', [Validators.required]],
      BrandId: ['', [Validators.required]],
    });
    this.updateDetailOfBannerForm = this.fb.group({
      BannerName: ['', [Validators.required]],
      BannerId: ['', [Validators.required]],
    });
    this.addBannerFormOfOffers = this.fb.group({
      BannerName: ['', [Validators.required]],
      HeadCategoryId: ['', [Validators.required]],
      SubCategoryId: ['', [Validators.required]],
      Position: ['', [Validators.required]],
      OfferPercentage: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.BannerImagePath = this.global.serviceBannerImage;
    this.productImg = this.global.serviceProductImage;
    this.allMainCategories();
  }

  // ===== MODAL OPERATIONS =====
  openCreateModal(): void {
    this.resetFormOfOffer();
    this.showCreateModal = true;
    this.changable = 'Add';
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  openEditModal(banner: any, tab: 'info' | 'products' = 'info'): void {
    this.selectedBannerForEdit = banner;
    this.updatedId = banner._id;
    this.UpdateBannerName = banner.BannerName;
    this.UpdateImagePreviewUrl = banner.BannerImage
      ? this.BannerImagePath + banner.BannerImage
      : null;
    this.imageName3 = 'upload image';
    this.file3 = null;
    this.editTab = tab;
    this.productEditTab = 'add';

    if (tab === 'products') {
      this.UpdateProduct(banner._id);
    }

    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedBannerForEdit = null;
    this.updatedId = '';
    this.UpdateBannerName = '';
    this.UpdateImagePreviewUrl = null;
    this.ProductListToaddInOfferBanner = [];
    this.dataList = false;
  }

  openDeleteModal(banner: any): void {
    this.bannerToDelete = banner;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.bannerToDelete = null;
  }

  onOverlayClick(event: MouseEvent, type: 'create' | 'edit' | 'delete'): void {
    if ((event.target as HTMLElement).classList.contains('sb-modal-overlay')) {
      if (type === 'create') this.closeCreateModal();
      if (type === 'edit') this.closeEditModal();
      if (type === 'delete') this.closeDeleteModal();
    }
  }

  triggerFileInput(id: string): void {
    document.getElementById(id)?.click();
  }

  // ===== CATEGORY OPERATIONS =====
  allMainCategories(): void {
    try {
      this.categoryServices.getServiceCategoryTree().subscribe({
        next: (result: any) => {
          if (result?.data?.[0]?.subcategories) {
            this.MainCategories = result.data[0].subcategories;
            console.log(this.MainCategories);
          }
        },
        error: () => this.toaster.error('data not found'),
      });
    } catch (error) {
      console.log(error, 'headservices');
    }
  }

  SubCategoryListOfFffer(): void {
    this.addBannerFormOfOffers.get('SubCategoryId')?.reset();
    this.addBannerFormOfOffers.get('Position')?.reset();
    this.allSubCategoryListOfOffer = [];
    this.SubCategoryIdForOffer = null;
    this.selectedCategoryForOffer = this.addBannerFormOfOffers.get('HeadCategoryId')?.value;
    this.fetchCategoriesForOffer(this.selectedCategoryForOffer, '', '');
  }

  SubCategoryListForDetailUpdate(): void {
    this.BannerIdOfOffer = null;
    this.dataList = false;
    this.showFormToUdateDetail = false;
    this.ProductListToaddInOfferBanner = [];
    this.allSubCatForDetailUpdate = [];
    this.SubIdForUpdateDetail = null;
    this.newProductListToAddInOffers = [];
    this.ProductsAlltoDelete = [];
    this.allBannersListForUpdate = [];
    this.fetchCategoriesForUpdateDetail(this.HeadIdForUpdateDetail, '', '');
  }

  fetchCategoriesForOffer(_id: any, categoryName: any, imageName: any): void {
    try {
      this.categoryServices.getSubSevicesCategory(_id).subscribe({
        next: (result: any) => {
          if (result.data && result.data.length > 0) {
            result.data.forEach((data: any) => {
              if (data._id !== this.selectedCategory) {
                console.log(_id, categoryName, imageName, 'obj');
              }
              this.fetchCategoriesForOffer(data._id, data.serviceCategoryName, data.serviceImage);
            });
          } else {
            console.log(_id, categoryName, imageName, 'obj2');
            if (!this.allSubCategoryListOfOffer.some((cat) => cat.id === _id)) {
              this.allSubCategoryListOfOffer.push({ id: _id, name: categoryName, image: imageName });
              console.log(this.allSubCategoryListOfOffer, 'subcategories');
            }
          }
        },
        error: (error: any) => {
          console.error('Error fetching categories:', error);
        },
      });
    } catch (error) {
      console.error('Unexpected error in fetchCategories:', error);
    }
  }

  fetchCategoriesForUpdateDetail(_id: any, categoryName: any, imageName: any): void {
    try {
      this.categoryServices.getSubSevicesCategory(_id).subscribe({
        next: (result: any) => {
          if (result.data && result.data.length > 0) {
            result.data.forEach((data: any) => {
              if (data._id !== this.HeadIdForUpdateDetail) {
                console.log(_id, categoryName, imageName, 'obj');
              }
              this.fetchCategoriesForUpdateDetail(data._id, data.serviceCategoryName, data.imageName);
            });
          } else {
            console.log(_id, categoryName, imageName, 'obj2');
            if (!this.allSubCatForDetailUpdate.some((cat) => cat.id === _id)) {
              this.allSubCatForDetailUpdate.push({ id: _id, name: categoryName, image: imageName });
              console.log(this.allSubCatForDetailUpdate, 'newsubcategories');
            }
          }
        },
        error: (error: any) => {
          console.error('Error fetching categories:', error);
        },
      });
    } catch (error) {
      console.error('Unexpected error in fetchCategories:', error);
    }
  }

  // ===== PRODUCT OPERATIONS =====
  getAllProducts(): void {
    this.addBannerFormOfOffers.get('Position')?.reset();
    this.SubCategoryIdForOffer = null;
    this.SubCategoryIdForOffer = this.addBannerFormOfOffers.get('SubCategoryId')?.value;
    this.allProductListInSubCategory = [];
    this.allProductsInSubcategory(this.SubCategoryIdForOffer);
  }

  allProductsInSubcategory(_id: any): void {
    try {
      if (!_id) {
        this.toaster.error('please select SubCategory');
        return;
      }
      this.productServices.getserviceProductBySubId(_id).subscribe({
        next: (result: any) => {
          if (result.data) {
            this.allProductListInSubCategory = result.data;
            console.log(this.allProductListInSubCategory, 'all product');
          } else {
            this.toaster.error('product Not Found');
          }
        },
        error: (error: any) => {
          this.toaster.error('product Not Found');
        },
      });
    } catch (error) {
      console.log('Brand Not Found');
    }
  }

  addProductInOfferList(productId: any, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked) {
      if (!this.productListToAdd.includes(productId)) {
        this.productListToAdd.push(productId);
        console.log(this.productListToAdd, 'trending product list');
      }
    } else {
      const index = this.productListToAdd.indexOf(productId);
      if (index > -1) {
        this.productListToAdd.splice(index, 1);
      }
      console.log(this.productListToAdd, 'trending product list');
    }
  }

  addProductInOfferBanner(productId: any, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked) {
      if (!this.ProductListToaddInOfferBanner.includes(productId)) {
        this.ProductListToaddInOfferBanner.push(productId);
        console.log(this.ProductListToaddInOfferBanner, 'trending product list');
      }
    } else {
      const index = this.ProductListToaddInOfferBanner.indexOf(productId);
      if (index > -1) {
        this.ProductListToaddInOfferBanner.splice(index, 1);
      }
    }
  }

  // ===== BANNER CRUD OPERATIONS =====
  getAllBanners(): void {
    this.BannerIdOfOffer = null;
    this.showFormToUdateDetail = false;
    this.ProductListToaddInOfferBanner = [];
    this.UpdateBannerName = null;
    this.updatedId = null;
    this.dataList = false;
    this.allBannersListForUpdate = [];
    this.newProductListToAddInOffers = [];
    this.ProductsAlltoDelete = [];
    this.allbannersList(this.HeadIdForUpdateDetail, this.SubIdForUpdateDetail);
  }

  allbannersList(HeadCategoryId: string, SubCategoryId: string): void {
    console.log(HeadCategoryId, SubCategoryId, 'datassssseds');
    if (!HeadCategoryId || !SubCategoryId) {
      this.toaster.error('please select the both categories(sub category/head category)');
      return;
    }
    try {
      console.log(HeadCategoryId, SubCategoryId);
      this.bannerServices.getBannersByHeadIdAndSubId(HeadCategoryId, SubCategoryId).subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('Banners Not Found');
            return;
          }
          this.allBannersListForUpdate = result.data;
          console.log(this.allBannersListForUpdate, 'all banners');
        },
        error: (error: any) => {
          this.toaster.error('bannners not found');
        },
      });
    } catch (error) {
      console.log(error, 'banners fetch');
    }
  }

  addBannerOfOffer(): void {
    if (this.addBannerFormOfOffers.invalid || !this.file2) {
      this.toaster.error('Please fill all required fields and upload an image.');
      return;
    }

    const data = new FormData();
    data.append('BannerName', this.addBannerFormOfOffers.get('BannerName')?.value);
    data.append('BannerImage', this.file2);
    data.append('HeadServiceId', this.addBannerFormOfOffers.get('HeadCategoryId')?.value);
    data.append('SubServiceId', this.addBannerFormOfOffers.get('SubCategoryId')?.value);
    data.append('Position', this.addBannerFormOfOffers.get('Position')?.value);
    data.append('OfferPercentage', this.addBannerFormOfOffers.get('OfferPercentage')?.value);
    data.append('ServicesId', JSON.stringify(this.productListToAdd));
    data.append('BannerType', 'Offer');
    data.append('companyId', this.global.companyId);

    data.forEach((value, key) => {
      console.log(`${key}: ${value}`, 'data');
    });
    try {
      this.bannerServices.addserviceBanner(data).subscribe({
        next: (result: any) => {
          if (result.success) {
            this.toaster.success('Banner Created Succesfully');
            console.log(result, 'this is banner data');
            this.closeCreateModal();
            this.resetFormOfOffer();
          }
        },
        error: (error: any) => {
          this.toaster.error('something wrong', error.message);
        },
      });
    } catch (error) {
      console.log('something error', error);
    }
  }

  updateFormOfBannerDetailUpdate(): void {
    if (!this.updatedId || !this.UpdateBannerName) {
      this.toaster.error('please fill all details');
      return;
    }
    try {
      let data = new FormData();
      data.append('BannerId', this.updatedId);
      data.append('BannerName', this.UpdateBannerName);
      if (this.file3) {
        data.append('BannerImage', this.file3);
      }
      this.bannerServices.updateBannerDetail(data).subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('not updated');
            return;
          }
          this.toaster.success('updated succesfully');
          this.closeEditModal();
          this.getAllBanners();
          this.updatedId = null;
          this.UpdateBannerName = null;
          this.UpdateImagePreviewUrl = null;
          this.imageName3 = 'upload Image';
          this.openUpdate = false;
        },
        error: (error: any) => {
          this.toaster.error('not updated');
        },
      });
    } catch (error) {
      console.log(error, 'error in update banner');
    }
  }

  confirmDeleteBanner(): void {
    if (!this.bannerToDelete?._id) return;

    if (this.bannerToDelete._id == this.updatedId) {
      this.toaster.error('you already selected that item for make update');
      return;
    }
    try {
      this.bannerServices.deleteBanner(this.bannerToDelete._id).subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('not deleted');
            return;
          }
          this.toaster.success('succesfully deleted');
          this.closeDeleteModal();
          this.getAllBanners();
        },
        error: (error: any) => {
          this.toaster.error('not deleted');
        },
      });
    } catch (error) {
      console.log(error, 'error to delete the banner');
    }
  }

  EditBannerNew(EachBanner: any): void {
    this.showFormToUdateDetail = true;
    this.UpdateBannerName = null;
    this.UpdateImagePreviewUrl = null;
    this.UpdateImagePreviewUrl = this.BannerImagePath + EachBanner.BannerImage;
    this.UpdateBannerName = EachBanner.BannerName;
    this.updatedId = EachBanner._id;
    this.openUpdate = true;
  }

  // ===== BANNER PRODUCT MANAGEMENT =====
  UpdateProduct(EachBannerId: any): void {
    console.log('product ()');
    console.log(EachBannerId, 'EachBannerId');
    this.BannerIdOfOffer = EachBannerId;
    console.log(this.BannerIdOfOffer, 'id');

    if (this.BannerIdOfOffer) {
      try {
        this.bannerServices.getBannersByBannerId(this.BannerIdOfOffer).subscribe({
          next: (result: any) => {
            if (result.data) {
              console.log(result.data, 'data');
              // IMPORTANT: Access ServicesInfo from the first banner in the array
              this.ProductsAlltoDelete = result.data[0]?.ServicesInfo || [];
              console.log(this.ProductsAlltoDelete, 'all product to delete');
              this.dataList = true;
            } else {
              this.toaster.error('Products Not Found');
            }
          },
          error: (error: any) => {
            this.toaster.error('Products Not Found');
          },
        });
      } catch (error) {
        console.log('Product Not Found');
      }
    }

    console.log(this.ProductsAlltoDelete, 'banner product');

    try {
      if (!this.SubIdForUpdateDetail) {
        this.toaster.error('please select SubCategory');
        return;
      }
      this.productServices.getserviceProductBySubId(this.SubIdForUpdateDetail).subscribe({
        next: (result: any) => {
          if (result.data) {
            this.newProductListToAddInOffers = result.data;
            console.log(this.newProductListToAddInOffers, 'newer product');
            this.dataList = true;
          } else {
            this.toaster.error('Products Not Found');
          }
        },
        error: (error: any) => {
          this.toaster.error('Products Not Found');
        },
      });
    } catch (error) {
      console.log('Product Not Found');
    }
  }

  SubmitProductsInOfferBanner(): void {
    if (!this.BannerIdOfOffer || !this.ProductListToaddInOfferBanner || this.ProductListToaddInOfferBanner.length == 0) {
      this.toaster.error('please select the products');
      return;
    }
    let obj: any = {
      BannerId: this.BannerIdOfOffer,
      ServicesId: this.ProductListToaddInOfferBanner,
      BannerType: 'Offer',
    };

    try {
      this.bannerServices.updateBannerServices('add', obj).subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('not added products');
            return;
          }
          this.toaster.success('product added successfully');
          obj = null;
          this.ProductListToaddInOfferBanner = [];
          this.UpdateProduct(this.BannerIdOfOffer);
        },
      });
    } catch (error) {
      console.log(error, 'error while adding product in offer banner');
    }
  }

  DeleteProductFromBanner(_id: any) {
    if (!_id) {
      this.toaster.error('please select the product')
      return;
    }

    // Try sending as array since backend expects array for $in operator
    let obj = {
      "BannerId": this.BannerIdOfOffer,
      "ServicesId": [_id],  // Wrap in array
      "BannerType": "Offer"
    };

    console.log('Delete payload:', obj);

    try {
      this.bannerServices.updateBannerServices('delete', obj).subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('not deleted')
            return;
          }
          this.toaster.success('deleted successfully')
          this.UpdateProduct(this.BannerIdOfOffer)
        },
        error: (error: any) => {
          console.error('Delete error:', error);
          this.toaster.error(error.error?.message || 'not deleted')
        }
      })
    } catch (error) {
      console.log(error, 'error while deleting product in offer banner');
    }
  }

  // ===== FILE UPLOAD HANDLERS =====
  uploadOfferImage(event: any): void {
    const file = event.target.files[0] as File;
    if (file) {
      const fileName = file.name;
      const fileNameParts = fileName.split('.');
      const extension = fileNameParts.length > 1 ? fileNameParts[fileNameParts.length - 1].toLowerCase() : '';

      if (['jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'].includes(extension)) {
        this.imageName2 = file.name;

        const reader = new FileReader();
        reader.onload = () => {
          this.imagePreviewUrlForOffers = reader.result as string;
        };
        reader.readAsDataURL(file);
        this.file2 = file;
      } else {
        this.toaster.error('Please add file extension with jpg, jpeg, or png.');
      }
    }
  }

  uploadUpdatedBannnerimage(event: any): void {
    const file = event.target.files[0] as File;
    if (file) {
      const fileName = file.name;
      const fileNameParts = fileName.split('.');
      const extension = fileNameParts.length > 1 ? fileNameParts[fileNameParts.length - 1].toLowerCase() : '';

      if (['jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'].includes(extension)) {
        this.imageName3 = file.name;

        const reader = new FileReader();
        reader.onload = () => {
          this.UpdateImagePreviewUrl = reader.result as string;
        };
        reader.readAsDataURL(file);
        this.file3 = file;
      } else {
        this.toaster.error('Please add file extension with jpg, jpeg, or png.');
      }
    }
  }

  // ===== RESET OPERATIONS =====
  resetFormOfOffer(): void {
    this.addBannerFormOfOffers.reset();
    this.imagePreviewUrlForOffers = null;
    this.imageName2 = 'upload image';
    this.file2 = null;
    this.allSubCategoryListOfOffer = [];
    this.selectedCategory = null;
    this.allProductListInSubCategory = [];
    this.SubCategoryIdForOffer = null;
    this.SubCategoryId = [];
    this.productListToAdd = [];
  }
}