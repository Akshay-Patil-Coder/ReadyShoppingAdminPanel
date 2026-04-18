import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { DialogModule } from 'primeng/dialog';
import { Addproductservice } from 'src/app/demo/shopping services/addproductservice';
import { Bannerservice } from 'src/app/demo/shopping services/bannerservice';
import { Categoryservice } from 'src/app/demo/shopping services/categoryservice';
import { Variantservice } from 'src/app/demo/shopping services/variantservice';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { Variant } from '../../variant/variant';
import Swal from 'sweetalert2';
import { catchError, of, firstValueFrom, forkJoin } from 'rxjs';

@Component({
  selector: 'app-edit-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SharedModule, DialogModule, FormsModule, Variant],
  templateUrl: './edit-product.html',
  styleUrl: './edit-product.scss'
})
export class EditProduct implements OnInit {

  // ── Media ────────────────────────────────────────────────────────────────
  selectedVideos: any[] = [];
  CommonImagesFiles: File[] = [];
  CommonVideosFiles: File[] = [];
  imagePreviewsCommon: string[] = [];
  VariantImagesFiles: { [variantIndex: number]: File[] } = {};

  // ── Dropdown data ────────────────────────────────────────────────────────
  MainCategories: any[] = [];
  subCategories: any[] = [];
  brandList: any[] = [];
  productServices: any[] = [];
  variants: any[] = [];

  // ── State ────────────────────────────────────────────────────────────────
  showExtraCard = false;
  showCreateCard = false;
  isLoading = false;

  // ── IDs ──────────────────────────────────────────────────────────────────
  companyId: any;
  selectedBrandId: any;
  productId: any;

  batchList: any[] = [];
  selectedBatches: any[] = [];
  selectedBatchIds: string[] = [];
  isDropdownOpen = false;
  selectedBatchNames: string[] = [];
  variantIds: (string | null)[] = [];

  // ── Variant fields table (outside the reactive form) ─────────────────────
  rowsPerVariant: Array<Array<{
    variantId: string;
    value: any;
    ext: string;
    valuesList?: any[];
  }>> = [];

  productForm!: FormGroup;
  dropdownOpenState: boolean[] = [];


  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private categoryService: Categoryservice,
    private toastr: ToastrService,
    private bannerService: Bannerservice,
    private addproductservice: Addproductservice,
    private VarintsService: Variantservice,
    private cdr: ChangeDetectorRef,
    // NOTE: Addproductservice used for both addproductservice & productService roles
    private productService: Addproductservice,
    private router: Router
  ) {
    this.productForm = this.fb.group({
      descriptionHead: [''],
      descriptionText: [''],
      ProductName: [''],
      HeadCategoryId: ['', Validators.required],
      SubCategoryId: ['', Validators.required],
      BrandId: ['', Validators.required],
      // FIX 1: points is for Common Description only.
      //        points1 / specifications live INSIDE each variant FormGroup — NOT here.
      points: this.fb.array([this.createPoint()]),
      extraCards: this.fb.array([]),
      variants: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    // FIX 2: set companyId BEFORE calling anything that depends on it
    this.companyId = localStorage.getItem('companyId');
    this.loadMainCategories();
    this.loadBatches();
    this.ProductFetchById();
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  /** Reads HeadCategoryId safely even when the control is disabled. */
  private getHeadCategoryId(): string {
    // FIX 3: getRawValue() reads disabled controls; .value returns null for them
    return this.productForm.getRawValue().HeadCategoryId || '';
  }

  private getSubCategoryId(): string {
    return this.productForm.getRawValue().SubCategoryId || '';
  }

  // ── Categories / Brands ───────────────────────────────────────────────────

  loadMainCategories() {
    // FIX 2 (continued): loadMainCategories called without param in the original
    this.categoryService.getCategoryWithLeafNodes().subscribe({
      next: (res: any) => {
        this.MainCategories = res.success && Array.isArray(res.data) ? res.data : [];
        this.cdr.detectChanges();
      },
      error: () => this.toastr.error('Failed to load head categories')
    });
  }

  onHeadCategoryChange(event: any) {
    const headId = event.target.value;
    this.subCategories = [];
    if (!headId) return;

    this.categoryService.getCategoryWithLeafNodes(headId).subscribe({
      next: (res: any) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const selected = res.data.find((h: any) => h._id === headId);
          this.subCategories = selected?.leafCategories || [];
        } else {
          this.subCategories = [];
        }
        this.cdr.detectChanges();
      },
      error: () => this.toastr.error('Failed to load subcategories')
    });
  }

  onSubCategoryChange(event: any) {
    const subId = event.target.value;
    // FIX 3: use helper that calls getRawValue() so disabled HeadCategoryId is read correctly
    const headId = this.getHeadCategoryId();

    this.brandList = [];
    this.productForm.patchValue({ BrandId: '' });
    this.variants = [];
    this.rowsPerVariant = [];
    this.productServices = [];

    if (!headId || !subId) return;

    this.bannerService.getBrandsByCategory({
      SubCategoryId: subId,
      companyId: this.companyId
    }).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.brandList = res.data || [];
          if (this.selectedBrandId) {
            this.productForm.patchValue({ BrandId: this.selectedBrandId });
          }
          this.cdr.detectChanges();
        } else {
          this.toastr.warning('No brands found for this category');
        }
      },
      error: () => this.toastr.error('Failed to fetch brands')
    });

    this.loadVariants();
    this.loadServices();
    this.cdr.detectChanges();
  }

  loadServices() {
    const headId = this.getHeadCategoryId();
    const subId = this.getSubCategoryId();
    if (!headId || !subId) return;

    this.addproductservice.getProductServiceLists(headId, subId).subscribe({
      next: (res: any) => { this.productServices = res?.data || []; },
      error: () => this.toastr.error('Failed to load services')
    });
  }

  loadVariants() {
    const headId = this.getHeadCategoryId();
    const subId = this.getSubCategoryId();
    if (!this.companyId || !headId || !subId) return;

    this.VarintsService.getVariantsByIdCategory(this.companyId, headId, subId).subscribe({
      next: (res: any) => {
        this.variants = res?.success && Array.isArray(res.data) ? res.data : [];
        this.cdr.detectChanges();
      },
      error: () => this.toastr.error('Failed to load variants')
    });
  }

  // ── Form Accessors ────────────────────────────────────────────────────────

  get extraCards(): FormArray { return this.productForm.get('extraCards') as FormArray; }
  get points(): FormArray { return this.productForm.get('points') as FormArray; }
  get variantss(): FormArray { return this.productForm.get('variants') as FormArray; }

  getVariantPoints1(vIndex: number): FormArray {
    return this.variantss.at(vIndex).get('points1') as FormArray;
  }

  getVariantSpecs(vIndex: number): FormArray {
    return this.variantss.at(vIndex).get('specifications') as FormArray;
  }

  // ── Common Description Points ─────────────────────────────────────────────

  createPoint(): FormGroup {
    return this.fb.group({ point: ['', Validators.required] });
  }

  addPoint() {
    const last = this.points.at(this.points.length - 1);
    if (last.invalid) { last.markAllAsTouched(); this.toastr.warning('Fill the current point first'); return; }
    this.points.push(this.createPoint());
  }

  removePoint(index: number) {
    this.points.removeAt(index);
    this.toastr.info('Point removed');
  }

  // ── Common Images ─────────────────────────────────────────────────────────

  onFileSelect(event: any) {
    const files = Array.from(event.target.files) as File[];
    files.forEach(file => {
      this.CommonImagesFiles.push(file);
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviewsCommon.push(reader.result as string);
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    });
  }

  updateCommonImages() {
    if (!this.CommonImagesFiles.length) { this.toastr.warning('No images selected'); return; }
    const fd = new FormData();
    fd.append('ProductId', this.productId);
    fd.append('Operation', 'add');
    this.CommonImagesFiles.forEach(f => fd.append('ProductImages', f));
    this.addproductservice.updateCommonImages(fd).subscribe({
      next: (res: any) => {
        if (res.success) { this.toastr.success(res.message); this.CommonImagesFiles = []; }
        else this.toastr.error(res.message);
      },
      error: () => this.toastr.error('Image update failed')
    });
  }

  deleteCommonImage(index: number) {
    const imageUrl = this.imagePreviewsCommon[index];
    const imageName = imageUrl.split('/').pop();
    const fd = new FormData();
    fd.append('ProductId', this.productId);
    fd.append('ImageName', imageName!);
    fd.append('Operation', 'delete');
    this.addproductservice.updateCommonImages(fd).subscribe({
      next: (res: any) => {
        if (res.success) { this.imagePreviewsCommon.splice(index, 1); this.toastr.success('Image deleted'); }
      }
    });
  }

  // ── Common Videos ─────────────────────────────────────────────────────────

  onVideoSelect(event: any) {
    this.CommonVideosFiles = Array.from(event.target.files);
    this.selectedVideos = this.CommonVideosFiles.map(f => ({ url: URL.createObjectURL(f) }));
  }

  updateCommonVideos() {
    if (!this.CommonVideosFiles.length) { this.toastr.warning('No videos selected'); return; }
    const fd = new FormData();
    fd.append('ProductId', this.productId);
    fd.append('Operation', 'add');
    this.CommonVideosFiles.forEach(f => fd.append('ProductVideos', f));
    this.addproductservice.updateCommonVideos(fd).subscribe({
      next: (res: any) => {
        if (res.success) { this.toastr.success(res.message); this.CommonVideosFiles = []; }
        else this.toastr.error(res.message);
      },
      error: () => this.toastr.error('Video update failed')
    });
  }

  deleteCommonVideo(index: number) {
    const videoUrl = this.selectedVideos[index].url;
    const videoName = videoUrl.split('/').pop();
    const fd = new FormData();
    fd.append('ProductId', this.productId);
    fd.append('VideoName', videoName);
    fd.append('Operation', 'delete');
    this.addproductservice.updateCommonVideos(fd).subscribe({
      next: (res: any) => {
        if (res.success) { this.selectedVideos.splice(index, 1); this.toastr.success('Video deleted'); }
      }
    });
  }

loadBatches() {
  this.addproductservice.getBatch().subscribe({
    next: (res: any) => {
      if (res.success && Array.isArray(res.data)) {
        this.batchList = JSON.parse(JSON.stringify(res.data));
      } else {
        this.batchList = [];
      }
    },
    error: () => this.toastr.error('Failed to load batches')
  });
}

// Fix toggleDropdown to accept index
toggleDropdown(i: number) {
  this.dropdownOpenState[i] = !this.dropdownOpenState[i];
}

// Fix onBatchChange (already has variantIndex, just ensure it's correct)
onBatchChange(event: any, batch: any, variantIndex: number) {
  const variant = this.variantss.at(variantIndex);
  let batchIds = variant.get('BatchIds')?.value || [];
  if (event.target.checked) {
    batchIds = [...batchIds, batch._id];
  } else {
    batchIds = batchIds.filter((id: string) => id !== batch._id);
  }
  variant.get('BatchIds')?.setValue(batchIds);
}

// Add helper
getVariantBatchIds(variantIndex: number): string[] {
  return this.variantss.at(variantIndex)?.get('BatchIds')?.value || [];
}
  // ── Extra Product Services ────────────────────────────────────────────────

  AddProductService() {
    if (this.extraCards.length > 0) {
      const last = this.extraCards.at(this.extraCards.length - 1);
      if (last.invalid) { last.markAllAsTouched(); this.toastr.warning('Fill all fields before adding another service'); return; }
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
      ProductServiceId: [''],
      amount: ['', Validators.required],
      expiry: this.fb.group({
        hour: [''], minute: [''], second: [''],
        day: [''], week: [''], month: [''], year: ['']
      })
    });
  }

  // ── Variant Products ──────────────────────────────────────────────────────

  addVariant() {
    if (this.variantss.length > 0) {
      const last = this.variantss.at(this.variantss.length - 1);
      if (last.invalid) {
        last.markAllAsTouched();
        this.toastr.error('Fill all required fields before adding another variant.');
        return;
      }
    }
    this.variantss.push(this.createVariantForm());
    this.rowsPerVariant.push([]);
    // FIX 6: always push null for new (unsaved) variants
    this.variantIds.push(null);
    this.cdr.detectChanges();
  }

  createVariantForm(): FormGroup {
    const vf = this.fb.group({
      VariantProductId: [null],
      varientProductName: ['', Validators.required],
      price: ['', Validators.required],
      offerPercentage: ['', Validators.required],
      BatchIds: [[]],
      descriptionHead1: [''],
      descriptionText1: [''],
      inventoryBase: [true],
      stock: [{ value: 0, disabled: false }],
      AvailableStock: [{ value: 0, disabled: false }],
      imagePreviews: [[]],
      // FIX 1: points1 and specifications belong INSIDE each variant FormGroup
      points1: this.fb.array([this.fb.group({ point: ['', Validators.required] })]),
      specifications: this.fb.array([
        this.fb.group({ key: ['', Validators.required], value: ['', Validators.required] })
      ])
    });
    this.applyInventoryLogic(vf, vf.get('inventoryBase')?.value);
    vf.get('inventoryBase')?.valueChanges.subscribe(val => this.applyInventoryLogic(vf, val));
    return vf;
  }

  applyInventoryLogic(vf: FormGroup, inventoryBase: any) {
    const isBase = inventoryBase === true || inventoryBase === 'true';
    if (!isBase) {
      vf.get('stock')?.disable({ emitEvent: false });
      vf.get('AvailableStock')?.disable({ emitEvent: false });
      vf.patchValue({ stock: 0, AvailableStock: 0 }, { emitEvent: false });
    } else {
      vf.get('stock')?.enable({ emitEvent: false });
      vf.get('AvailableStock')?.enable({ emitEvent: false });
    }
  }

  removeVariantProduct(index: number) {
    const variantId = this.variantss.at(index).get('VariantProductId')?.value;
    if (!variantId) {
      this.variantss.removeAt(index);
      this.rowsPerVariant.splice(index, 1);
      // FIX 11: keep variantIds in sync
      this.variantIds.splice(index, 1);
      this.toastr.info('Variant removed');
      return;
    }
    Swal.fire({
      title: 'Delete Variant?',
      text: 'This variant will be permanently deleted!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then(result => {
      if (!result.isConfirmed) return;
      Swal.fire({ title: 'Deleting...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      this.productService.deleteProductOrVariants({
        ProductId: this.productId,
        VariantIds: [variantId],
        deleteType: 'VARIANT' as const
      }).subscribe({
        next: () => {
          this.variantss.removeAt(index);
          this.rowsPerVariant.splice(index, 1);
          this.variantIds.splice(index, 1);
          Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Variant removed.', timer: 1600, showConfirmButton: false });
        },
        error: () => Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete variant' })
      });
    });
  }

  // ── Variant Description Points ────────────────────────────────────────────

  addPoint1(vIndex: number) {
    const arr = this.getVariantPoints1(vIndex);
    const last = arr.at(arr.length - 1);
    if (last.invalid) { last.markAllAsTouched(); this.toastr.warning('Fill the current point first'); return; }
    arr.push(this.fb.group({ point: ['', Validators.required] }));
  }

  removePoint1(vIndex: number, pIndex: number) {
    this.getVariantPoints1(vIndex).removeAt(pIndex);
    this.toastr.info('Point removed');
  }

  // ── Specifications ────────────────────────────────────────────────────────

  addSpecification(vIndex: number) {
    const specs = this.getVariantSpecs(vIndex);
    const last = specs.at(specs.length - 1) as FormGroup;
    if (last && (!last.get('key')?.value || !last.get('value')?.value)) {
      this.toastr.warning('Fill the previous row before adding a new one'); return;
    }
    specs.push(this.fb.group({ key: ['', Validators.required], value: ['', Validators.required] }));
  }

  removeSpecification(vIndex: number, sIndex: number) {
    this.getVariantSpecs(vIndex).removeAt(sIndex);
  }

  // ── Variant Images ────────────────────────────────────────────────────────

  onVariantImageSelect(event: any, index: number) {
    const files = Array.from(event.target.files) as File[];
    if (!this.VariantImagesFiles[index]) this.VariantImagesFiles[index] = [];
    // FIX 5 (preview): read via get().value, not .value (which skips disabled controls)
    const current: string[] = [...(this.variantss.at(index).get('imagePreviews')?.value || [])];
    files.forEach(file => {
      this.VariantImagesFiles[index].push(file);
      const reader = new FileReader();
      reader.onload = () => {
        current.push(reader.result as string);
        // FIX 5: use patchValue so Angular detects the array change
        this.variantss.at(index).patchValue({ imagePreviews: [...current] });
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    });
  }

  updateVariantImages(index: number, variantProductId: string | null) {
    const files = this.VariantImagesFiles[index];
    if (!files?.length) { this.toastr.warning('Please select images first'); return; }
    if (!variantProductId) { this.toastr.warning('Save the product first before updating variant images'); return; }
    const fd = new FormData();
    fd.append('ProductId', this.productId);
    fd.append('VariantProductId', variantProductId);
    fd.append('Operation', 'add');
    files.forEach(f => fd.append('ProductImages', f));
    this.addproductservice.updateCommonImages(fd).subscribe({
      next: (res: any) => {
        if (res.success) { this.toastr.success('Variant images updated'); this.VariantImagesFiles[index] = []; }
      },
      error: () => this.toastr.error('Variant image update failed')
    });
  }

  deleteVariantImage(vIndex: number, imageUrl: string, variantProductId: string | null) {
    const imageName = imageUrl.split('/').pop();
    if (!imageName || !variantProductId) return;
    const fd = new FormData();
    fd.append('ProductId', this.productId);
    fd.append('VariantProductId', variantProductId);
    fd.append('Operation', 'delete');
    fd.append('ImageName', imageName);
    this.addproductservice.updateCommonImages(fd).subscribe({
      next: (res: any) => {
        if (res.success) {
          // FIX 5: patchValue instead of mutating .value directly
          const current: string[] = this.variantss.at(vIndex).get('imagePreviews')?.value || [];
          this.variantss.at(vIndex).patchValue({ imagePreviews: current.filter(img => img !== imageUrl) });
          this.cdr.detectChanges();
          this.toastr.success('Variant image deleted');
        } else {
          this.toastr.error(res.message);
        }
      },
      error: () => this.toastr.error('Delete failed')
    });
  }

  // ── Variant Field Rows ────────────────────────────────────────────────────

  addRow(variantIndex: number) {
    if (!this.rowsPerVariant[variantIndex]) this.rowsPerVariant[variantIndex] = [];
    this.rowsPerVariant[variantIndex].push({ variantId: '', value: '', ext: '', valuesList: [] });
  }

  removeRow(variantIndex: number, rowIndex: number) {
    if (!this.rowsPerVariant[variantIndex]) return;
    this.rowsPerVariant[variantIndex].splice(rowIndex, 1);
    this.toastr.info('Variant row removed');
  }

  /**
   * FIX 10: HTML now calls (ngModelChange)="onVariantSelect($event, i, r)"
   * so $event is the raw selected value string (not an Event object).
   */
  onVariantSelect(selectedVariantId: string, variantIndex: number, rowIndex: number) {
    if (!selectedVariantId) return;
    const selected = this.variants.find(v => v._id === selectedVariantId);
    if (!selected) return;
    const row = this.rowsPerVariant[variantIndex][rowIndex];
    row.variantId = selected._id;
    row.ext = selected.Extension || '';
    row.valuesList = selected.VariantValues || [];
    row.value = '';
  }

  getInputType(row: any): string {
    const variant = this.variants.find(v => v._id === row.variantId);
    if (!variant) return 'text';
    switch (variant.VariantType) {
      case 'Number': return 'number';
      case 'Date': return 'date';
      default: return 'text';
    }
  }

  // ── Create Variant Popup ──────────────────────────────────────────────────

  openCreateVariant() {
    this.showCreateCard = true;
    this.cdr.detectChanges();
  }

  closeVariantPopup(_event: any) {
    this.showCreateCard = false;
    this.variants = [];
    this.loadVariants();
    this.cdr.detectChanges();
  }

  // ── Fetch & Bind Product ──────────────────────────────────────────────────

  ProductFetchById() {
    this.route.queryParams.subscribe(params => {
      const productId = params['id'];
      if (!productId) { console.error('Product ID not found'); return; }
      this.productId = productId;
      this.productService.getProductsById(productId).subscribe({
        next: (res: any) => {
          if (res.success && res.data.length > 0) this.bindProductData(res.data[0]);
        },
        error: err => console.error(err)
      });
    });
  }

  getFileUrl(fileName: string): string {
    return `${this.productService['ImageUrl']}/${fileName}`;
  }

  lockCategoryFields() {
    this.productForm.get('HeadCategoryId')?.disable({ emitEvent: false });
    this.productForm.get('SubCategoryId')?.disable({ emitEvent: false });
    this.productForm.get('BrandId')?.disable({ emitEvent: false });
  }

  bindProductData(product: any) {
    this.selectedBrandId = product.BrandId;
    this.productForm.patchValue({
      ProductName: product.ProductName,
      HeadCategoryId: product.HeadCategoryId,
      SubCategoryId: product.SubCategoryId,
      BrandId: product.BrandId,
      descriptionHead: product.CommonDescription?.Head || '',
      descriptionText: product.CommonDescription?.TextDescription || ''
    });

    this.lockCategoryFields();

    // Trigger category cascades to populate subCategories, brandList, variants, services
    this.onHeadCategoryChange({ target: { value: product.HeadCategoryId } });
    this.onSubCategoryChange({ target: { value: product.SubCategoryId } });

    // Common description points
    this.points.clear();
    (product.CommonDescription?.Points || []).forEach((p: string) => {
      this.points.push(this.fb.group({ point: [p, Validators.required] }));
    });

    // Media
    this.imagePreviewsCommon = (product.CommonImages || []).map((img: string) => this.getFileUrl(img));
    this.selectedVideos = (product.CommonVideos || []).map((v: string) => ({ url: this.getFileUrl(v) }));

    // Extra services
    this.extraCards.clear();
    this.loadServices();
    this.bindExtraProductServices(product.ProductServices || []);

    // Variant products
    this.variantss.clear();
    this.rowsPerVariant = [];
    this.variantIds = [];

    (product.VariantProducts || []).forEach((v: any, index: number) => {
      // FIX 6: populate variantIds from server data
      this.variantIds[index] = v._id;

      const variantImagePreviews = (v.VariantProductImage || []).map(
        (img: string) => this.getFileUrl(img)
      );

      // Specifications
      const specArray: FormArray = (v.Specification?.length)
        ? this.fb.array(v.Specification.map((s: any) => this.fb.group({
            key: [s.SpecificationKey || '', Validators.required],
            value: [s.SpecificationValue || '', Validators.required]
          })))
        : this.fb.array([this.fb.group({ key: ['', Validators.required], value: ['', Validators.required] })]);

      // FIX 8: ensure at least one empty row if Points array is empty
      const rawPoints: string[] = v.AboutProduct?.Points || [];
      const points1Array: FormArray = rawPoints.length
        ? this.fb.array(rawPoints.map(p => this.fb.group({ point: [p, Validators.required] })))
        : this.fb.array([this.fb.group({ point: ['', Validators.required] })]);

      // Variant field rows
      this.rowsPerVariant.push([]);
      (v.VariantFields || []).forEach((vf: any) => {
        const matchedVariant = this.variants.find(vt => vt._id === vf.VariantId);
        this.rowsPerVariant[index].push({
          variantId: vf.VariantId,
          value: vf.VariantValue,
          ext: vf.Extension || '',
          valuesList: matchedVariant?.VariantValues || []
        });
      });

      const variantGroup = this.fb.group({
        VariantProductId: [v._id],
        varientProductName: [v.VariantProductName, Validators.required],
        price: [v.Price, Validators.required],
        offerPercentage: [v.OfferPercentage, Validators.required],
        BatchIds: [v.BatchIds || []],
        descriptionHead1: [v.AboutProduct?.Head || ''],
        descriptionText1: [v.AboutProduct?.TextDescription || ''],
        inventoryBase: [v.InventoryBaseStock?.InventoryBase ?? true],
        stock: [v.InventoryBaseStock?.Stock ?? 0],
        AvailableStock: [v.InventoryBaseStock?.AvailableStock ?? 0],
        imagePreviews: [variantImagePreviews],
        points1: points1Array,
        specifications: specArray
      });

      this.applyInventoryLogic(variantGroup, v.InventoryBaseStock?.InventoryBase);
      this.variantss.push(variantGroup);
    });

    this.cdr.detectChanges();
  }

  bindExtraProductServices(services: any[]) {
    this.extraCards.clear();
    services.forEach((s: any) => {
      this.extraCards.push(this.fb.group({
        isPaid: [s.Paid],
        ProductServiceId: [s.ProductServiceId],
        amount: [s.ProductServiceAmount],
        expiry: this.fb.group({
          hour: [s.ExpiryDate?.Hour ?? ''],
          minute: [s.ExpiryDate?.Minute ?? ''],
          second: [s.ExpiryDate?.Second ?? ''],
          day: [s.ExpiryDate?.Day ?? ''],
          week: [s.ExpiryDate?.Week ?? ''],
          month: [s.ExpiryDate?.Month ?? ''],
          year: [s.ExpiryDate?.Year ?? '']
        })
      }));
    });
    this.cdr.detectChanges();
  }

  // ── Save ──────────────────────────────────────────────────────────────────

 async updateVariantProducts(): Promise<void> {
  const requests = this.variantss.controls.map((vg, index) => {
    const raw = (vg as FormGroup).getRawValue();
    const variantRows = this.rowsPerVariant[index] || [];

    const fd = new FormData();
    fd.append('ProductId', this.productId);
    fd.append('Operation', 'add');
    if (raw.VariantProductId) fd.append('VariantProductId', raw.VariantProductId);
    fd.append('VariantProductName', raw.varientProductName);
    fd.append('Price', raw.price);
    fd.append('OfferPercentage', raw.offerPercentage);
    fd.append('BatchIds', JSON.stringify(raw.BatchIds || []));
    fd.append('InventoryBaseStock', JSON.stringify({
      InventoryBase: raw.inventoryBase,
      Stock: raw.stock,
      AvailableStock: raw.AvailableStock
    }));
    fd.append('AboutProduct', JSON.stringify({
      Head: raw.descriptionHead1 || '',
      Points: (raw.points1 || []).map((p: any) => p.point),
      TextDescription: raw.descriptionText1 || ''
    }));
    fd.append('Specification', JSON.stringify(
      (raw.specifications || []).map((s: any) => ({
        SpecificationKey: s.key,
        SpecificationValue: s.value
      }))
    ));

    const uniqueVariantFields = variantRows.filter(
      (r, i, arr) => i === arr.findIndex(t => t.variantId === r.variantId && t.value === r.value)
    );
    fd.append('VariantFields', JSON.stringify(
      uniqueVariantFields.map(row => ({ VariantId: row.variantId, VariantValue: row.value }))
    ));

    (this.VariantImagesFiles[index] || []).forEach(file => fd.append('ProductImages', file));

    return this.addproductservice.updateVariantProduct(fd).pipe(
      catchError(() => {
        this.toastr.error(`Variant ${index + 1} update failed`);
        return of(null);
      })
    );
  });

  if (requests.length === 0) return;

  // ✅ await ALL variant calls to finish together
  const results = await firstValueFrom(forkJoin(requests));

  results.forEach((res: any, index: number) => {
    if (res?.data?._id && !this.variantss.at(index).get('VariantProductId')?.value) {
      (this.variantss.at(index) as FormGroup).patchValue({ VariantProductId: res.data._id });
      this.variantIds[index] = res.data._id;
    }
  });
}

 async OnEditSave(): Promise<void> {
  this.isLoading = true;
  const fv = this.productForm.getRawValue();

  const payload = {
    ProductId: this.productId,
    ProductName: fv.ProductName,
    CommonDescription: {
      Head: fv.descriptionHead,
      Points: (fv.points || []).map((p: any) => p.point),
      TextDescription: fv.descriptionText
    },
    ProductServices: (fv.extraCards || []).map((e: any) => ({
      Paid: e.isPaid,
      ProductServiceId: e.ProductServiceId,
      ProductServiceAmount: e.amount,
      ExpiryDate: {
        Hour: e.expiry?.hour || null,
        Minute: e.expiry?.minute || null,
        Second: e.expiry?.second || null,
        Day: e.expiry?.day || null,
        Week: e.expiry?.week || null,
        Month: e.expiry?.month || null,
        Year: e.expiry?.year || null
      }
    }))
  };

  try {
    // ✅ await product detail update first
    const res: any = await firstValueFrom(
      this.addproductservice.updateProductDetail(payload)
    );

    if (res.success) {
      this.toastr.success(res.message);

      // ✅ await ALL variants to finish before stopping spinner
      await this.updateVariantProducts();

      this.toastr.success('All variants updated successfully');
    } else {
      this.toastr.error(res.message || 'Product update failed');
    }
  } catch (err) {
    console.error(err);
    this.toastr.error('Failed to update product details');
  } finally {
    // ✅ always runs — stops spinner whether success or error
    this.isLoading = false;
    this.router.navigate(['ready-shop/product-add']);
  }
}
}