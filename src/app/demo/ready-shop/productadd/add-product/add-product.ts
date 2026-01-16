import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { NgbDropdownModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Categoryservice } from 'src/app/demo/shopping services/categoryservice';
import { ToastrService } from 'ngx-toastr';
import { Bannerservice } from 'src/app/demo/shopping services/bannerservice';
import { Productservice } from 'src/app/demo/shopping services/productservice';
import { Variantservice } from 'src/app/demo/shopping services/variantservice';
import { Variant } from "../../variant/variant";
import { Addproductservice } from 'src/app/demo/shopping services/addproductservice';



@Component({
  selector: 'app-add-product',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModule,
    DialogModule,
    NgbDropdownModule,
    FormsModule,
    Variant
  ],
  templateUrl: './add-product.html',
  styleUrl: './add-product.scss'
})
export class AddProduct implements OnInit {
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
  variantImageMap: { [variantIndex: number]: File[] } = {};   // <-- ADD THIS




  constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private categoryService: Categoryservice, private toastr: ToastrService, private bannerService: Bannerservice,
    private addproductservice: Addproductservice, private VarintsService: Variantservice,
    private cdr: ChangeDetectorRef) {

  }

  ngOnInit(): void {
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
    // const action = this.route.snapshot.queryParamMap.get('action');
    this.loadMainCategories();
    this.companyId = localStorage.getItem('companyId');

  }


  loadMainCategories() {
    console.log("Calling loadMainCategories with companyId =", this.companyId);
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
    this.productForm.patchValue({ BrandId: '' });

    this.variants = [];
    this.rowsPerVariant = [];
    this.productServices = [];
    // (this.productForm.get('variants') as FormArray).clear();

    if (!headId || !subId) return;
    this.bannerService.getBrandsByCategory({
      HeadCategoryId: headId,
      SubCategoryId: subId,
      companyId: this.companyId
    }).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.brandList = res.data || [];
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
        console.log("load servcideee.....0", res)
        this.productServices = res?.data || [];
      },
      error: () => this.toastr.error("Failed to load services")
    });
  }


  loadVariants() {
    const companyId = this.companyId;
    const headId = this.productForm.get('HeadCategoryId')?.value;
    const subId = this.productForm.get('SubCategoryId')?.value;
    this.VarintsService.getVariantsByIdCategory(companyId, headId, subId).subscribe({
      next: (res: any) => {
        console.log("res varient load....", res)
        if (res?.success && Array.isArray(res.data)) {
          this.variants = res.data;
          this.cdr.detectChanges();
        } else {
          this.variants = [];
        }
      },
      error: () => {
        this.toastr.error("Failed to load variants");
      }
    });
  }

  // onVariantImageSelect(event: any, variantIndex: number) {
  //   const files = Array.from(event.target.files) as File[]; 

  //   this.VariantImagesFiles[variantIndex] = files;

  //   this.imagePreviewsVariant[variantIndex] = [];
  //   files.forEach(file => {
  //     const reader = new FileReader();
  //     reader.onload = (e: any) => this.imagePreviewsVariant[variantIndex].push(e.target.result);
  //     reader.readAsDataURL(file);
  //   });
  // }

  // Getter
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


  rowsPerVariant: Array<Array<{ variantId: string; value: any; ext: string; valuesList: any[]; }>> = [];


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
    // initialize an empty rows array for this variant card
    this.rowsPerVariant.push([]);
    // this.cdr.detectChanges();
  }

  createVariantForm() {
    return this.fb.group({
      varientProductName: ['', Validators.required],
      price: ['', Validators.required],
      offerPercentage: ['', Validators.required],
      descriptionHead1: [''],
      descriptionText1: [''],
      inventoryBase: [true],          // checkbox / default true
      stock: [0, Validators.required],
      AvailableStock: [0],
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
      const row = this.rowsPerVariant[variantIndex][rowIndex];

      row.variantId = selectedVariant._id;
      row.ext = selectedVariant.Extension || '';
      row.valuesList = selectedVariant.VariantValues || [];
      row.value = ''; // reset old value
    }
    // this.cdr.detectChanges();
  }


  getInputType(row: any): string {
    const variant = this.variants.find(v => v._id === row.variantId);

    if (!variant) return 'text';

    switch (variant.VariantType) {
      case 'Number':
        return 'number';

      case 'Date':
        return 'date';

      case 'String':
      default:
        return 'text';
    }
  }


  addRow(variantIndex: number) {
    if (!this.rowsPerVariant[variantIndex]) {
      this.rowsPerVariant[variantIndex] = [];
    }

    this.rowsPerVariant[variantIndex].push({
      variantId: '',
      value: '',
      ext: '',
      valuesList: []
    });
    // this.cdr.detectChanges();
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




  submit() {
    // if (this.productForm.invalid) {
    //   this.productForm.markAllAsTouched(); // Show red fields
    //   this.toastr.error("Please fill all required fields", "Validation Error");
    //   return; // STOP here
    // }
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


    const variantArray = this.variantss.value.map((v: any, index: number) => ({
      Price: v.price,
      OfferPercentage: v.offerPercentage,
      VariantProductName: v.varientProductName,
      VariantProductImage: variantImageMap[index] ?? [],
      InventoryBaseStock: {
        InventoryBase: v.inventoryBase,
        Stock: v.stock,
        AvailableStock: v.AvailableStock
      },
      Specification: (v.specifications || []).map((s: any) => ({
        SpecificationKey: s.key,
        SpecificationValue: s.value
      })),
      VariantFields: (this.rowsPerVariant[index] || []).map(row => ({
        VariantId: row.variantId,
        VariantValue: row.value,
        Extension: row.ext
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
