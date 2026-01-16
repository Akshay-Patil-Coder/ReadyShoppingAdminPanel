import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgbDropdown } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { DialogModule } from 'primeng/dialog';
import { Addproductservice } from 'src/app/demo/shopping services/addproductservice';
import { Bannerservice } from 'src/app/demo/shopping services/bannerservice';
import { Categoryservice } from 'src/app/demo/shopping services/categoryservice';
import { Productservice } from 'src/app/demo/shopping services/productservice';
import { Variantservice } from 'src/app/demo/shopping services/variantservice';
import { SharedModule } from 'src/app/theme/shared/shared.module';

@Component({
  selector: 'app-edit-product',
  imports: [CommonModule, ReactiveFormsModule, SharedModule, DialogModule, FormsModule],
  templateUrl: './edit-product.html',
  styleUrl: './edit-product.scss'
})
export class EditProduct {
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];
  selectedVideos: any[] = [];
  selectedImages: File[] = [];
  CommonImagesFiles: File[] = [];
  VariantImagesFiles: { [variantIndex: number]: File[] } = {}; // images per variant
  imagePreviewsCommon: string[] = [];
  imagePreviewsVariant: { [variantIndex: number]: string[] } = {};
  CommonVideosFiles: File[] = [];
  variantProducts: any[] = [];
  MainCategories: any[] = [];
  subCategories: any[] = [];
  brandList: any[] = [];
  productServices: any[] = [];;
  showExtraCard = false;
  showCreateCard: boolean = false;
  paid: boolean = false;
  variants: any[] = [];
  rows: any[] = [];
  productForm!: FormGroup;
  companyId: any
  selectedBrandId: any;
  variantImageMap: { [variantIndex: number]: File[] } = {};




  constructor(private fb: FormBuilder, private route: ActivatedRoute, private productApi: Productservice,
    private categoryService: Categoryservice, private toastr: ToastrService, private bannerService: Bannerservice,
    private addproductservice: Addproductservice, private VarintsService: Variantservice,
    private cdr: ChangeDetectorRef, private productService: Addproductservice) {
    this.productForm = this.fb.group({
      descriptionHead: [''],
      descriptionText: [''],
      ProductName: [''],
      HeadCategoryId: ['', Validators.required],
      SubCategoryId: ['', Validators.required],
      BrandId: ['', Validators.required],
      points: this.fb.array([
        this.createPoint()
      ]),
      points1: this.fb.array([
        this.createPoint()
      ]),
      specifications: this.fb.array([
        this.fb.group({
          key: [''],
          value: ['']
        })
      ]),
      extraCards: this.fb.array([]),
      variants: this.fb.array([]),
    });

  }

  ngOnInit(): void {
    this.loadMainCategories();
    this.ProductFetchById();
    this.companyId = localStorage.getItem('companyId');
  }


  loadMainCategories() {
    this.categoryService.getCategoryWithLeafNodes(this.companyId).subscribe({
      next: (res: any) => {
        console.log("load categrory res..", res)
        if (res.success && Array.isArray(res.data)) {
          this.MainCategories = res.data;
          this.cdr.detectChanges();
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
        this.toastr.error('Failed to load subcategories');
      }
    });
  }

  // ✅ When subcategory changes → load brands by API
  onSubCategoryChange(event: any) {
    const subId = event.target.value;
    const headId = this.productForm.value.HeadCategoryId;
    this.brandList = [];
    this.brandList = [];
    this.productForm.patchValue({ BrandId: '' });

    this.variants = [];
    this.rowsPerVariant = [];
    this.productServices = [];
    if (!headId || !subId) return;
    this.bannerService.getBrandsByCategory({
      HeadCategoryId: headId,
      SubCategoryId: subId,
      companyId: this.companyId
    }).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.brandList = res.data || [];
          if (this.selectedBrandId) {
            this.productForm.patchValue({
              BrandId: this.selectedBrandId
            });
          }
          this.cdr.detectChanges();
        } else {
          this.toastr.warning('No brands found for this category');
        }
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to fetch brands');
      },
    });
    this.loadVariants();
    this.loadServices();
    this.cdr.detectChanges();
  }

  loadServices() {
    const headId = this.productForm.get('HeadCategoryId')?.value;
    const subId = this.productForm.get('SubCategoryId')?.value;
    this.addproductservice.getProductServiceLists(headId, subId).subscribe({
      next: (res: any) => {
        this.productServices = res?.data || [];
      },
      error: () => this.toastr.error("Failed to load services")
    });
  }


  loadVariants() {
    const companyId = this.companyId;
    const headId = this.productForm.get('HeadCategoryId')?.value;
    const subId = this.productForm.get('SubCategoryId')?.value;

    // ✅ IMPORTANT GUARD
    if (!companyId || !headId || !subId) {
      console.warn('Skipping loadVariants due to missing params', {
        companyId, headId, subId
      });
      return;
    }

    this.VarintsService.getVariantsByIdCategory(companyId, headId, subId).subscribe({
      next: (res: any) => {
        if (res?.success && Array.isArray(res.data)) {
          this.variants = res.data;
        } else {
          this.variants = [];
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.toastr.error("Failed to load variants");
      }
    });
  }


  get extraCards(): FormArray {
    return this.productForm.get('extraCards') as FormArray;
  }

  get points(): FormArray {
    return this.productForm.get('points') as FormArray;
  }
  get points1(): FormArray {
    return this.productForm.get('points1') as FormArray;
  }

  // Create a Point FormGroup
  createPoint(): FormGroup {
    return this.fb.group({
      point: ['', Validators.required]
    });
  }

  // Add a Point
  addPoint() {
    const lastPoint = this.points.at(this.points.length - 1);

    if (lastPoint.invalid) {
      this.toastr.warning('Please fill the previous point before adding a new one!', 'Warning');
      lastPoint.markAllAsTouched();
      return;
    }
    this.points.push(this.createPoint());
  }
  // Remove a Point
  removePoint(index: number) {
    this.points.removeAt(index);
    this.toastr.info('Point removed');
  }

  onFileSelect(event: any) {
    const files = Array.from(event.target.files) as File[];

    files.forEach(file => {
      this.CommonImagesFiles.push(file);

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviewsCommon.push(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }


  onVideoSelect(event: any) {
    this.CommonVideosFiles = Array.from(event.target.files);

    this.selectedVideos = [];
    this.CommonVideosFiles.forEach(file => {
      const url = URL.createObjectURL(file);
      this.selectedVideos.push({ url });
    });
  }

  AddProductService() {
    if (this.extraCards.length > 0) {
      const lastCard = this.extraCards.at(this.extraCards.length - 1);
      // If last card is invalid → Show toast & stop
      if (lastCard.invalid) {
        this.toastr.warning("Please fill all fields before adding another service");
        lastCard.markAllAsTouched();  // highlight errors
        return;
      }
    }
    // If valid → Add new service card
    this.extraCards.push(this.createExtraCard());
    this.showExtraCard = true;
  }

  RemoveProductService(index: number) {
    this.extraCards.removeAt(index);
    this.toastr.info('Product Service removed');
  }


  createExtraCard(): FormGroup {
    return this.fb.group({
      isPaid: [true, Validators.required],
      ProductServiceId: ['',],
      selectedService: [''],
      amount: ['', Validators.required],
      expiry: this.fb.group({
        hour: ['',],
        minute: ['',],
        second: [''],
        day: [''],
        week: [''],
        month: [''],
        year: ['']
      })
    });
  }


  rowsPerVariant: Array<Array<{ variantId: string, value: any, ext: string }>> = [];

  addVariant() {
    const variantsArray = this.productForm.get('variants') as FormArray;

    // check if last card is incomplete
    if (variantsArray.length > 0) {
      const lastVariant = variantsArray.at(variantsArray.length - 1);

      if (lastVariant.invalid) {
        lastVariant.markAllAsTouched();
        this.toastr.error("Please fill all required fields before adding another variant product.");
        return;
      }
    }

    // If valid → add new variant
    variantsArray.push(this.createVariantForm());
    this.rowsPerVariant.push([]);
    this.cdr.detectChanges();
  }

  createVariantForm() {
    return this.fb.group({
      varientProductName: ['', Validators.required],
      price: ['', Validators.required],
      offerPercentage: ['', Validators.required],
      descriptionHead1: [''],
      imagePreviews: [[]],
      points1: this.fb.array([this.fb.group({ point: ['', Validators.required] })]),
      specifications: this.fb.array([
        this.fb.group({ key: ['', Validators.required], value: ['', Validators.required] })
      ])
    });
  }



  removeImage(index: number) {
    this.imagePreviewsCommon.splice(index, 1);
    this.selectedImages.splice(index, 1);
  }

  get variantss() {
    return this.productForm.get('variants') as FormArray;
  }

  addPoint1(index: number) {
    const arr = this.variantss.at(index).get('points1') as FormArray;
    const lastPoint = arr.at(arr.length - 1);
    // Check validation of last entered point
    if (lastPoint.invalid) {
      this.toastr.warning('Please fill the previous point before adding a new one!', 'Warning');
      lastPoint.markAllAsTouched();
      return;
    }
    // If valid, then add new point
    arr.push(this.fb.group({ point: ['', Validators.required] }));
  }

  // Remove a variant product card
  removePoint1(vIndex: number, pIndex: number) {
    const arr = this.variantss.at(vIndex).get('points1') as FormArray;
    arr.removeAt(pIndex);
    this.toastr.info('point removed');
  }

  get specifications() {
    return this.productForm.get('specifications') as FormArray;
  }

  addSpecification(vIndex: number) {
    const specs = this.variantss.at(vIndex).get('specifications') as FormArray;

    // Get last added spec row
    const lastSpec = specs.at(specs.length - 1) as FormGroup;

    // If last row is empty → don't add new row
    if (lastSpec && (!lastSpec.get('key')?.value || !lastSpec.get('value')?.value)) {
      this.toastr.warning("Please fill the previous row before adding a new one");
      return;
    }
    specs.push(this.fb.group({
      key: ['', Validators.required],
      value: ['', Validators.required]
    }));
  }

  removeSpecification(vIndex: number, sIndex: number) {
    const specs = this.variantss.at(vIndex).get('specifications') as FormArray;
    specs.removeAt(sIndex);
  }


  onVariantImageSelect(event: any, index: number) {
    const files = Array.from(event.target.files) as File[];

    if (!this.VariantImagesFiles[index]) {
      this.VariantImagesFiles[index] = [];
      this.imagePreviewsVariant[index] = [];
    }

    files.forEach(file => {
      this.VariantImagesFiles[index].push(file);

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviewsVariant[index].push(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  removeVariantImage(vIndex: number, imgIndex: number) {
    const variant = this.variantss.at(vIndex);

    variant.value.imagePreviews.splice(imgIndex, 1);
    variant.value.selectedImages.splice(imgIndex, 1);

    variant.patchValue({
      imagePreviews: [...variant.value.imagePreviews],
      selectedImages: [...variant.value.selectedImages]
    });
  }




  onVariantSelect(event: any, variantIndex: number, rowIndex: number) {
    const selectedVariantId = event.target.value;
    if (!selectedVariantId) return;
    const selectedVariant = this.variants.find((v: any) => v._id === selectedVariantId);
    if (selectedVariant) {
      this.rowsPerVariant[variantIndex][rowIndex].variantId = selectedVariant._id;
      this.rowsPerVariant[variantIndex][rowIndex].ext = selectedVariant.Extension || '';
    }
    this.cdr.detectChanges();
    // this.loadVariants();
  }


  addRow(variantIndex: number) {
    if (this.rowsPerVariant[variantIndex] === undefined) this.rowsPerVariant[variantIndex] = [];
    this.rowsPerVariant[variantIndex].push({
      variantId: '',
      value: null,
      ext: ''
    });
    this.cdr.detectChanges();
    // this.loadVariants();
  }

  removeRow(variantIndex: number, rowIndex: number) {
    if (!this.rowsPerVariant[variantIndex]) return;
    this.rowsPerVariant[variantIndex].splice(rowIndex, 1);
    this.toastr.info('Variant row removed');
  }


  removeVariantProduct(index: number) {
    this.variantss.removeAt(index);
    // remove the corresponding rows array (if any)
    if (this.rowsPerVariant[index]) this.rowsPerVariant.splice(index, 1);
    this.toastr.info('Variant product removed');
  }


  openCreateVariant() {
    this.showCreateCard = true;
    this.cdr.detectChanges();
  }

  closeVariantPopup(event: any) {
    this.showCreateCard = false;
    this.variants = [];
    this.loadVariants();
    this.cdr.detectChanges();
  }



  ProductFetchById() {
    this.route.queryParams.subscribe(params => {
      const productId = params['id'];

      if (!productId) {
        console.error('Product ID not found');
        return;
      }

      this.productService.getProductsById(productId).subscribe(
        (res: any) => {
          console.log('edit product response', res);

          if (res.success && res.data.length > 0) {
            const product = res.data[0];
            this.bindProductData(product);
          }
        },
        error => console.error(error)
      );
    });
  }


  getFileUrl(fileName: string): string {
    return `${this.productService['baseUrl']}/uploads/${fileName}`;
  }
  

  bindProductData(product: any) {
    console.log("product.........", product)

    /* ---------- BASIC FIELDS ---------- */
    this.selectedBrandId = product.BrandId;
    this.productForm.patchValue({
      ProductName: product.ProductName,
      HeadCategoryId: product.HeadCategoryId,
      SubCategoryId: product.SubCategoryId,
      BrandId: product.BrandId,
      descriptionHead: product.CommonDescription?.Head || '',
      descriptionText: product.CommonDescription?.TextDescription || ''
    });
    if (this.selectedBrandId) {
      this.productForm.patchValue({
        BrandId: this.selectedBrandId
      });
    }

    /* ---------- LOAD SUB & BRAND (important for dropdowns) ---------- */
    this.onHeadCategoryChange({ target: { value: product.HeadCategoryId } });
    this.onSubCategoryChange({ target: { value: product.SubCategoryId } });

    this.loadVariants();

    /* ---------- COMMON POINTS ---------- */
    this.points.clear();
    (product.CommonDescription?.Points || []).forEach((p: string) => {
      this.points.push(this.fb.group({ point: p }));
    });

    /* ---------- COMMON IMAGES PREVIEW ---------- */
    this.imagePreviewsCommon = (product.CommonImages || []).map(
      (img: string) => this.getFileUrl(img)
    );
    
    // this.imagePreviewsCommon = (product.CommonImages || []).map(
    //   (img: string) => `${this.productService['baseUrl']}/uploads/${img}`
    // );
    console.log(
      'Common image URL:',
      `${this.productService['baseUrl']}/uploads/${product.CommonImages?.[0]}`
    );

    /* ---------- COMMON VIDEOS PREVIEW ---------- */
    // this.selectedVideos = (product.CommonVideos || []).map((v: string) => ({
    //   url: `${this.productService['baseUrl']}/uploads/${v}`
    // }));
    this.selectedVideos = (product.CommonVideos || []).map((v: string) => ({
      url: this.getFileUrl(v)
    }));
    
    
    console.log(
      'Common video URL:',
      `${this.productService['baseUrl']}/uploads/${product.CommonVideos?.[0]}`
    );


    /* ---------- PRODUCT SERVICES ---------- */
    this.extraCards.clear();
    (product.ProductServices || []).forEach((s: any) => {
      this.extraCards.push(this.fb.group({
        isPaid: s.Paid,
        ProductServiceId: s.ProductServiceId,
        amount: s.ProductServiceAmount,
        expiry: this.fb.group({
          hour: s.ExpiryDate?.Hour,
          minute: s.ExpiryDate?.Minute,
          second: s.ExpiryDate?.Second,
          day: s.ExpiryDate?.Day,
          week: s.ExpiryDate?.Week,
          month: s.ExpiryDate?.Month,
          year: s.ExpiryDate?.Year
        })
      }));
    });

    /* ---------- VARIANT PRODUCTS ---------- */
    this.rowsPerVariant = [];

    (product.VariantProducts || []).forEach((v: any, index: number) => {
       // 🔹 bind variant image preview (ONLY THIS)
       const variantImagePreviews = (v.VariantProductImage || []).map(
        (img: string) => this.getFileUrl(img)
      );
      

      // create rows array for this variant product
      this.rowsPerVariant.push([]);

      // push ONLY its own VariantFields
      (v.VariantFields || []).forEach((vf: any) => {
        this.rowsPerVariant[index].push({
          variantId: vf.VariantId,
          value: vf.VariantValue,
          ext: vf.Extension || ''
        });
      });

      const variantGroup = this.fb.group({
        varientProductName: v.VariantProductName,
        price: v.Price,
        offerPercentage: v.OfferPercentage,
        descriptionHead1: v.AboutProduct?.Head || '',
        descriptionText1: v.AboutProduct?.TextDescription || '',
        imagePreviews: [variantImagePreviews],
        points1: this.fb.array(
          (v.AboutProduct?.Points || []).map((p: string) =>
            this.fb.group({ point: p })
          )
        ),
        specifications: this.fb.array(
          (v.Specification || []).map((s: any) =>
            this.fb.group({
              key: s.SpecificationKey,
              value: s.SpecificationValue
            })
          )
        )
      });

      this.variantss.push(variantGroup);
    });

    this.cdr.detectChanges();
  }



  OnEditSave() {
    const formValue = this.productForm.value;
    const formData = new FormData();

    // basic fields
    formData.append("companyId", this.companyId);
    formData.append("HeadCategoryId", formValue.HeadCategoryId);
    formData.append("SubCategoryId", formValue.SubCategoryId);
    formData.append("BrandId", formValue.BrandId);
    formData.append("ProductName", formValue.ProductName);

    // common description
    formData.append("CommonDescription", JSON.stringify({
      Head: formValue.descriptionHead,
      Points: (formValue.points ?? []).map((p: any) => p.point),
      TextDescription: formValue.descriptionText
    }));

    // product services
    formData.append("ProductServices", JSON.stringify(
      formValue.extraCards?.map((e: any) => ({
        Paid: e.isPaid,
        ProductServiceId: e.ProductServiceId,
        ProductServiceAmount: e.amount,
        ExpiryDate: {
          Hour: e.expiry.hour || null,
          Minute: e.expiry.minute || null,
          Second: e.expiry.second || null,
          Day: e.expiry.day || null,
          Week: e.expiry.week || null,
          Month: e.expiry.month || null,
          Year: e.expiry.year || null
        }
      })) ?? []
    ));

    // --- Build filename map for variant images (backend WILL need the names) ---
    const variantImageMap: { [key: number]: string[] } = {};
    Object.keys(this.VariantImagesFiles).forEach(key => {
      const idx = Number(key);
      const arr: File[] = this.VariantImagesFiles[idx] || [];
      variantImageMap[idx] = arr.map(f => f.name);
    });

    // --- Build VariantProductDatas JSON using filenames (not file objects) ---
    const variantArray = this.variantss.value.map((v: any, index: number) => ({
      Price: v.price,
      OfferPercentage: v.offerPercentage,
      VariantProductName: v.varientProductName,
      VariantProductImage: variantImageMap[index] ?? [],        // <-- names here
      InventoryBaseStock: {
        InventoryBase: v.inventoryBase ?? true,
        Stock: v.stock ?? 0,
        AvailableStock: v.stock ?? 0
      },
      Specification: (v.specifications || []).map((s: any) => ({
        SpecificationKey: s.key,
        SpecificationValue: s.value
      })),
      VariantFields: (v.variantFields || []).map((vf: any) => ({
        VariantId: vf.VariantId,
        VariantValue: vf.VariantValue
      })),
      AboutProduct: {
        Head: v.descriptionHead1,
        Points: (v.points1 ?? []).map((p: any) => p.point),
        TextDescription: v.descriptionText1
      }
    }));

    // Append the variant JSON (contains filenames)
    formData.append("VariantProductDatas", JSON.stringify(variantArray));
    this.CommonImagesFiles.forEach(file => {
      formData.append("ProductImages", file);
    });


    Object.keys(this.VariantImagesFiles).forEach(key => {
      const arr: File[] = this.VariantImagesFiles[Number(key)] || [];
      arr.forEach(file => formData.append("ProductImages", file));
    });


    formData.append("CommonImages", JSON.stringify(this.CommonImagesFiles.map(f => f.name)));

    // Videos
    this.CommonVideosFiles.forEach(file => {
      formData.append("ProductVideos", file);
    });

    // finally send
    this.addproductservice.addProduct(formData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.toastr.success("Product Created Successfully");
          this.productForm.reset();
          this.imagePreviews = [];
          this.selectedVideos = [];
          this.CommonImagesFiles = [];
          this.VariantImagesFiles = {};
          // setTimeout(() => {
          //      window.location.reload();
          //    }, 500);
        } else {
          this.toastr.error(res.message || "Something went wrong");
        }
      },
      error: err => {
        console.error("ERROR:", err);
        this.toastr.error("Fill All Data Proper");
      }
    });
  }

}
