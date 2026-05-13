import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Categoryservice } from 'src/app/demo/shopping services/categoryservice';
import { Bannerservice } from 'src/app/demo/shopping services/bannerservice';
import { environment } from 'src/environments/environment';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Component({
  selector: 'app-offer-banner',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './offer-banner.html',
  styleUrls: ['./offer-banner.scss'],
})
export class OfferBanner {
  addBannerFormOfOffers!: FormGroup;

  MainCategories: any[] = [];
  allSubCategoryListOfOffer: any[] = [];
  allProductListInSubCategory: any[] = [];
  productListToAdd: string[] = [];

  SubCategoryIdForOffer: string | null = null;
  changable = 'Add';
  productImg = `${environment.apiUrl}/uploads/`;

  imagePreviewUrlForOffers: string | null = null;
  imageName2 = 'Upload image';
  file2: File | null = null;

  AddBannerType = 'AddOfferBanner';
  companyId: any;
  SelectedHeadCategoryId: any;

  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private categoryService: Categoryservice,
    private bannerService: Bannerservice,
    public globalService: Globalservice
  ) { }



  ProductImage = this.globalService.ProductImage;



  ngOnInit(): void {
    this.addBannerFormOfOffers = this.fb.group({
      BannerName: ['', Validators.required],
      HeadCategoryId: ['', Validators.required],
      SubCategoryId: ['', Validators.required],
      Position: ['', Validators.required],
      OfferPercentage: ['', Validators.required],
    });

    this.loadMainCategories();
    this.companyId = localStorage.getItem('companyId');
  }

  // ✅ Load head (main) categories using new API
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
      },
    });
  }

  // ✅ Load subcategories when head category changes
  onHeadCategoryChange(event: any) {
    const headId = event.target.value;
    this.SelectedHeadCategoryId = headId;
    this.allSubCategoryListOfOffer = [];

    if (!headId) return;

    this.categoryService.getCategoryWithLeafNodes(headId).subscribe({
      next: (res: any) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const selectedHead = res.data.find((cat: any) => cat._id === headId);
          this.allSubCategoryListOfOffer = selectedHead?.leafCategories || [];
        } else {
          this.allSubCategoryListOfOffer = [];
        }
      },
      error: (err) => {
        console.error('Error fetching subcategories:', err);
        this.toastr.error('Failed to load subcategories');
      },
    });
  }

  // ✅ Fetch products for the selected subcategory
  getAllProducts() {
    const subId = this.addBannerFormOfOffers.get('SubCategoryId')?.value;
    if (!subId) return;

    this.SubCategoryIdForOffer = subId;

    this.bannerService.getProductsBySubCategory(subId).subscribe({
      next: (res: any) => {
        console.log("res product:", res);

        let products = [];

        if (Array.isArray(res)) {
          products = res;
        } else if (Array.isArray(res?.data)) {
          products = res.data;
        }

        // ✅ Simple if–else
        if (products.length > 0) {
          this.allProductListInSubCategory = products;
        } else {
          this.allProductListInSubCategory = [];
          this.toastr.info(res?.message || 'No products found for this subcategory');
        }
      },
      error: (err) => {
        console.error('Error fetching products:', err);
        this.toastr.error('No products found for this subcategory');
      },
    });
  }


  onImageError(event: any) {
    event.target.src = '../../../assets/default/image-not-found.jpg';
  }

  // ✅ Image upload
  uploadOfferImage(event: any) {
    const file = event.target.files[0];
    if (file && ['jpg', 'jpeg', 'png'].includes(file.name.split('.').pop().toLowerCase())) {
      this.imageName2 = file.name;
      const reader = new FileReader();
      reader.onload = () => (this.imagePreviewUrlForOffers = reader.result as string);
      reader.readAsDataURL(file);
      this.file2 = file;
    } else {
      this.toastr.error('Please upload a valid image (jpg, jpeg, png)');
    }
  }

  // ✅ Select / Deselect products for offer
  addProductInOfferList(productId: string, event: any) {
    const checked = event.target.checked;
    if (checked) {
      if (!this.productListToAdd.includes(productId)) this.productListToAdd.push(productId);
    } else {
      this.productListToAdd = this.productListToAdd.filter((id) => id !== productId);
    }
  }

  // ✅ Submit offer banner
  addBannerOfOffer() {
    if (this.addBannerFormOfOffers.invalid || !this.file2) {
      this.toastr.warning('Please fill all required fields and upload image');
      return;
    }

    if (this.productListToAdd.length === 0) {
      this.toastr.warning('Please select at least one product for the offer');
      return;
    }

    this.isSubmitting = true;

    const formData = new FormData();
    formData.append('BannerName', this.addBannerFormOfOffers.get('BannerName')?.value);
    formData.append('BannerImage', this.file2);
    formData.append('HeadCategoryId', this.addBannerFormOfOffers.get('HeadCategoryId')?.value);
    formData.append('SubCategoryId', this.addBannerFormOfOffers.get('SubCategoryId')?.value);
    formData.append('Position', this.addBannerFormOfOffers.get('Position')?.value);
    formData.append('OfferPercentage', this.addBannerFormOfOffers.get('OfferPercentage')?.value);
    formData.append('VariantsProductsIds', JSON.stringify(this.productListToAdd));
    formData.append('BannerType', 'Offer');
    formData.append('companyId', this.companyId);

    this.bannerService.addBanner(formData).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        if (res?.success) {
          this.toastr.success('Offer Banner added successfully');
          this.addBannerFormOfOffers.reset();
          this.file2 = null;
          this.imagePreviewUrlForOffers = null;
          this.imageName2 = 'Upload image';
          this.allProductListInSubCategory = [];
          this.productListToAdd = [];
          setTimeout(() => {
            window.location.reload();
          }, 500);
        } else {
          this.toastr.error(res?.message || 'Failed to add offer banner');
        }
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Error adding offer banner');
      },
    });
  }
}
