import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { Categoryservice } from '../../shopping services/categoryservice';
import { ToastrService } from 'ngx-toastr';
import { Bannerservice } from '../../shopping services/bannerservice';
import { CsvService } from '../../shopping services/csv-service';

@Component({
  selector: 'app-csv-add-product',
  imports: [CommonModule, FormsModule],
  templateUrl: './csv-add-product.html',
  styleUrl: './csv-add-product.scss'
})
export class CSVAddProduct {

  productForm!: FormGroup;
  MainCategories: any[] = [];
  subCategories: any[] = [];
  brandList: any[] = [];

  headCategoryId = '';
  subCategoryId = '';
  brandId = '';

  csvProducts: any[] = [];
  previewProducts: any[] = [];

  images: File[] = [];
  videos: File[] = [];
  companyId: any;
  csvFile: any;
  productImages: any;
  productVideos: any;
  isSubmitting: any;
  csvFileName: string = '';
  imagePreviews: string[] = [];
  videoNames: string[] = [];

  constructor(private categoryService: Categoryservice, private toastr: ToastrService, private fb: FormBuilder,
    private bannerService: Bannerservice, private CsvService: CsvService) {

  }
  ngOnInit(): void {
    this.createProductForm();
    this.loadMainCategories();
    this.companyId = localStorage.getItem('companyId');
  }
  /* -------------------- CATEGORY -------------------- */


  createProductForm() {
    this.productForm = this.fb.group({
      ProductName: [''],
      HeadCategoryId: [''],
      SubCategoryId: [''],
      BrandId: [''],
  
      descriptionHead: [''],
      descriptionText: [''],
  
      points: this.fb.array([]),
      extraCards: this.fb.array([]),
      variants: this.fb.array([])
    });
  }
  
  loadMainCategories() {
    this.categoryService.getCategoryWithLeafNodes(this.companyId).subscribe({
      next: (res: any) => {
        console.log("load categrory res..", res)
        if (res.success && Array.isArray(res.data)) {
          this.MainCategories = res.data;
        } else {
          this.MainCategories = [];
        }
      },
      error: (err) => {
        console.error('Error fetching head categories:', err);
        const errorMsg =
          err?.error?.message ||
          err?.message ||
          'Something went wrong while fetching categories';
        this.toastr.error(errorMsg);
      }
    });
  }

  onHeadCategoryChange(event: any) {
    const headId = event.target.value;
    // this.SelectedHeadCategoryId = headId;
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
        const errorMsg =
          err?.error?.message ||
          err?.message ||
          'Something went wrong while fetching Subcategories';

        this.toastr.error(errorMsg);
      }
    });
  }


  onSubCategoryChange(event: any) {
    const subId = event.target.value;
    const headId = this.headCategoryId;

    this.brandList = [];
    this.brandId = '';

    if (!headId || !subId) {
      return;
    }
    this.bannerService.getBrandsByCategory({
      HeadCategoryId: headId,
      SubCategoryId: subId,
      companyId: this.companyId
    }).subscribe({
      next: (res: any) => {
        console.log("res brand...", res)
        if (res.success) {
          this.brandList = res.data || [];
        } else {
          this.toastr.warning('No brands found for this category');
        }
      },
      error: (err: any) => {
        console.error(err);
        const errorMsg =
          err?.error?.message ||
          err?.message ||
          'Something went wrong while fetching brands';

        this.toastr.error(errorMsg);
      },
    });
  }


  get points(): FormArray {
    return this.productForm.get('points') as FormArray;
  }
  
  get extraCards(): FormArray {
    return this.productForm.get('extraCards') as FormArray;
  }
  
  get variantss(): FormArray {
    return this.productForm.get('variants') as FormArray;
  }
  
  /* -------------------- CSV -------------------- */

  downloadCsvTemplate() {
    this.CsvService.downloadVariantProductCsv()
    .subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'products_template.csv';
        a.click();

        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to download CSV template');
      }
    });
  }

  onCsvUpload(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      this.toastr.error('Only CSV file allowed');
      return;
    }

    this.csvFile = file;
    this.csvFileName = file.name;
  }

  parseCsv(csvText: string) {
    const lines = csvText.split('\n').filter(l => l.trim());
    const headers = lines.shift()!.split(',');

    this.csvProducts = lines.map(line => {
      const values = line.split(',');
      const obj: any = {};
      headers.forEach((h, i) => obj[h.trim()] = values[i]?.trim());
      return obj;
    });
  }

  /* -------------------- MEDIA -------------------- */
  onImageUpload(event: any) {
    const files = Array.from(event.target.files) as File[];

    files.forEach(file => {
      this.images.push(file);
  
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviews.push(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  onVideoUpload(event: any) {
    const files = Array.from(event.target.files) as File[];

  files.forEach(file => {
    this.videos.push(file);
    this.videoNames.push(file.name);
  });
  }

  removeImage(index: number) {
    this.images.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }
  
  removeVideo(index: number) {
    this.videos.splice(index, 1);
    this.videoNames.splice(index, 1);
  }

  createPoint(): FormGroup {
    return this.fb.group({
      point: ['', Validators.required]
    });
  }


  addPoint() {
    const lastPoint = this.points.at(this.points.length - 1);
    if (lastPoint.invalid) {
      this.toastr.warning('Please fill the previous point before adding a new one!', 'Warning');
      lastPoint.markAllAsTouched();
      return;
    }
    this.points.push(this.createPoint());
  }

  removePoint(index: number) {
    this.points.removeAt(index);
    this.toastr.info('Point removed');
  }

  
  setPreviewProduct(product: any) {
    this.productForm.reset();
    this.points.clear();
    this.extraCards.clear();
    this.variantss.clear();
  
    // BASIC
    this.productForm.patchValue({
      ProductName: product.ProductName,
      HeadCategoryId: this.headCategoryId,
      SubCategoryId: this.subCategoryId,
      BrandId: this.brandId,
      descriptionHead: product.CommonDescription?.Head,
      descriptionText: product.CommonDescription?.TextDescription
    });
  
    // COMMON POINTS
    product.CommonDescription?.Points?.forEach((p: string) => {
      this.points.push(
        this.fb.group({ point: [p] })
      );
    });
  
    // PRODUCT SERVICES
    product.ProductServices?.forEach((s: any) => {
      this.extraCards.push(
        this.fb.group({
          isPaid: [s.Paid],
          ProductServiceId: [s.ProductServiceId],
          amount: [s.ProductServiceAmount],
          expiry: this.fb.group({
            hour: [s.ExpiryDate?.Hour],
            minute: [s.ExpiryDate?.Minute],
            second: [s.ExpiryDate?.Second],
            day: [s.ExpiryDate?.Day],
            week: [s.ExpiryDate?.Week],
            month: [s.ExpiryDate?.Month],
            year: [s.ExpiryDate?.Year]
          })
        })
      );
    });
  
    // VARIANTS
    product.VariantProductDatas?.forEach((v: any) => {
      this.variantss.push(
        this.fb.group({
          varientProductName: [v.VariantProductName],
          price: [v.Price],
          offerPercentage: [v.OfferPercentage],
  
          inventoryBase: [v.InventoryBaseStock?.InventoryBase],
          stock: [v.InventoryBaseStock?.Stock],
          AvailableStock: [v.InventoryBaseStock?.AvailableStock],
  
          descriptionHead1: [v.AboutProduct?.Head],
          descriptionText1: [v.AboutProduct?.TextDescription],
  
          points1: this.fb.array(
            v.AboutProduct?.Points?.map((p: string) =>
              this.fb.group({ point: [p] })
            ) || []
          ),
  
          specifications: this.fb.array(
            v.Specification?.map((s: any) =>
              this.fb.group({
                key: [s.SpecificationKey],
                value: [s.SpecificationValue]
              })
            ) || []
          ),
  
          imagePreviews: [v.VariantProductImage || []]
        })
      );
    });
  }
  

  PreviewCsvData() {
    if (!this.headCategoryId || !this.subCategoryId || !this.brandId) {
      this.toastr.warning('Please select category and brand');
      return;
    }

    if (!this.csvFile) {
      this.toastr.warning('Please upload CSV file');
      return;
    }

    const formData = new FormData();

    // BODY
    formData.append('companyId', this.companyId);
    formData.append('HeadCategoryId', this.headCategoryId);
    formData.append('SubCategoryId', this.subCategoryId);
    formData.append('BrandId', this.brandId);

    // CSV
    formData.append('CSVFile', this.csvFile);

    // IMAGES (SAFE CHECK)
    // if (this.images && this.images.length) {
    //   this.images.forEach((file: File) => {
    //     formData.append('CommonImages', file);
    //   });
    // }

    // VIDEOS (SAFE CHECK)
    // if (this.videos && this.videos.length) {
    //   this.videos.forEach((file: File) => {
    //     formData.append('CommonVideos', file);
    //   });
    // }

    this.isSubmitting = true;

    this.CsvService.previewVariantProductCSV(formData).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        console.log('CSV response:', res);

        if (res.success) {
          this.previewProducts = res.data;
          this.previewProducts.forEach(p => {
            p.ProductServices = p.ProductServices || [];
            p.VariantProductDatas = p.VariantProductDatas || [];
            p.CommonImages = p.CommonImages || [];
            p.CommonVideos = p.CommonVideos || [];
        
            p.VariantProductDatas.forEach((v:any) => {
              v.Specification = v.Specification || [];
              v.VariantFields = v.VariantFields || [];
              v.VariantProductImage = v.VariantProductImage || [];
              if (!v.InventoryBaseStock?.InventoryBase) {
                v.BatchIds = [];
              }
              v.AboutProduct = v.AboutProduct || { Head: '', Points: [], TextDescription: '' };
              v.InventoryBaseStock = v.InventoryBaseStock || {};
            });
          });
          this.toastr.success(res.message || 'CSV products uploaded successfully');
        } else {
          this.toastr.error(res.message || 'Upload failed');
        }
      },
      error: (err: any) => {
        this.isSubmitting = false;
        console.error(err);
        this.toastr.error('Something went wrong while uploading');
      }
    });
  }



  submitFinalProducts() {
    const payload = {
      companyId: this.companyId,
      HeadCategoryId: this.headCategoryId,
      SubCategoryId: this.subCategoryId,
      BrandId: this.brandId,
      ProductsData: this.previewProducts,
      productImages: this.images,
      productVideos: this.videos
    };
  
    this.CsvService.addMultipleVariantProduct(payload)
      .subscribe({
        next: (res: any) => {
          console.log("csv save res....",res)
          this.toastr.success('Products uploaded successfully');
        },
        error: err => {
          this.toastr.error(err.error?.message || 'Upload failed');
        }
      });
  }
  

}
