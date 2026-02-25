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
import { Variant } from '../../variant/variant';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-edit-product',
  imports: [CommonModule, ReactiveFormsModule, SharedModule, DialogModule, FormsModule, Variant],
  templateUrl: './edit-product.html',
  styleUrl: './edit-product.scss'
})
export class EditProduct {
  imagePreviews: string[] = [];
  selectedVideos: any[] = [];
  selectedImages: File[] = [];
  CommonImagesFiles: File[] = [];
  VariantImagesFiles: { [variantIndex: number]: File[] } = {};
  imagePreviewsCommon: string[] = [];
  CommonVideosFiles: File[] = [];
  MainCategories: any[] = [];
  subCategories: any[] = [];
  brandList: any[] = [];
  productServices: any[] = [];;
  showExtraCard = false;
  showCreateCard: boolean = false;
  variants: any[] = [];
  rows: any[] = [];
  productForm!: FormGroup;
  companyId: any
  selectedBrandId: any;
  productId: any;
  variantIds: string[] = [];
  isLoading = false;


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
    if (!headId || !subId) {
      console.warn('Skipping service load due to missing category');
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
    const headId = this.productForm.get('HeadCategoryId')?.value;
    const subId = this.productForm.get('SubCategoryId')?.value;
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

  updateCommonImages() {
    if (!this.CommonImagesFiles.length) {
      this.toastr.warning('No images selected');
      return;
    }
    const formData = new FormData();
    formData.append('ProductId', this.productId);
    formData.append('Operation', 'add');
    this.CommonImagesFiles.forEach(file => {
      formData.append('ProductImages', file);
    });

    this.addproductservice.updateCommonImages(formData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.toastr.success(res.message);
          this.CommonImagesFiles = [];
        } else {
          this.toastr.error(res.message);
        }
      },
      error: () => this.toastr.error('Image update failed')
    });
  }

  updateCommonVideos() {
    if (!this.CommonVideosFiles.length) {
      this.toastr.warning('No videos selected');
      return;
    }
    const formData = new FormData();
    formData.append('ProductId', this.productId);
    formData.append('Operation', 'add');
    this.CommonVideosFiles.forEach(file => {
      formData.append('ProductVideos', file);
    });

    this.addproductservice.updateCommonVideos(formData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.toastr.success(res.message);
          this.CommonVideosFiles = [];
        } else {
          this.toastr.error(res.message);
        }
      },
      error: () => this.toastr.error('Video update failed')
    });
  }

  deleteCommonImage(index: number) {
    const imageUrl = this.imagePreviewsCommon[index];
    const imageName = imageUrl.split('/').pop();
    const formData = new FormData();
    formData.append('ProductId', this.productId);
    formData.append('ImageName', imageName!);
    formData.append('Operation', 'delete');
    this.addproductservice.updateCommonImages(formData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.imagePreviewsCommon.splice(index, 1);
          this.toastr.success('Image deleted');
        }
      }
    });
  }

  deleteCommonVideo(index: number) {
    const videoUrl = this.selectedVideos[index].url;
    const videoName = videoUrl.split('/').pop();
    const formData = new FormData();
    formData.append('ProductId', this.productId);
    formData.append('VideoName', videoName);
    formData.append('Operation', 'delete');
    this.addproductservice.updateCommonVideos(formData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.selectedVideos.splice(index, 1);
          this.toastr.success('Video deleted');
        }
      }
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


  rowsPerVariant: Array<Array<{ variantId: string; value: any; ext: string; valuesList?: any[]; }>> = [];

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
    this.cdr.detectChanges();
  }

  createVariantForm() {
    const variantForm = this.fb.group({
      VariantProductId: [null],
      varientProductName: ['', Validators.required],
      price: ['', Validators.required],
      offerPercentage: ['', Validators.required],
      descriptionHead1: [''],
      descriptionText1: [''],
      inventoryBase: [true],
      stock: [{ value: 0, disabled: false }],
      AvailableStock: [{ value: 0, disabled: false }],
      imagePreviews: [[]],
      points1: this.fb.array([
        this.fb.group({ point: ['', Validators.required] })
      ]),
      specifications: this.fb.array([
        this.fb.group({ key: ['', Validators.required], value: ['', Validators.required] })
      ])
    });
    this.applyInventoryLogic(
      variantForm,
      variantForm.get('inventoryBase')?.value
    );
    variantForm.get('inventoryBase')?.valueChanges.subscribe(value => {
      this.applyInventoryLogic(variantForm, value);
    });
    return variantForm;
  }


  applyInventoryLogic(variantForm: FormGroup, inventoryBase: any) {
    const isInventoryBase = inventoryBase === true || inventoryBase === 'true';
    const stockCtrl = variantForm.get('stock');
    const availableCtrl = variantForm.get('AvailableStock');

    if (!isInventoryBase) {
      stockCtrl?.disable({ emitEvent: false });
      availableCtrl?.disable({ emitEvent: false });

      variantForm.patchValue(
        { stock: 0, AvailableStock: 0 },
        { emitEvent: false }
      );
    } else {
      stockCtrl?.enable({ emitEvent: false });
      availableCtrl?.enable({ emitEvent: false });
    }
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
    if (lastPoint.invalid) {
      this.toastr.warning('Please fill the previous point before adding a new one!', 'Warning');
      lastPoint.markAllAsTouched();
      return;
    }
    arr.push(this.fb.group({ point: ['', Validators.required] }));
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
    const variantGroup = this.variantss.at(index);
    if (!this.VariantImagesFiles[index]) {
      this.VariantImagesFiles[index] = [];
    }
    const previews = [...(variantGroup.value.imagePreviews || [])];
    files.forEach(file => {
      this.VariantImagesFiles[index].push(file);
      const reader = new FileReader();
      reader.onload = () => {
        previews.push(reader.result as string);
        variantGroup.patchValue({
          imagePreviews: previews
        });
      };
      reader.readAsDataURL(file);
    });
  }

  updateVariantImages(index: number, variantProductId: string) {
    const files = this.VariantImagesFiles[index];
    if (!files || files.length === 0) {
      this.toastr.warning('Please select images first');
      return;
    }
    const formData = new FormData();
    formData.append('ProductId', this.productId);
    formData.append('VariantProductId', variantProductId);
    formData.append('Operation', 'add');

    files.forEach(file => {
      formData.append('ProductImages', file);
    });
    this.addproductservice.updateCommonImages(formData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.toastr.success('Variant images updated successfully');
          this.VariantImagesFiles[index] = [];
        }
      },
      error: () => this.toastr.error('Variant image update failed')
    });
  }




  deleteVariantImage(vIndex: number, imageUrl: string, variantProductId: string) {
    const imageName = imageUrl.split('/').pop();
    if (!imageName) return;
    const formData = new FormData();
    formData.append('ProductId', this.productId);
    formData.append('VariantProductId', variantProductId);
    formData.append('Operation', 'delete');
    formData.append('ImageName', imageName);
    this.addproductservice.updateCommonImages(formData).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.variantss.at(vIndex).value.imagePreviews =
            this.variantss.at(vIndex).value.imagePreviews.filter(
              (img: string) => img !== imageUrl
            );
          this.toastr.success('Variant image deleted');
        } else {
          this.toastr.error(res.message);
        }
      },
      error: () => this.toastr.error('Delete failed')
    });
  }


  onVariantSelect(event: any, variantIndex: number, rowIndex: number) {
    const selectedVariantId = event.target.value;
    if (!selectedVariantId) return;
    const selectedVariant = this.variants.find(
      (v: any) => v._id === selectedVariantId
    );
    if (!selectedVariant) return;
    const row = this.rowsPerVariant[variantIndex][rowIndex];
    row.variantId = selectedVariant._id;
    row.ext = selectedVariant.Extension || '';
    row.valuesList = selectedVariant.VariantValues || [];
    row.value = '';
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
    // this.loadVariants();
  }

  removeRow(variantIndex: number, rowIndex: number) {
    if (!this.rowsPerVariant[variantIndex]) return;
    this.rowsPerVariant[variantIndex].splice(rowIndex, 1);
    this.toastr.info('Variant row removed');
  }


  removeVariantProduct(index: number) {
    const variantForm = this.variantss.at(index);
    const variantId = variantForm.get('VariantProductId')?.value;
    if (!variantId) {
      this.variantss.removeAt(index);
      this.rowsPerVariant.splice(index, 1);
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
    }).then((result) => {
      if (!result.isConfirmed) return;

      Swal.fire({
        title: 'Deleting...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });
      if (result.isConfirmed) {
        const payload = {
          ProductId: this.productId,
          VariantIds: [variantId],
          deleteType: 'VARIANT' as const
        };
        this.productService.deleteProductOrVariants(payload)
          .subscribe({
            next: (res) => {
              this.variantss.removeAt(index);
              this.rowsPerVariant.splice(index, 1);
              Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Variant has been removed.',
                timer: 1600,
                showConfirmButton: false
              });
            },
            error: () => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to delete variant'
              });
            }
          });

      }

    });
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
      this.productId = productId;
      this.productService.getProductsById(productId).subscribe(
        (res: any) => {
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
    if (this.selectedBrandId) {
      this.productForm.patchValue({
        BrandId: this.selectedBrandId
      });
    }
    this.onHeadCategoryChange({ target: { value: product.HeadCategoryId } });
    this.onSubCategoryChange({ target: { value: product.SubCategoryId } });
    this.loadVariants();
    this.points.clear();
    (product.CommonDescription?.Points || []).forEach((p: string) => {
      this.points.push(this.fb.group({ point: p }));
    });

    this.imagePreviewsCommon = (product.CommonImages || []).map(
      (img: string) => this.getFileUrl(img)
    );
    this.selectedVideos = (product.CommonVideos || []).map((v: string) => ({
      url: this.getFileUrl(v)
    }));

    this.extraCards.clear();
    this.loadServices();
    this.bindExtraProductServices(product.ProductServices || []);

    this.rowsPerVariant = [];
    (product.VariantProducts || []).forEach((v: any, index: number) => {
      this.variantIds[index] = v._id;
      const variantImagePreviews = (v.VariantProductImage || []).map(
        (img: string) => this.getFileUrl(img)
      );

      let specArray: FormArray;
      if (v.Specification && Array.isArray(v.Specification) && v.Specification.length > 0) {
        specArray = this.fb.array(
          v.Specification.map((s: any) =>
            this.fb.group({
              key: [s.SpecificationKey || '', Validators.required],
              value: [s.SpecificationValue || '', Validators.required]
            })
          )
        );
      } else {
        specArray = this.fb.array([
          this.fb.group({
            key: ['', Validators.required],
            value: ['', Validators.required]
          })
        ]);
      }
      this.rowsPerVariant.push([]);
      (v.VariantFields || []).forEach((vf: any) => {
        const selectedVariant = this.variants.find(
          (v: any) => v._id === vf.VariantId
        );
        this.rowsPerVariant[index].push({
          variantId: vf.VariantId,
          value: vf.VariantValue,
          ext: vf.Extension || '',
          valuesList: selectedVariant?.VariantValues || []
        });
      });

      const variantGroup = this.fb.group({
        VariantProductId: v._id,
        varientProductName: v.VariantProductName,
        price: v.Price,
        offerPercentage: v.OfferPercentage,
        descriptionHead1: v.AboutProduct?.Head || '',
        descriptionText1: v.AboutProduct?.TextDescription || '',
        inventoryBase: v.InventoryBaseStock.InventoryBase,
        stock: v.InventoryBaseStock.Stock,
        AvailableStock: v.InventoryBaseStock.AvailableStock,
        imagePreviews: [variantImagePreviews],
        points1: this.fb.array(
          (v.AboutProduct?.Points || []).map((p: string) =>
            this.fb.group({ point: p })
          )
        ),
        // specifications: this.fb.array(
        //   (v.Specification || []).map((s: any) =>
        //     this.fb.group({
        //       key: s.SpecificationKey,
        //       value: s.SpecificationValue
        //     })
        //   )
        // )
        specifications: specArray
      });
      this.applyInventoryLogic(
        variantGroup,
        v.InventoryBaseStock.InventoryBase
      );
      this.variantss.push(variantGroup);
    });
    this.cdr.detectChanges();
  }

  bindExtraProductServices(services: any[]) {
    this.extraCards.clear();
    services.forEach((s: any) => {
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
    this.cdr.detectChanges();
  }

  //edit varient only
  updateVariantProducts() {
    this.variantss.controls.forEach((vg: any, index: number) => {
      const variantRows = this.rowsPerVariant[index] || [];
      const formData = new FormData();
      formData.append('ProductId', this.productId);
      formData.append('Operation', 'add');
      if (vg.value.VariantProductId) {
        formData.append('VariantProductId', vg.value.VariantProductId);
      }
      formData.append('VariantProductName', vg.value.varientProductName);
      formData.append('Price', vg.value.price);
      formData.append('OfferPercentage', vg.value.offerPercentage);
      formData.append('InventoryBaseStock', JSON.stringify({
        InventoryBase: vg.value.inventoryBase,
        Stock: vg.value.stock,
        AvailableStock: vg.value.AvailableStock
      })
      );

      formData.append(
        'AboutProduct',
        JSON.stringify({
          Head: vg.value.descriptionHead1 || '',
          Points: (vg.value.points1 || []).map((p: any) => p.point),
          TextDescription: vg.value.descriptionText1 || ''
        })
      );

      formData.append(
        'Specification',
        JSON.stringify(
          (vg.value.specifications || []).map((s: any) => ({
            SpecificationKey: s.key,
            SpecificationValue: s.value
          }))
        )
      );
      const uniqueVariantFields = variantRows.filter(
        (v, i, arr) => i === arr.findIndex(t =>
          t.variantId === v.variantId &&
          t.value === v.value));

      formData.append(
        'VariantFields',
        JSON.stringify(
          uniqueVariantFields.map((row: any) => ({
            VariantId: row.variantId,
            VariantValue: row.value
          }))
        )
      );
      this.VariantImagesFiles[index]?.forEach(file => {
        formData.append('ProductImages', file);
      });
      this.addproductservice.updateVariantProduct(formData).subscribe({
        next: (res: any) => {
          console.log('Variant response:', res);
        },
        error: () => {
          this.toastr.error('Variant update failed');
        }
      });
    });
  }

  
  //edit all things api
  OnEditSave() {
    const fv = this.productForm.value;
    this.isLoading = true;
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

    this.addproductservice.updateProductDetail(payload).subscribe({
      next: (res: any) => {
        this.isLoading = true;
        if (res.success) {
          this.toastr.success(res.message);
          this.updateVariantProducts();
          setTimeout(() => {
            window.location.reload();
          }, 500);
        } else {
          this.toastr.error(res.message || "Product update failed");
        }
      },
      error: (err) => {
        console.error(err);
        this.toastr.error("Failed to update product details");
      }
    });
  }

}
