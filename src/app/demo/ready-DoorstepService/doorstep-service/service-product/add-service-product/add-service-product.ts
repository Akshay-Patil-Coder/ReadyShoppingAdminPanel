import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, debounceTime, distinctUntilChanged, filter, of, switchMap } from 'rxjs';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Categoryservice } from '../../../services-doorstep/categoryservice';
import { DoorstepProductservice } from '../../../services-doorstep/doorstep-productservice';
import { DoorstepProviderservice } from '../../../services-doorstep/doorstep-providerservice';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-add-service-product',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    DialogModule,
    NgbDropdownModule,
  ],
  templateUrl: './add-service-product.html',
  styleUrl: './add-service-product.scss'
})
export class AddServiceProduct implements OnInit {

  addMasterProductForm: FormGroup;
  searchControl = new FormControl();

  showAdd = false;
  showUpdate = false;
  isLoading = false;
  routeData: any;

  MainCategories: any[] = [];
  allSubCategoryList: any[] = [];
  allBrandsListInSubCategory: any[] = [];
  SubServiceId: any;
  CategoryNameNew: any;

  productData: any;
  ServiceProductId: any;

  selectedImages: any[] = []; // existing
  selectedFilesV: File[] = []; // new files
  newImagePreviewList: string[] = []; // preview

  serviceProductImage = '';
  companyId: any;

  service_parts: any[] = [{ partName: '', partPrice: null }];
  suggestions: any[] = [];

  constructor(
    private toaster: ToastrService,
    public router: Router,
    public fb: FormBuilder,
    private global: Globalservice,
    private activatedRoute: ActivatedRoute,
    private categoryServices: Categoryservice,
    private productService: DoorstepProductservice,
    private providerService: DoorstepProviderservice
  ) {
    this.serviceProductImage = this.global.serviceProductImage;
    this.companyId = localStorage.getItem('companyId');

    this.activatedRoute.queryParams.subscribe((routeData) => {
      this.routeData = routeData;
    });

    if (this.routeData?.action === 'add') {
      this.showAdd = true;
      this.showUpdate = false;
    } else if (this.routeData?.action === 'edit') {
      this.showUpdate = true;
      this.showAdd = false;
    }


    this.addMasterProductForm = this.fb.group({
      ServiceName: ['', Validators.required],
      service_description: ['', Validators.required],
      service_base_price: [''],
      HeadServiceId: ['', Validators.required],
      SubServiceId: ['', Validators.required],
      ProviderId: ['', Validators.required],
      offerPercentage: [''],
      serviceTime: [null, Validators.required],
      googleLocation: ['', Validators.required]
    });

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(q => q && q.length > 2),
      switchMap(q => this.categoryServices.getPlaceSuggestions(q).pipe(
        catchError(() => of([]))
      ))
    ).subscribe(data => this.suggestions = data);
  }

  ngOnInit(): void {
    this.allMainCategories();
    if (this.showUpdate) this.getProductById();
  }

  selectPlace(place: any) {
    this.searchControl.setValue(place.display_name, { emitEvent: false });
    this.addMasterProductForm.patchValue({ googleLocation: place.display_name });
    this.suggestions = [];
  }

  trackByIndex(i: number) { return i; }

  allMainCategories() {
    this.categoryServices.getServiceCategoryTree().subscribe((res: any) => {
      this.MainCategories = res?.data?.[0]?.subcategories || [];
    });
  }

  SubCategoryList() {
    this.allSubCategoryList = [];
    const id = this.addMasterProductForm.get('HeadServiceId')?.value;
    if (id) this.fetchCategories(id, '', '');
  }

  fetchCategories(id: any, name: any, img: any) {
    this.categoryServices.getSubSevicesCategory(id).subscribe((res: any) => {
      if (res?.data?.length) {
        res.data.forEach((d: any) => this.fetchCategories(d._id, d.serviceCategoryName, d.serviceImage));
      } else {
        this.allSubCategoryList.push({ id, name });
      }
    });
  }

  getAllBrandsInSubcategory() {
    const raw = this.addMasterProductForm.get('SubServiceId')?.value;
    const [id, ...name] = raw.split(' ');
    this.SubServiceId = id;
    this.CategoryNameNew = name.join(' ');

    this.providerService.getServiceProviderBySubId(id).subscribe((res: any) => {
      this.allBrandsListInSubCategory = res?.data || [];
    });
  }

  addField() {
   if (this.service_parts.every(field => field.partName !== '' && field.partPrice !== null)) {
      this.service_parts.push({ partName: '', partPrice: null });
    } else {
      this.toaster.error("Please fill all previous fields.");
    }
  }

  deleteField(i: number) {
    this.service_parts.splice(i, 1);
  }

  // ✅ Upload + preview
  uploadCategoryImage(event: any) {
    const files = event.target.files;

    for (let file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (['jpg', 'jpeg', 'png'].includes(ext!)) {
        this.selectedFilesV.push(file);

        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.newImagePreviewList.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  // ✅ remove new image
  removeNewImage(i: number) {
    this.selectedFilesV.splice(i, 1);
    this.newImagePreviewList.splice(i, 1);
  }

  // ✅ existing delete (API)
  onClickDeleteVariantImage(img: any) {
    const payload = { serviceImages: img };

    this.productService.deleteServiceImage(this.ServiceProductId, payload).subscribe(() => {
      this.toaster.success('Deleted');
      this.selectedImages = this.selectedImages.filter(x => x !== img);
    });
  }

  addProduct() {
    const data = new FormData();

    Object.entries(this.addMasterProductForm.value).forEach(([k, v]: any) => {
      if (v) data.append(k, v);
    });

    data.append('companyId', this.companyId);
    data.append('service_parts', JSON.stringify(this.service_parts));

    this.selectedFilesV.forEach(f => data.append('serviceImages', f));

    this.productService.addserviceProduct(data).subscribe(() => {
      this.toaster.success('Added');
      this.router.navigateByUrl('/doorstep-service/service-product');
    });
  }

  getProductById() {
    this.productService.getserviceProductById(this.routeData.product_id).subscribe((res: any) => {
      const d = res.data[0];

       console.log('GOOGLE LOCATION =>', d.googleLocation);

      this.ServiceProductId = d._id;

      this.addMasterProductForm.patchValue({
        ServiceName: d.ServiceName,
        service_description: d.service_description,
        service_base_price: d.service_base_price,
        HeadServiceId: d.HeadServiceId,
        SubServiceId: `${d.SubServiceId}`,
        ProviderId: d.ProviderId,
        serviceTime: d.serviceTime,
        googleLocation: d.googleLocation,
        offerPercentage:d.offerPercentage || 0
      });
      
      this.searchControl.setValue(d.googleLocation);

      this.selectedImages = d.serviceImages || [];
      this.service_parts = d.service_parts || [];
    });
  }

  updateProduct() {
    const data = new FormData();

    data.append('ServiceProductId', this.ServiceProductId);

    Object.entries(this.addMasterProductForm.value).forEach(([k, v]: any) => {
      if (v) data.append(k, v);
    });

    data.append('service_parts', JSON.stringify(this.service_parts));

    this.selectedFilesV.forEach(f => data.append('serviceImages', f));

    this.productService.updateServiceProduct(data).subscribe(() => {
      this.toaster.success('Updated');
      this.router.navigateByUrl('/doorstep-service/service-product');
    });
  }
}