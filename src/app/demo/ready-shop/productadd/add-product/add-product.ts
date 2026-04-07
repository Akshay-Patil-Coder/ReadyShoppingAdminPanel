import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, QueryList, ViewChildren } from '@angular/core';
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
import { firstValueFrom } from 'rxjs'; // ✅ Required for async/await with Observables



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
  variantImageMap: { [variantIndex: number]: File[] } = {};
  @ViewChildren('variantFileInput')
  variantFileInputs!: QueryList<ElementRef<HTMLInputElement>>;
  isLoading = false;
  batchList: any[] = [];
  selectedBatches: any[] = [];
  selectedBatchIds: string[] = [];
  isDropdownOpen = false;
  selectedBatchNames: string[] = [];

  constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private categoryService: Categoryservice, private toastr: ToastrService, private bannerService: Bannerservice,
    private addproductservice: Addproductservice, private VarintsService: Variantservice,
    private cdr: ChangeDetectorRef, private eRef: ElementRef) {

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
      // points1: this.fb.array([
      //   this.createPoint()
      // ]),
      // specifications: this.fb.array([
      //   this.fb.group({
      //     key: [''],
      //     value: ['']
      //   })
      // ]),
      extraCards: this.fb.array([]),
      variants: this.fb.array([]),
      BatchIds: [[]]
    });
    // const action = this.route.snapshot.queryParamMap.get('action');
    this.loadMainCategories();
    this.loadBatches();
    this.companyId = localStorage.getItem('companyId');
  }

  // ✅ async/await added
  async loadMainCategories(): Promise<void> {
    try {
      const res: any = await firstValueFrom(
        this.categoryService.getCategoryWithLeafNodes(this.companyId)
      );
      if (res.success && Array.isArray(res.data)) {
        this.MainCategories = res.data;
        this.cdr.detectChanges();
      } else {
        this.MainCategories = [];
      }
    } catch (err: any) {
      console.error('Error fetching head categories:', err);
      const errorMsg =
        err?.error?.message ||
        err?.message ||
        'Something went wrong while fetching categories';
      this.toastr.error(errorMsg);
    }
  }

  // ✅ async/await added
  async onHeadCategoryChange(event: any): Promise<void> {
    const headId = event.target.value;
    this.subCategories = [];
    if (!headId) return;
    try {
      const res: any = await firstValueFrom(
        this.categoryService.getCategoryWithLeafNodes(headId)
      );
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        const selectedHead = res.data.find((h: any) => h._id === headId);
        this.subCategories = selectedHead?.leafCategories || [];
      } else {
        this.subCategories = [];
      }
    } catch (err: any) {
      console.error('Error fetching subcategories:', err);
      const errorMsg =
        err?.error?.message ||
        err?.message ||
        'Something went wrong while fetching Subcategories';
      this.toastr.error(errorMsg);
    }
  }

  // ✅ async/await added
  async onSubCategoryChange(event: any): Promise<void> {
    const subId = event.target.value;
    const headId = this.productForm.value.HeadCategoryId;
    this.brandList = [];
    this.productForm.patchValue({ BrandId: '' });
    this.variants = [];
    this.rowsPerVariant = [];
    this.productServices = [];
    if (!headId || !subId) return;
    try {
      const res: any = await firstValueFrom(
        this.bannerService.getBrandsByCategory({
          HeadCategoryId: headId,
          SubCategoryId: subId,
          companyId: this.companyId
        })
      );
      if (res.success) {
        this.brandList = res.data || [];
        this.cdr.detectChanges();
      } else {
        this.toastr.warning('No brands found for this category');
      }
    } catch (err: any) {
      console.error(err);
      const errorMsg =
        err?.error?.message ||
        err?.message ||
        'Something went wrong while fetching brands';
      this.toastr.error(errorMsg);
    }
    this.loadVariants();
    this.loadServices();
    this.cdr.detectChanges();
  }

  // ✅ async/await added
  async loadServices(): Promise<void> {
    const headId = this.productForm.get('HeadCategoryId')?.value;
    const subId = this.productForm.get('SubCategoryId')?.value;
    try {
      const res: any = await firstValueFrom(
        this.addproductservice.getProductServiceLists(headId, subId)
      );
      this.productServices = res?.data || [];
    } catch {
      this.toastr.error("Failed to load services");
    }
  }

  // ✅ async/await added
  async loadVariants(): Promise<void> {
    const companyId = this.companyId;
    const headId = this.productForm.get('HeadCategoryId')?.value;
    const subId = this.productForm.get('SubCategoryId')?.value;
    try {
      const res: any = await firstValueFrom(
        this.VarintsService.getVariantsByIdCategory(companyId, headId, subId)
      );
      if (res?.success && Array.isArray(res.data)) {
        this.variants = res.data;
        this.cdr.detectChanges();
      } else {
        this.variants = [];
      }
    } catch {
      this.toastr.error("Failed to load variants");
    }
  }

  // ✅ async/await added
  async loadBatches(): Promise<void> {
    try {
      const res: any = await firstValueFrom(
        this.addproductservice.getBatch()
      );
      if (res.success && Array.isArray(res.data)) {
        // ✅ FLATTEN DATA (IMPORTANT FIX)
        this.batchList = JSON.parse(JSON.stringify(res.data));
      } else {
        this.batchList = [];
      }
    } catch (err: any) {
      console.error('Batch fetch error:', err);
      this.toastr.error('Failed to load batches');
    }
  }

  dropdownOpenState: boolean[] = [];

  @HostListener('document:click')
  onClickOutside() {
    this.dropdownOpenState.fill(false);
  }

  toggleDropdown(i: number) {
    const isOpen = this.dropdownOpenState[i];
    this.dropdownOpenState.fill(false);
    this.dropdownOpenState[i] = !isOpen;
  }

  onBatchChange(event: any, batch: any, variantIndex: number) {
    const variant = this.variantss.at(variantIndex);
    let batchIds = variant.get('BatchIds')?.value || [];
    if (event.target.checked) {
      batchIds.push(batch._id);
    } else {
      batchIds = batchIds.filter((id: string) => id !== batch._id);
    }
    variant.get('BatchIds')?.setValue(batchIds);
  }

  getVariantBatchIds(variantIndex: number): string[] {
    return this.variantss.at(variantIndex)?.get('BatchIds')?.value || [];
  }
  
  onSelectChange(event: any) {
    const selectedOptions = Array.from(event.target.selectedOptions);
    this.selectedBatchIds = selectedOptions.map((o: any) => o.value);
    this.selectedBatchNames = selectedOptions.map((o: any) => o.text);
    this.productForm.get('BatchIds')?.setValue(this.selectedBatchIds);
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


  createPoint(): FormGroup {
    return this.fb.group({
      point: ['']
    });
  }


  addPoint() {
    const lastPoint = this.points.at(this.points.length - 1);
    const value = lastPoint.get('point')?.value?.trim();
    if (!value) {
      this.toastr.warning(
        'Please fill the previous point before adding a new one!',
        'Warning'
      );
      lastPoint.get('point')?.markAsTouched();
      return;
    }
    this.points.push(this.createPoint());
  }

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
      if (lastCard.invalid) {
        this.toastr.warning("Please fill all fields before adding another service");
        lastCard.markAllAsTouched();
        return;
      }
    }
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
      ProductServiceId: ['',Validators.required],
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
    if (variantsArray.length > 0) {
      const lastVariant = variantsArray.at(variantsArray.length - 1);
      if (lastVariant.invalid) {
        lastVariant.markAllAsTouched();
        this.toastr.error("Please fill all required fields before adding another variant product.");
        return;
      }
    }
    variantsArray.push(this.createVariantForm());
    this.rowsPerVariant.push([]);
  }

  createVariantForm(): FormGroup {
    const variantForm = this.fb.group({
      varientProductName: ['', Validators.required],
      price: ['', Validators.required],
      offerPercentage: [''],
      BatchIds: [[]],
      descriptionHead1: [''],
      descriptionText1: [''],
      inventoryBase: [true],
      stock: [{ value: 0, disabled: false }],
      AvailableStock: [{ value: 0, disabled: false }],
      imagePreviews: [[]],
      points1: this.fb.array([
        this.fb.group({ point: [''] })
      ]),
      specifications: this.fb.array([
        this.fb.group({
          key: [''],
          value: ['']
        })
      ])
    });
    variantForm.get('inventoryBase')?.valueChanges.subscribe(value => {
      if (value === false) {
        variantForm.get('stock')?.disable({ emitEvent: false });
        variantForm.get('AvailableStock')?.disable({ emitEvent: false });
        variantForm.patchValue(
          {
            stock: 0,
            AvailableStock: 0
          },
          { emitEvent: false }
        );
      } else {
        variantForm.get('stock')?.enable({ emitEvent: false });
        variantForm.get('AvailableStock')?.enable({ emitEvent: false });
      }
    });
    return variantForm;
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
    const lastPointGroup = arr.at(arr.length - 1) as FormGroup;
    const pointValue = lastPointGroup.get('point')?.value?.trim();
    if (!pointValue) {
      this.toastr.warning(
        'Please fill the previous point before adding a new one!',
        'Warning'
      );
      lastPointGroup.get('point')?.markAsTouched();
      return;
    }
    arr.push(
      this.fb.group({
        point: ['']
      })
    );
  }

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
    const lastSpec = specs.at(specs.length - 1) as FormGroup;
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
    this.imagePreviewsVariant[vIndex].splice(imgIndex, 1);
    this.VariantImagesFiles[vIndex].splice(imgIndex, 1);
    const fileInput = this.variantFileInputs.toArray()[vIndex];
    if (fileInput) {
      fileInput.nativeElement.value = '';
    }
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
      row.value = '';
    }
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
    const rows = this.rowsPerVariant[variantIndex];
    if (rows.length > 0) {
      const lastRow = rows[rows.length - 1];
      if (!lastRow.variantId || !lastRow.value?.toString().trim()) {
        this.toastr.warning(
          'Please fill the previous variant and value before adding a new one!',
          'Warning'
        );
        return;
      }
    }
    this.rowsPerVariant[variantIndex].push({
      variantId: '',
      value: '',
      ext: '',
      valuesList: []
    });
  }

  removeRow(variantIndex: number, rowIndex: number) {
    if (!this.rowsPerVariant[variantIndex]) return;
    this.rowsPerVariant[variantIndex].splice(rowIndex, 1);
    this.toastr.info('Variant row removed');
  }


  removeVariantProduct(index: number) {
    this.variantss.removeAt(index);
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

  handleResponseWithDelay(callback: () => void, startTime: number) {
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(2000 - elapsed, 0);
    setTimeout(() => {
      this.isLoading = false;
      callback();
    }, remainingTime);
  }

  // ✅ async/await added
  async submit(): Promise<void> {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.toastr.error(
        'Please fill all required fields before saving the product', 'Validation Error');
      return;
    }
    this.isLoading = true;
    const startTime = Date.now();
    const formValue = this.productForm.value;
    const formData = new FormData();
    formData.append("companyId", this.companyId);
    formData.append("HeadCategoryId", formValue.HeadCategoryId);
    formData.append("SubCategoryId", formValue.SubCategoryId);
    formData.append("BrandId", formValue.BrandId);
    formData.append("ProductName", formValue.ProductName);

    formData.append("CommonDescription", JSON.stringify({
      Head: formValue.descriptionHead,
      Points: (formValue.points ?? []).map((p: any) => p.point),
      TextDescription: formValue.descriptionText
    }));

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
      BatchIds: v.BatchIds,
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
    formData.append("BatchIds", JSON.stringify(this.selectedBatchIds));
    formData.append("VariantProductDatas", JSON.stringify(variantArray));
    this.CommonImagesFiles.forEach(file => {
      formData.append("ProductImages", file);
    });

    Object.keys(this.VariantImagesFiles).forEach(key => {
      const arr: File[] = this.VariantImagesFiles[Number(key)] || [];
      arr.forEach(file => formData.append("ProductImages", file));
    });

    formData.append("CommonImages", JSON.stringify(this.CommonImagesFiles.map(f => f.name)));
    this.CommonVideosFiles.forEach(file => {
      formData.append("ProductVideos", file);
    });

    try {
      const res: any = await firstValueFrom(
        this.addproductservice.addProduct(formData)
      );
      this.handleResponseWithDelay(() => {
        if (res.success) {
          this.toastr.success(res.message);
          this.productForm.reset();
          this.imagePreviews = [];
          this.selectedVideos = [];
          this.CommonImagesFiles = [];
          this.VariantImagesFiles = {};
          setTimeout(() => {
            window.location.reload();
          }, 500);
        } else {
          this.toastr.error(res.message || "Something went wrong");
        }
      }, startTime);
    } catch (err: any) {
      this.handleResponseWithDelay(() => {
        console.error("ERROR:", err);
        this.toastr.error(
          err?.error?.message || "Backend error occurred"
        );
      }, startTime);
    }
  }


}