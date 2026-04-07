import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoryservice } from '../../shopping services/categoryservice';
import { ToastrService } from 'ngx-toastr';
import { Bannerservice } from '../../shopping services/bannerservice';
import { CsvService } from '../../shopping services/csv-service';
import { Variantservice } from '../../shopping services/variantservice';
import { Addproductservice } from '../../shopping services/addproductservice';
import { Router } from '@angular/router';

@Component({
  selector: 'app-csv-add-product',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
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
  previewProducts: any;

  images: File[] = [];
  videos: File[] = [];
  companyId: any;
  csvFile: any;
  productImages: any;
  productVideos: any;
  isSubmitting: any;
  isSubmittingProduct: any;
  csvFileName: string = '';
  imagePreviews: { name: string, url: string }[] = [];
  videoNames: string[] = [];
  previewProductForms: FormGroup[] = [];
  showExtraCard = false;
  showCreateCard: boolean = false;
  variants: any[] = [];
  rows: any[] = [];
  productServices: any[] = [];
  baseUrl = 'http://localhost:5000';
  videoError: boolean[] = [];
  extraCommonImages: { [productIndex: number]: File[] } = {};
  extraCommonImagePreviews: { [productIndex: number]: string[] } = {};

  extraVariantImages: { [key: string]: File[] } = {};
  extraVariantImagePreviews: { [key: string]: string[] } = {};
  extraCommonVideos: { [productIndex: number]: File[] } = {};
  extraCommonVideoNames: { [productIndex: number]: string[] } = {};
  videoPreviewMap: { [name: string]: string } = {};
  batchList: any[] = [];
  dropdownOpenState: { [key: string]: boolean } = {};


  constructor(private categoryService: Categoryservice, private toastr: ToastrService, private fb: FormBuilder,
    private bannerService: Bannerservice, private CsvService: CsvService, private cdr: ChangeDetectorRef,
    private VarintsService: Variantservice, private addproductservice: Addproductservice, private router: Router) {

  }
  ngOnInit(): void {
    this.loadMainCategories();
    this.companyId = localStorage.getItem('companyId');
    this.loadBatches();
  }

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
    this.loadVariants();
    this.loadServices();
  }

  loadServices() {
    const companyId = this.companyId;
    const headId = this.headCategoryId;
    const subId = this.subCategoryId;
    if (!companyId || !headId || !subId) {
      console.warn('Skipping Services due to missing params', {
        companyId, headId, subId
      });
      return;
    }
    this.addproductservice.getProductServiceLists(headId, subId).subscribe({
      next: (res: any) => {
        this.productServices = res?.data || [];
      },
      error: () => this.toastr.error("Failed to load services")
    });
  }

  loadVariants() {
    const companyId = this.companyId;
    const headId = this.headCategoryId;
    const subId = this.subCategoryId;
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
      error: (err: any) => {
        console.error(err);
        this.toastr.error("Failed to load variants");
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

  toggleVariantDropdown(pIndex: number, vIndex: number) {
    const key = `${pIndex}_${vIndex}`;
    this.dropdownOpenState[key] = !this.dropdownOpenState[key];
  }

  isVariantDropdownOpen(pIndex: number, vIndex: number): boolean {
    return this.dropdownOpenState[`${pIndex}_${vIndex}`] || false;
  }

  getVariantBatchIds(form: FormGroup, vIndex: number): string[] {
    return (this.getVariants(form).at(vIndex).get('BatchIds')?.value) || [];
  }

  onVariantBatchChange(event: any, batch: any, form: FormGroup, vIndex: number) {
    const ctrl = this.getVariants(form).at(vIndex).get('BatchIds');
    let ids: string[] = ctrl?.value || [];
    if (event.target.checked) {
      ids = [...ids, batch._id];
    } else {
      ids = ids.filter((id: string) => id !== batch._id);
    }
    ctrl?.setValue(ids);
  }


  downloadCsvTemplate() {
    this.CsvService.downloadVariantProductCsv()
      .subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);

          const a = document.createElement('a');
          a.href = url;
          a.download = 'products_template.xlsx';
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

    if (file.name.endsWith('.csv') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      this.csvFile = file;
      this.csvFileName = file.name;

    }
    else {
      this.toastr.error('Only CSV or excel file allowed');
      return;
    }

  }


  onImageUpload(event: any) {
    const files = Array.from(event.target.files) as File[];

    files.forEach(file => {
      this.images.push(file);

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviews.push({
          name: file.name,
          url: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    });
  }
  removeUploadedCommonImage(fi: any, img: any) {
    this.previewProducts[fi].CommonImages = this.previewProducts[fi]?.CommonImages.filter((EachImage: any) => EachImage != img)
  }
  onVideoUpload(event: any) {
    const files = Array.from(event.target.files) as File[];

    files.forEach(file => {

      this.videos.push(file);
      this.videoNames.push(file.name);

      // 🔥 create playable preview URL
      const url = URL.createObjectURL(file);

      this.videoPreviewMap[file.name] = url;

    });
  }

  getVideoUrl(name: string): string {
    // local uploaded video
    const localVideo = this.videoPreviewMap[name];
    if (localVideo) {
      return localVideo;
    }
    // server video
    return `${this.baseUrl}/uploads/products/${name}`;
  }

  removeUploadedCommonVideo(pIndex: number, vIndex: number) {
    const name = this.previewProducts[pIndex].CommonVideos[vIndex];
    // remove preview URL from memory
    if (this.videoPreviewMap[name]) {
      URL.revokeObjectURL(this.videoPreviewMap[name]);
      delete this.videoPreviewMap[name];
    }
    this.previewProducts[pIndex].CommonVideos.splice(vIndex, 1);
  }



  removeImage(index: number) {
    this.images.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  removeVideo(index: number) {
    this.videos.splice(index, 1);
    this.videoNames.splice(index, 1);
  }

  onExtraCommonVideoUpload(event: any, pIndex: number) {
    const files = Array.from(event.target.files) as File[];

    if (!this.extraCommonVideos[pIndex]) {
      this.extraCommonVideos[pIndex] = [];
      this.extraCommonVideoNames[pIndex] = [];
    }

    files.forEach(file => {
      this.extraCommonVideos[pIndex].push(file);
      this.extraCommonVideoNames[pIndex].push(file.name);
    });
  }
  getLocalVideoUrl(file: File): string {
    return URL.createObjectURL(file);
  }


  removeExtraCommonVideo(pIndex: number, vIndex: number) {
    this.extraCommonVideos[pIndex].splice(vIndex, 1);
    this.extraCommonVideoNames[pIndex].splice(vIndex, 1);
  }



  onExtraCommonImageUpload(event: any, pIndex: number) {
    const files = Array.from(event.target.files) as File[];

    if (!this.extraCommonImages[pIndex]) {
      this.extraCommonImages[pIndex] = [];
      this.extraCommonImagePreviews[pIndex] = [];
    }

    files.forEach(file => {
      this.extraCommonImages[pIndex].push(file);

      const reader = new FileReader();
      reader.onload = () => {
        this.extraCommonImagePreviews[pIndex].push(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  onExtraVariantImageUpload(event: any, pIndex: number, vIndex: number) {
    const key = `${pIndex}_${vIndex}`;
    const files = Array.from(event.target.files) as File[];
    if (!this.extraVariantImages[key]) {
      this.extraVariantImages[key] = [];
      this.extraVariantImagePreviews[key] = [];
    }
    files.forEach(file => {
      this.extraVariantImages[key].push(file);
      const reader = new FileReader();
      reader.onload = () => {
        this.extraVariantImagePreviews[key].push(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  removeVariantCsvImage(pIndex: number, vIndex: number, imgName: string) {
    const arr = this.previewProducts[pIndex].VariantProductDatas[vIndex].VariantProductImage;
    this.previewProducts[pIndex].VariantProductDatas[vIndex].VariantProductImage =
      arr.filter((x: any) => x !== imgName);
  }

  removeExtraCommonImage(pIndex: number, imgIndex: number) {
    this.extraCommonImages[pIndex].splice(imgIndex, 1);
    this.extraCommonImagePreviews[pIndex].splice(imgIndex, 1);
  }

  removeExtraVariantImage(pIndex: number, vIndex: number, imgIndex: number) {
    const key = `${pIndex}_${vIndex}`;
    this.extraVariantImages[key].splice(imgIndex, 1);
    this.extraVariantImagePreviews[key].splice(imgIndex, 1);
  }

  createEmptyProductForm(): FormGroup {
    return this.fb.group({
      ProductName: ['', Validators.required],
      CommonDescription: this.fb.group({
        Head: [''],
        TextDescription: [''],
        Points: this.fb.array([])
      }),
      extraCards: this.fb.array([]),
      VariantProductDatas: this.fb.array([
        this.createVariantForm()
      ])
    });

  }
  addNewProduct() {
    const newForm = this.createEmptyProductForm();
    this.previewProductForms.push(newForm);
    this.previewProducts.push({
      CommonImages: [],
      CommonVideos: [],
      VariantProductDatas: []
    });
    this.rowsPerVariant.push([[]]);
  }

  removeProduct(index: number) {
    if (this.previewProductForms.length === 1) {
      this.toastr.warning("At least one product is required");
      return;
    }
    this.previewProductForms.splice(index, 1);
    this.previewProducts.splice(index, 1);
    this.toastr.info("Product removed");
  }

  rowsPerVariant: { variantId: string; value: any; ext: string; valuesList: any[]; }[][][] = [];

  addVariant(form: FormGroup) {
    const variants = form.get('VariantProductDatas') as FormArray;
    variants.push(this.createVariantForm());
  }

  removeVariant(form: FormGroup, index: number) {
    const variants = form.get('VariantProductDatas') as FormArray;
    if (!variants) return;
    if (variants.length === 1) {
      alert('At least one variant is required');
      return;
    }
    variants.removeAt(index);
  }


  createVariantForm(): FormGroup {
    const form = this.fb.group({
      varientProductName: ['', Validators.required],
      Price: ['', Validators.required],
      OfferPercentage: [0],
      BatchIds: [[]],
      inventoryBase: [true],
      stock: [0],
      AvailableStock: [0],
      descriptionHead1: [''],
      descriptionText1: [''],
      points1: this.fb.array([
        this.fb.group({ point: ['', Validators.required] })
      ]),
      specifications: this.fb.array([
        this.fb.group({
          key: ['', Validators.required],
          value: ['', Validators.required]
        })
      ]),
      variantFields: this.fb.array([]),
    });

    form.get('inventoryBase')?.valueChanges.subscribe(v =>
      this.applyInventoryLogic(form, v ?? false)
    );
    return form;
  }

  getExtraCards(form: FormGroup): FormArray {
    return form.get('extraCards') as FormArray;
  }

  AddProductService(form: FormGroup) {
    const extraCards = this.getExtraCards(form);
    if (extraCards.length > 0) {
      const lastCard = extraCards.at(extraCards.length - 1);
      if (lastCard.invalid) {
        this.toastr.warning("Please fill all fields before adding another service");
        lastCard.markAllAsTouched();
        return;
      }
    }
    extraCards.push(this.createExtraCard());
  }

  RemoveProductService(form: FormGroup, index: number) {
    this.getExtraCards(form).removeAt(index);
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

  buildVariantFromCsv(v: any): FormGroup {
    const form = this.createVariantForm();
    const csvBatchValues: string[] = (v.BatchIds || []).map((b: string) => b.trim());
    const validBatchIds = this.batchList
      .filter((b: any) =>
        csvBatchValues.some((val: string) =>
          val.toLowerCase() === b._id.toLowerCase() ||
          val === b.BatchName
        )
      )
      .map((b: any) => b._id);

    form.patchValue({
      VariantProductId: v._id,
      varientProductName: v.VariantProductName,
      Price: v.Price,
      OfferPercentage: v.OfferPercentage || 0,
      BatchIds: validBatchIds,
      inventoryBase: v.InventoryBaseStock?.InventoryBase,
      stock: v.InventoryBaseStock?.Stock ?? 0,
      AvailableStock: v.InventoryBaseStock?.AvailableStock ?? 0,
      descriptionHead1: v.AboutProduct?.Head || '',
      descriptionText1: v.AboutProduct?.TextDescription || ''
    });

    const points = form.get('points1') as FormArray;
    points.clear();
    (v.AboutProduct?.Points || []).forEach((p: string) =>
      points.push(this.fb.group({ point: [p, Validators.required] }))
    );

    const specs = form.get('specifications') as FormArray;
    specs.clear();
    (v.Specification || []).forEach((s: any) =>
      specs.push(
        this.fb.group({
          key: [s.SpecificationKey, Validators.required],
          value: [s.SpecificationValue, Validators.required]
        })
      )
    );

    const variantFields = form.get('variantFields') as FormArray;
    variantFields.clear();
    (v.VariantFields || []).forEach((vf: any) => {
      const selectedVariant = this.variants.find(v => v._id === vf.VariantId);
      const autoValue =
        selectedVariant?.VariantValues?.[0]?.Value || vf.VariantValue;
      const fg = this.createVariantField({
        variantId: vf.VariantId,
        variantValue: autoValue
      });

      if (!selectedVariant) {
        console.warn('Variant not found:', vf.VariantId);
        fg.get('variantId')?.disable();
        // fg.get('variantValue')?.disable();
      }
      variantFields.push(fg);
    });

    this.applyInventoryLogic(form,
      v.InventoryBaseStock?.InventoryBase === true);
    return form;
  }

  shouldShowVariantFields(form: FormGroup, vIndex: number): boolean {
    const arr = this.getVariantFields(form, vIndex);
    if (!arr || arr.length === 0) return false;
    return arr.controls.some(ctrl => this.isVariantRowValid(ctrl as FormGroup));
  }

  isVariantRowFilled(vf: FormGroup): boolean {
    const isNew = vf.get('isNew')?.value;
    if (isNew) return true;
    const id = vf.get('variantId')?.value;
    return this.variants.some(v => v._id === id);
  }

  private isVariantRowValid(vf: FormGroup): boolean {
    const id = vf.get('variantId')?.value;
    if (!id) return false;
    return this.variants.some(v => v._id === id);
  }

  applyInventoryLogic(form: FormGroup, inventoryBase: boolean) {
    const stock = form.get('stock');
    const available = form.get('AvailableStock');

    if (inventoryBase === false) {
      stock?.disable({ emitEvent: false });
      available?.disable({ emitEvent: false });
      form.patchValue({ stock: 0, AvailableStock: 0 }, { emitEvent: false });
    } else {
      stock?.enable({ emitEvent: false });
      available?.enable({ emitEvent: false });
    }
  }


  createVariantField(data?: any): FormGroup {
    return this.fb.group({
      variantId: [data?.variantId || ''],
      variantValue: [data?.variantValue || ''],
      isNew: [!data]

    });
  }

  addVariantField(form: FormGroup, variantIndex: number) {
    const arr = this.getVariantFields(form, variantIndex);
    arr.push(this.createVariantField());
  }

  removeVariantField(form: FormGroup, variantIndex: number, fieldIndex: number) {
    this.getVariantFields(form, variantIndex).removeAt(fieldIndex);
  }

  onVariantNameChange(form: FormGroup, vIndex: number, fieldIndex: number) {
    const fg = this.getVariantFields(form, vIndex).at(fieldIndex) as FormGroup;
    const variantId = fg.get('variantId')?.value;
    if (!variantId) {
      fg.get('variantValue')?.setValue('');
      fg.get('variantValue')?.enable();
      return;
    }
    const selectedVariant = this.variants.find(v => v._id === variantId);
    if (!selectedVariant) return;
    const valueFromApi =
      selectedVariant.VariantValues?.[0]?.Value || '';
    fg.get('variantValue')?.setValue(valueFromApi);
    fg.get('variantValue')?.enable();
  }

  getCommonPoints(form: FormGroup): FormArray {
    return form.get('CommonDescription.Points') as FormArray;
  }

  addCommonPoint(form: FormGroup) {
    const arr = this.getCommonPoints(form);
    const last = arr.at(arr.length - 1);
    if (last && last.invalid) {
      last.markAsTouched();
      this.toastr.warning('Fill previous point first');
      return;
    }
    arr.push(this.fb.control('', Validators.required));
  }

  removeCommonPoint(form: FormGroup, index: number) {
    this.getCommonPoints(form).removeAt(index);
  }

  getVariants(form: FormGroup): FormArray {
    return form.get('VariantProductDatas') as FormArray;
  }

  getVariantPoints(form: FormGroup, vIndex: number): FormArray {
    return this.getVariants(form).at(vIndex).get('points1') as FormArray;
  }

  getVariantSpecifications(form: FormGroup, vIndex: number): FormArray {
    return this.getVariants(form).at(vIndex).get('specifications') as FormArray;
  }

  getVariantFields(form: FormGroup, vIndex: number): FormArray {
    return (form.get('VariantProductDatas') as FormArray)
      .at(vIndex)
      .get('variantFields') as FormArray;
  }

  addVariantPoint(form: FormGroup, vIndex: number) {
    const arr = this.getVariantPoints(form, vIndex);
    const last = arr.at(arr.length - 1);
    if (last && last.invalid) {
      this.toastr.warning('Fill previous point first');
      return;
    }
    arr.push(this.fb.group({ point: ['', Validators.required] }));
  }

  removeVariantPoint(form: FormGroup, vIndex: number, pIndex: number) {
    this.getVariantPoints(form, vIndex).removeAt(pIndex);
  }

  addVariantSpecification(form: FormGroup, vIndex: number) {
    const arr = this.getVariantSpecifications(form, vIndex);
    const last = arr.at(arr.length - 1) as FormGroup;
    if (last && last.invalid) {
      this.toastr.warning('Fill previous specification first');
      return;
    }
    arr.push(
      this.fb.group({
        key: ['', Validators.required],
        value: ['', Validators.required]
      })
    );
  }

  removeVariantSpecification(form: FormGroup, vIndex: number, sIndex: number) {
    this.getVariantSpecifications(form, vIndex).removeAt(sIndex);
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

    // if (!this.images || this.images.length === 0) {
    //   this.toastr.warning('Please add at least one image before submit');
    //   return;
    // }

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
        if (res.success) {
          this.previewProducts = res.data;
          const csvNames = this.getCsvImageNames()
            .map(x => x.toLowerCase());

          const before = this.images.length;

          this.images = this.images.filter(file =>
            csvNames.includes(file.name.toLowerCase())
          );

          const removed = before - this.images.length;
          if (removed > 0) {
            this.toastr.info(`${removed} unmatched images removed`);
          }


          const csvVideoNames = this.getCsvVideoNames()
            .map(x => x.toLowerCase());
          const beforeVideos = this.videos.length;
          this.videos = this.videos.filter(file =>
            csvVideoNames.includes(file.name.toLowerCase())
          );
          this.videoNames = this.videos.map(v => v.name);
          const removedVideos = beforeVideos - this.videos.length;
          if (removedVideos > 0) {
            this.toastr.info(`${removedVideos} unmatched videos removed`);
          }


          this.previewProductForms = res.data.map((p: any) =>
            this.fb.group({
              ProductName: [p.ProductName, Validators.required],

              CommonDescription: this.fb.group({
                Head: [p.CommonDescription?.Head || ''],
                TextDescription: [p.CommonDescription?.TextDescription || ''],
                Points: this.fb.array(
                  (p.CommonDescription?.Points || []).map((pt: string) =>
                    this.fb.control(pt, Validators.required)
                  )
                )
              }),

              extraCards: this.fb.array(
                (p.ProductServices || []).map((s: any) =>
                  this.fb.group({
                    isPaid: [s.Paid ?? true],
                    ProductServiceId: [s.ProductServiceId || ''],
                    amount: [s.ProductServiceAmount || 0],
                    expiry: this.fb.group({
                      hour: [s.ExpiryDate?.Hour || 0],
                      minute: [s.ExpiryDate?.Minute || 0],
                      second: [s.ExpiryDate?.Second || 0],
                      day: [s.ExpiryDate?.Day || 0],
                      week: [s.ExpiryDate?.Week || 0],
                      month: [s.ExpiryDate?.Month || 0],
                      year: [s.ExpiryDate?.Year || 0]
                    })
                  })
                )
              ),

              VariantProductDatas: this.fb.array(
                (p.VariantProductDatas || []).map((v: any) =>
                  this.buildVariantFromCsv(v)
                )
              )
            })
          );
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


  getFileUrl(name: string): string {
    const localImage = this.imagePreviews.find(img => img.name === name);
    if (localImage) {
      return localImage.url;
    }
    return `${this.baseUrl}/uploads/products/${name}`;
  }


  onImageError(event: any) {
    const img = event.target;
    img.src = 'assets/images/Defult/image_not_found.png';
    img.onerror = null;
  }

  getCsvImageNames(): string[] {
    const names: string[] = [];

    (this.previewProducts || []).forEach((p: any) => {
      if (p.CommonImages) {
        if (Array.isArray(p.CommonImages)) {
          names.push(...p.CommonImages);
        } else if (typeof p.CommonImages === 'string') {
          names.push(
            ...p.CommonImages.split(',').map((x: string) => x.trim())
          );
        }
      }

      (p.VariantProductDatas || []).forEach((v: any) => {
        if (v.VariantProductImage) {
          if (Array.isArray(v.VariantProductImage)) {
            names.push(...v.VariantProductImage);
          } else if (typeof v.VariantProductImage === 'string') {
            names.push(
              ...v.VariantProductImage.split(',').map((x: string) => x.trim())
            );
          }
        }
      });

    });
    return names;
  }

  getCsvVideoNames(): string[] {
    const names: string[] = [];
    (this.previewProducts || []).forEach((p: any) => {
      if (p.CommonVideos) {
        if (Array.isArray(p.CommonVideos)) {
          names.push(...p.CommonVideos);
        } else if (typeof p.CommonVideos === 'string') {
          names.push(
            ...p.CommonVideos.split(',').map((x: string) => x.trim())
          );
        }
      }

    });
    return names;
  }

  isImageMatched(name: string): boolean {
    if (!this.images || this.images.length === 0) return false;

    return this.images.some(f => f.name === name);
  }

  isVideoMatched(name: string): boolean {
    if (!this.videos || this.videos.length === 0) return false;
    return this.videos.some(f => f.name === name);
  }

  getMatchedVariantImages(productIndex: number, variantIndex: number): string[] {
    const csvImages = this.getVariantImagesFromPreview(productIndex, variantIndex);
    if (!this.images || this.images.length === 0) return [];
    const uploadedNames = this.images.map(f => f.name.toLowerCase());
    return csvImages.filter((img: string) =>
      uploadedNames.includes(img.toLowerCase())
    );
  }


  getVariantImagesFromPreview(productIndex: number, variantIndex: number): string[] {
    const v = this.previewProducts?.[productIndex]?.VariantProductDatas?.[variantIndex];
    if (!v) return [];
    if (Array.isArray(v.VariantProductImage)) {
      return v.VariantProductImage;
    }
    if (typeof v.VariantProductImage === 'string') {
      return v.VariantProductImage.split(',').map((x: string) => x.trim());
    }
    return [];
  }

  submitFinalProducts() {
    const imageNames = this.images.map(f => f.name);
    const videoNames = this.videos.map(f => f.name);
    const ProductsData = this.previewProductForms.map((form, pIndex) => {
      const raw = form.getRawValue();
      const ProductServices = (raw.extraCards || [])
        .filter((s: any) => s.ProductServiceId)
        .map((s: any) => ({
          ProductServiceId: s.ProductServiceId,
          Paid: s.isPaid === true,
          ProductServiceAmount: Number(s.amount) || 0,
          ExpiryDate: {
            Hour: Number(s.expiry?.hour) || 0,
            Minute: Number(s.expiry?.minute) || 0,
            Second: Number(s.expiry?.second) || 0,
            Day: Number(s.expiry?.day) || 0,
            Week: Number(s.expiry?.week) || 0,
            Month: Number(s.expiry?.month) || 0,
            Year: Number(s.expiry?.year) || 0
          }
        }));


      const csvCommonImgs =
        this.previewProducts?.[pIndex]?.CommonImages || [];

      const csvCommonImgList = Array.isArray(csvCommonImgs)
        ? csvCommonImgs
        : csvCommonImgs.split(',').map((x: string) => x.trim());

      const matchedCommonImages = this.images
        .filter(f => csvCommonImgList.map((x: any) => x.toLowerCase()).includes(f.name.toLowerCase()))
        .map(f => f.name);

      const csvCommonVideos =
        this.previewProducts?.[pIndex]?.CommonVideos || [];

      const csvCommonVideoList = Array.isArray(csvCommonVideos)
        ? csvCommonVideos
        : csvCommonVideos.split(',').map((x: string) => x.trim());
      const matchedCommonVideos = this.videos
        .filter(f => csvCommonVideoList.map((x: any) => x.toLowerCase()).includes(f.name.toLowerCase()))
        .map(f => f.name);

      return {
        ProductName: raw.ProductName,
        CommonDescription: raw.CommonDescription,
        ProductServices: ProductServices,
        CommonImages: [
          ...matchedCommonImages,
          ...(this.extraCommonImages[pIndex]?.map(f => f.name) || [])
        ],
        CommonVideos: [
          ...matchedCommonVideos,
          ...(this.extraCommonVideos[pIndex]?.map(f => f.name) || [])
        ],

        VariantProductDatas: raw.VariantProductDatas.map((v: any, vIndex: number) => {
          const csvVariantImgs = this.getVariantImagesFromPreview(pIndex, vIndex);
          const extraVariantImgs =
            this.extraVariantImages[`${pIndex}_${vIndex}`]?.map(f => f.name) || [];
          let finalVariantImages = [
            ...csvVariantImgs,
            ...extraVariantImgs
          ];
          if (finalVariantImages.length === 0) {
            finalVariantImages = [
              ...imageNames,
              ...(this.extraCommonImages[pIndex]?.map(f => f.name) || [])
            ];
          }

          return {
            VariantProductId: v.VariantProductId,
            VariantProductName: v.varientProductName,
            Price: v.Price,
            OfferPercentage: v.OfferPercentage,
            BatchIds: v.BatchIds || [],
            InventoryBaseStock: {
              InventoryBase: v.inventoryBase,
              Stock: v.stock,
              AvailableStock: v.AvailableStock
            },
            AboutProduct: {
              Head: v.descriptionHead1,
              TextDescription: v.descriptionText1,
              Points: (v.points1 || []).map((p: any) => p.point)
            },
            Specification: (v.specifications || []).map((s: any) => ({
              SpecificationKey: s.key,
              SpecificationValue: s.value
            })),

            VariantFields: (v.variantFields || [])
              .filter((f: any) => f.variantId && f.variantValue)
              .map((f: any) => ({
                VariantId: f.variantId,
                VariantValue: f.variantValue
              })),
            VariantProductImage: finalVariantImages
          };

        })
      };
    });


    const payload = {
      companyId: this.companyId,
      HeadCategoryId: this.headCategoryId,
      SubCategoryId: this.subCategoryId,
      BrandId: this.brandId,
      ProductsData
    };

    const formData = new FormData();
    formData.append("companyId", this.companyId);
    formData.append("HeadCategoryId", this.headCategoryId);
    formData.append("SubCategoryId", this.subCategoryId);
    formData.append("BrandId", this.brandId);

    // send ProductsData as JSON string
    formData.append("ProductsData", JSON.stringify(ProductsData));

    this.images.forEach(file => {
      formData.append("ProductImages", file);
    });

    // extra common images
    Object.values(this.extraCommonImages).forEach(arr => {
      arr.forEach(file => formData.append("ProductImages", file));
    });

    // extra variant images
    Object.values(this.extraVariantImages).forEach(arr => {
      arr.forEach(file => formData.append("ProductImages", file));
    });

    // videos
    this.videos.forEach(file => {
      formData.append("ProductVideos", file);
    });
    Object.values(this.extraCommonVideos).forEach(arr => {
      arr.forEach(file => formData.append("ProductVideos", file));
    });
    this.isSubmittingProduct = true;

    this.CsvService.addMultipleVariantProduct(formData)
      .subscribe({
        next: (res: any) => {
          this.isSubmittingProduct = false;
          if (res.success) {
            this.toastr.success('Upload process completed');
            this.router.navigate(['ready-shop/csv-product-list'], {
              state: {
                addedProducts: res.addedProducts || [],
                failedProducts: res.failedProducts || [],
                failedVariants: res.failedVariants || []
              }
            });

            return;
          }
          this.toastr.error(res.message || 'Upload failed');

          // if (res.addedProducts?.length) {
          //   this.toastr.success(
          //     `${res.addedProducts.length} products added successfully`
          //   );
          // }


          // if (res.failedProducts?.length) {
          //   res.failedProducts.forEach((p: any) => {
          //     this.toastr.error(
          //       `${p.productName}: ${p.reason}`
          //     );
          //   });
          // }
          // if (res.failedVariants?.length) {
          //   res.failedVariants.forEach((fv: any) => {
          //     this.toastr.error(
          //       `${fv.productName} = ${fv.variant?.varientProductName}: ${fv.reason}`
          //     );
          //   });
          // }
        },
        error: err => {
          this.isSubmittingProduct = false
          this.toastr.error(
            err?.error?.message || 'Server error occurred'
          );
        }
      });
  }


}
