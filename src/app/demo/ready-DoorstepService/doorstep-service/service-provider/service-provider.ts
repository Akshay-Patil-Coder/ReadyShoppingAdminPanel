// service-provider.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { catchError, debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { DoorstepProviderservice } from '../../services-doorstep/doorstep-providerservice';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-service-provider',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './service-provider.html',
  styleUrl: './service-provider.scss'
})
export class ServiceProvider implements OnInit {

  addServiceProviderForm: FormGroup;
  imagePreviewUrl: any;
  imagePreviewUrlforupdate: any;
  imageName: any;
  file1: any;
  file2: any;
  serviceProviderImage: any;
  Operation: boolean = true;
  imageName2: any;
  FirstName: any;
  LastName: any;
  Street: any;
  City: any;
  State: any;
  Country: any;
  PostalCode: any;
  Email: any;
  Phone: any;
  PanCardNo: any;
  GstNo: any;
  updateId: any;
  suggestions: any = [];
  UpdateSuggestions: any = [];
  searchControl = new FormControl();
  UpdateSearchControl = new FormControl();
  UpdateIsLoading = false;
  isLoading = false;
  serviceForm: FormGroup;
  headServices: any[] = [];
  subServicesMap: { [key: string]: any[] } = {};
  UpdateSubServicesMap: { [key: string]: any[] } = {};
  selectedServices: { headServiceId: string, subServiceIds: string[] }[] = [];
  updateSelectedServices: { headServiceId: string, subServiceIds: string[] }[] = [];
  allSubCategoryList: { id: any, name: string, image: string }[] = [];
  UpdateAllSubCategoryList: { id: any, name: string, image: string }[] = [];
  HeadId: any;
  UpdateHeadId: any;
  serviceProviderList: any;
  updateGoogleLocation: any;
  HeadServiceIds: any = [];
  SubServicesIds: any = [];
  searchHeadId: any;
  searchSubId: any;
  allsubNewServices: any = [];

  // Modal visibility
  showAddModal: boolean = false;
  showEditModal: boolean = false;


  subServiceLoading: boolean = false;
  updateSubServiceLoading: boolean = false;





  addLoading: boolean = false;
  updateLoading: boolean = false;



  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private global: Globalservice,
    private providerService: DoorstepProviderservice,
    private categoryService: Categoryservice
  ) {
    this.serviceProviderImage = this.global.serviceProviderImage;

    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter(query => query && query.length > 2),
        switchMap((query) => {
          this.isLoading = true;
          return this.categoryService.getPlaceSuggestions(query).pipe(
            catchError((error) => {
              console.error('API Error:', error);
              this.suggestions = [];
              return of([]);
            })
          );
        })
      )
      .subscribe((data) => {
        this.suggestions = data;
        this.isLoading = false;
      });

    this.UpdateSearchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter(query => query && query.length > 2),
        switchMap((query) => {
          this.UpdateIsLoading = true;
          return this.categoryService.getPlaceSuggestions(query).pipe(
            catchError((error) => {
              console.error('API Error:', error);
              this.UpdateSuggestions = [];
              return of([]);
            })
          );
        })
      )
      .subscribe((data) => {
        this.UpdateSuggestions = data;
        this.UpdateIsLoading = false;
      });

    this.addServiceProviderForm = this.fb.group({
      FirstName: ['', [Validators.required]],
      LastName: ['', [Validators.required]],
      Street: ['', [Validators.required]],
      City: ['', [Validators.required]],
      State: ['', [Validators.required]],
      Country: ['', [Validators.required]],
      PostalCode: ['', [Validators.required]],
      Email: ['', [Validators.required]],
      Phone: ['', [Validators.required]],
      PanCardNo: ['', [Validators.required]],
      GstNo: ['', [Validators.required]],
      googleLocation: ['', [Validators.required]],
      Password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.serviceForm = this.fb.group({
      selectedHeadServices: [[]]
    });
  }

  ngOnInit(): void {
    this.loadHeadServices();
    this.allserviceProvider();
  }

  // Modal Controls
  openAddModal() {
    this.showAddModal = true;
    this.resetAddForm();
    setTimeout(() => {
      this.loadHeadServices();
    }, 100);
  }

  closeAddModal() {
    this.showAddModal = false;
    this.resetAddForm();
  }

  openEditModal(provider: any) {
    this.showEditModal = true;
    this.UpdateCompany(provider);
  }

  closeEditModal() {
    this.showEditModal = false;
    this.resetValues();
  }

  resetAddForm() {
    this.addServiceProviderForm.reset();
    this.file1 = null;
    this.selectedServices = [];
    this.imageName = null;
    this.imagePreviewUrl = null;
    this.subServicesMap = {};
    this.searchControl.setValue('', { emitEvent: false });
    this.allSubCategoryList = [];
  }

  async autoSelectHeadServices() {
    if (!this.HeadServiceIds?.length || !this.headServices?.length) return;
    for (const head of this.headServices) {
      if (this.HeadServiceIds.includes(head._id)) {
        await this.onselectHead(
          head._id,
          head.serviceCategoryName,
          head.serviceImage,
          { target: { checked: true } } as unknown as Event
        );
      }
    }
    await this.autoSelectSubServices();
  }

  async autoSelectSubServices() {
    try {
      if (this.SubServicesIds?.length && this.headServices?.length) {
        for (const head of this.headServices) {
          if (this.UpdateSubServicesMap[head._id]) {
            for (const sub of this.UpdateSubServicesMap[head._id]) {
              if (this.SubServicesIds.includes(sub.id)) {
                await this.onselectSub(head._id, sub.id, { target: { checked: true } } as unknown as Event);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Error in autoSelectSubServices:", error);
    }
  }

  SubCategoryList() {
    this.allsubNewServices = [];
    try {
      this.serviceProviderList = [];
      this.providerService.getServiceProviderByHeadId(this.searchHeadId).subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('service provider not found');
          this.serviceProviderList = result.data;
        },
        error: () => this.toaster.error('service provider not found')
      });
    } catch (error: any) {
      console.log(error.message);
    }
    this.newsubserviceList(this.searchHeadId, '');
  }

  async newsubserviceList(_id: any, categoryName: any) {
    try {
      const result: any = await this.categoryService.getSubSevicesCategory(_id).toPromise();
      if (result.data && result.data.length > 0) {
        for (const data of result.data) {
          await this.newsubserviceList(data._id, data.serviceCategoryName);
        }
      } else {
        if (!this.allsubNewServices.some((cat: any) => cat.id === _id)) {
          this.allsubNewServices.push({ id: _id, name: categoryName });
        }
      }
    } catch (error) {
      console.error('Error in newsubserviceList:', error);
    }
  }

  getAllUsers() {
    try {
      this.serviceProviderList = [];
      this.providerService.getServiceProviderBySubId(this.searchSubId).subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('service provider not found');
          this.serviceProviderList = result.data;
        },
        error: () => this.toaster.error('service provider not found')
      });
    } catch (error: any) {
      console.log(error.message);
    }
  }

  resetFilter() {
    this.allsubNewServices = [];
    this.searchHeadId = null;
    this.searchSubId = null;
    this.allserviceProvider();
  }

  allserviceProvider() {
    try {
      this.serviceProviderList = [];
      this.providerService.getServiceProvider().subscribe({
        next: (result: any) => {
          if (!result) return this.toaster.error('service provider not found');
          this.serviceProviderList = result.data;
        },
        error: () => this.toaster.error('service provider not found')
      });
    } catch (error: any) {
      console.log(error.message);
    }
  }

  loadHeadServices() {
    try {
      this.categoryService.getServiceCategoryTree().subscribe({
        next: (result: any) => {
          if (result) {
            this.headServices = result.data[0].subcategories;
          }
        },
        error: () => this.toaster.error('data not found')
      });
    } catch (error) {
      console.log(error);
    }
  }

  // async onselectHead(_id: any, categoryName: any, imageName: any, event: Event) {
  //   try {
  //     const isChecked = (event.target as HTMLInputElement).checked;

  //     if (!this.showEditModal) {
  //       this.allSubCategoryList = [];
  //       this.HeadId = _id;
  //     } else {
  //       this.UpdateAllSubCategoryList = [];
  //       this.UpdateHeadId = _id;
  //     }

  //     if (isChecked) {
  //       await this.onHeadServiceChange(_id, categoryName, imageName);
  //       if (!this.showEditModal) {
  //         this.subServicesMap[this.HeadId] = [...this.allSubCategoryList];
  //       } else {
  //         this.UpdateSubServicesMap[this.UpdateHeadId] = [...this.UpdateAllSubCategoryList];
  //       }
  //     } else {
  //       if (!this.showEditModal) {
  //         delete this.subServicesMap[_id];
  //         this.selectedServices = this.selectedServices.filter(service => service.headServiceId !== _id);
  //       } else {
  //         delete this.UpdateSubServicesMap[_id];
  //         this.updateSelectedServices = this.updateSelectedServices.filter(service => service.headServiceId !== _id);
  //       }
  //     }
  //   } catch (error) {
  //     console.error('Error in onselectHead:', error);
  //   }
  // }


  async onselectHead(_id: any, categoryName: any, imageName: any, event: Event) {
    try {
      const isChecked = (event.target as HTMLInputElement).checked;

      if (!this.showEditModal) {
        this.allSubCategoryList = [];
        this.HeadId = _id;
      } else {
        this.UpdateAllSubCategoryList = [];
        this.UpdateHeadId = _id;
      }

      if (isChecked) {
        // Set loading true
        if (!this.showEditModal) {
          this.subServiceLoading = true;
        } else {
          this.updateSubServiceLoading = true;
        }

        await this.onHeadServiceChange(_id, categoryName, imageName);

        if (!this.showEditModal) {
          this.subServicesMap[this.HeadId] = [...this.allSubCategoryList];
          this.subServiceLoading = false;
        } else {
          this.UpdateSubServicesMap[this.UpdateHeadId] = [...this.UpdateAllSubCategoryList];
          this.updateSubServiceLoading = false;
        }
      } else {
        if (!this.showEditModal) {
          delete this.subServicesMap[_id];
          this.selectedServices = this.selectedServices.filter(service => service.headServiceId !== _id);
        } else {
          delete this.UpdateSubServicesMap[_id];
          this.updateSelectedServices = this.updateSelectedServices.filter(service => service.headServiceId !== _id);
        }
      }
    } catch (error) {
      console.error('Error in onselectHead:', error);
      this.subServiceLoading = false;
      this.updateSubServiceLoading = false;
    }
  }

  async onHeadServiceChange(_id: any, categoryName: any, imageName: any) {
    try {
      if (!this.showEditModal) {
        if (this.subServicesMap[_id]) return;
      } else {
        if (this.UpdateSubServicesMap[_id]) return;
      }

      const result: any = await this.categoryService.getSubSevicesCategory(_id).toPromise();

      if (result.data && result.data.length > 0) {
        for (const data of result.data) {
          await this.onHeadServiceChange(data._id, data.serviceCategoryName, data.serviceImage);
        }
      } else {
        if (!this.showEditModal) {
          if (!this.allSubCategoryList.some(cat => cat.id === _id)) {
            this.allSubCategoryList.push({ id: _id, name: categoryName, image: imageName });
          }
        } else {
          if (!this.UpdateAllSubCategoryList.some(cat => cat.id === _id)) {
            this.UpdateAllSubCategoryList.push({ id: _id, name: categoryName, image: imageName });
          }
        }
      }
    } catch (error) {
      console.error('Error in onHeadServiceChange:', error);
    }
  }

  async onselectSub(headServiceId: any, subServiceId: any, event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;

    let headService = this.selectedServices.find(service => service.headServiceId === headServiceId);
    let updateHeadService = this.updateSelectedServices.find(service => service.headServiceId === headServiceId);

    if (isChecked) {
      await this.onSubServiceSelect(headServiceId, subServiceId);
    } else {
      if (!this.showEditModal && headService) {
        headService.subServiceIds = headService.subServiceIds.filter(id => id !== subServiceId);
      }
      if (this.showEditModal && updateHeadService) {
        updateHeadService.subServiceIds = updateHeadService.subServiceIds.filter(id => id !== subServiceId);
      }
    }
  }

  async onSubServiceSelect(headServiceId: string, subServiceId: string) {
    if (!this.showEditModal) {
      const existingService = this.selectedServices.find(data => data.headServiceId === headServiceId);
      if (existingService) {
        if (!existingService.subServiceIds.includes(subServiceId)) {
          existingService.subServiceIds.push(subServiceId);
        }
      } else {
        this.selectedServices.push({ headServiceId, subServiceIds: [subServiceId] });
      }
    } else {
      const existingService = this.updateSelectedServices.find(data => data.headServiceId === headServiceId);
      if (existingService) {
        if (!existingService.subServiceIds.includes(subServiceId)) {
          existingService.subServiceIds.push(subServiceId);
        }
      } else {
        this.updateSelectedServices.push({ headServiceId, subServiceIds: [subServiceId] });
      }
    }
  }
  locationData: any;
  selectPlace(place: any) {
    if (!this.showEditModal) {
      this.searchControl.setValue(place.display_name, { emitEvent: false });
      this.locationData = place;
      this.suggestions = [];
      this.addServiceProviderForm.get('googleLocation')?.patchValue(place.display_name);
    } else {
      this.UpdateSearchControl.setValue(place.display_name, { emitEvent: false });
      this.UpdateSuggestions = [];
      this.locationData = place;
      this.updateGoogleLocation = place.display_name;
    }
  }

  trackByFn(index: number, item: any) {
    return item.display_name;
  }

  uploadServiceProviderImage(event: any) {
    const file = <File>event.target.files[0];
    if (file) {
      const fileName = file.name;
      const fileNameParts = fileName.split('.');
      const extension = fileNameParts.length > 1 ? fileNameParts[fileNameParts.length - 1].toLowerCase() : '';

      if (['jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'].includes(extension)) {
        this.imageName = file.name;
        const reader = new FileReader();
        reader.onload = () => {
          this.imagePreviewUrl = reader.result as string;
        };
        reader.readAsDataURL(file);
        this.file1 = file;
      } else {
        this.toaster.error('Please add file extension with jpg, jpeg, or png.');
      }
    }
  }

  // addServiceProvider() {
  //   try {
  //     let HeadServiceId: any = [];
  //     let SubServiceId: any = [];

  //     if (this.addServiceProviderForm.invalid || !this.file1) {
  //       this.toaster.error('Please fill all required fields and upload an image.');
  //       return;
  //     }

  //     if (!this.selectedServices || this.selectedServices.length == 0) {
  //       return this.toaster.error('please provide service category ids');
  //     } else {
  //       this.selectedServices.forEach((data) => {
  //         HeadServiceId.push(data.headServiceId);
  //         if (data.subServiceIds) {
  //           data.subServiceIds.forEach((result) => {
  //             SubServiceId.push(result);
  //           });
  //         }
  //       });
  //     }

  //     let data = new FormData();
  //     data.append('FirstName', this.addServiceProviderForm.get('FirstName')?.value);
  //     data.append('LastName', this.addServiceProviderForm.get('LastName')?.value);
  //     data.append('Street', this.addServiceProviderForm.get('Street')?.value);
  //     data.append('City', this.addServiceProviderForm.get('City')?.value);
  //     data.append('State', this.addServiceProviderForm.get('State')?.value);
  //     data.append('Country', this.addServiceProviderForm.get('Country')?.value);
  //     data.append('PostalCode', this.addServiceProviderForm.get('PostalCode')?.value);
  //     data.append('Email', this.addServiceProviderForm.get('Email')?.value);
  //     data.append('Phone', this.addServiceProviderForm.get('Phone')?.value);
  //     data.append('PanCardNo', this.addServiceProviderForm.get('PanCardNo')?.value);
  //     data.append('GstNo', this.addServiceProviderForm.get('GstNo')?.value);
  //     let obj = {
  //       LocationName: this.locationData.display_name,
  //       Lattitude: this.locationData.lat,
  //       Longitude: this.locationData.lon
  //     }
  //     if (!obj.Lattitude && obj.Longitude && obj.LocationName) {
  //       return this.toaster.error('location not found properly')
  //     }
  //     data.append('googleLocation', JSON.stringify(obj));
  //     data.append('ProviderImage', this.file1);
  //     data.append('companyId', this.global.companyId);
  //     data.append('Password', this.addServiceProviderForm.get('Password')?.value);
  //     data.append('HeadServiceId', JSON.stringify(HeadServiceId));
  //     data.append('SubServiceId', JSON.stringify(SubServiceId));

  //     this.providerService.addServiceProvider(data).subscribe({
  //       next: (result: any) => {
  //         if (!result) return this.toaster.error('service provider not added');
  //         this.toaster.success('service provider added successfully');
  //         this.closeAddModal();
  //         this.allserviceProvider();
  //       },
  //       error: () => this.toaster.error('service provider not added')
  //     });
  //   } catch (error: any) {
  //     console.log(error.message);
  //   }
  // }


  addServiceProvider() {
    try {
      if (this.addLoading) return;

      let HeadServiceId: any = [];
      let SubServiceId: any = [];

      if (this.addServiceProviderForm.invalid || !this.file1) {
        this.toaster.error('Please fill all required fields and upload an image.');
        return;
      }

      this.addLoading = true;

      if (!this.selectedServices || this.selectedServices.length == 0) {
        this.addLoading = false;
        return this.toaster.error('please provide service category ids');
      } else {
        this.selectedServices.forEach((data) => {
          HeadServiceId.push(data.headServiceId);
          if (data.subServiceIds) {
            data.subServiceIds.forEach((result) => {
              SubServiceId.push(result);
            });
          }
        });
      }

      let data = new FormData();
      data.append('FirstName', this.addServiceProviderForm.get('FirstName')?.value);
      data.append('LastName', this.addServiceProviderForm.get('LastName')?.value);
      data.append('Street', this.addServiceProviderForm.get('Street')?.value);
      data.append('City', this.addServiceProviderForm.get('City')?.value);
      data.append('State', this.addServiceProviderForm.get('State')?.value);
      data.append('Country', this.addServiceProviderForm.get('Country')?.value);
      data.append('PostalCode', this.addServiceProviderForm.get('PostalCode')?.value);
      data.append('Email', this.addServiceProviderForm.get('Email')?.value);
      data.append('Phone', this.addServiceProviderForm.get('Phone')?.value);
      data.append('PanCardNo', this.addServiceProviderForm.get('PanCardNo')?.value);
      data.append('GstNo', this.addServiceProviderForm.get('GstNo')?.value);

      let obj = {
        LocationName: this.locationData.display_name,
        Lattitude: this.locationData.lat,
        Longitude: this.locationData.lon
      }

      if (!obj.Lattitude && obj.Longitude && obj.LocationName) {
        this.addLoading = false;
        return this.toaster.error('location not found properly');
      }

      data.append('googleLocation', JSON.stringify(obj));
      data.append('ProviderImage', this.file1);
      data.append('companyId', this.global.companyId);
      data.append('Password', this.addServiceProviderForm.get('Password')?.value);
      data.append('HeadServiceId', JSON.stringify(HeadServiceId));
      data.append('SubServiceId', JSON.stringify(SubServiceId));

      this.providerService.addServiceProvider(data).subscribe({
        next: (result: any) => {
          this.addLoading = false;
          if (!result) {
            this.toaster.error('service provider not added');
            return;
          }
          this.toaster.success('service provider added successfully');
          this.closeAddModal();
          this.allserviceProvider();
        },
        error: (error: any) => {
          this.addLoading = false;
          this.toaster.error(error.error?.message || 'service provider not added');
        }
      });
    } catch (error: any) {
      this.addLoading = false;
      console.log(error.message);
      this.toaster.error('Something went wrong');
    }
  }


  reset() {
    this.resetAddForm();
    this.loadHeadServices();
    this.allserviceProvider();
  }

  resetValues() {
    this.FirstName = null;
    this.LastName = null;
    this.Street = null;
    this.City = null;
    this.Country = null;
    this.State = null;
    this.GstNo = null;
    this.PanCardNo = null;
    this.Phone = null;
    this.PostalCode = null;
    this.Email = null;
    this.updateGoogleLocation = null;
    this.Operation = true;
    this.imagePreviewUrlforupdate = null;
    this.updateId = null;
    this.UpdateSubServicesMap = {};
    this.updateSelectedServices = [];
    this.HeadServiceIds = [];
    this.SubServicesIds = [];
    this.UpdateSearchControl.setValue('', { emitEvent: false });
    this.file2 = null;
    this.headServices = [];
    this.loadHeadServices();
    this.allserviceProvider();
  }

  updateServiceProviderImage(event: any) {
    const file = <File>event.target.files[0];
    if (file) {
      const fileName = file.name;
      const fileNameParts = fileName.split('.');
      const extension = fileNameParts.length > 1 ? fileNameParts[fileNameParts.length - 1].toLowerCase() : '';

      if (['jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'].includes(extension)) {
        this.imageName2 = file.name;
        const reader = new FileReader();
        reader.onload = () => {
          this.imagePreviewUrlforupdate = reader.result as string;
        };
        reader.readAsDataURL(file);
        this.file2 = file;
      } else {
        this.toaster.error('Please add file extension with jpg, jpeg, or png.');
      }
    }
  }

  // UpdateServiceProviderLast() {
  //   let HeadServiceId: any = [];
  //   let SubServiceId: any = [];

  //   if (!this.updateId || !this.FirstName || !this.LastName || !this.Street || !this.City || !this.Country || !this.State || !this.GstNo || !this.PanCardNo || !this.Phone || !this.PostalCode || !this.Email) {
  //     this.toaster.error('please provide all information');
  //     return;
  //   }

  //   try {
  //     if (!this.updateSelectedServices || this.updateSelectedServices.length == 0) {
  //       return this.toaster.error('please provide service category ids');
  //     } else {
  //       this.updateSelectedServices.forEach((data) => {
  //         HeadServiceId.push(data.headServiceId);
  //         if (data.subServiceIds) {
  //           data.subServiceIds.forEach((result) => {
  //             SubServiceId.push(result);
  //           });
  //         }
  //       });
  //     }

  //     const data = new FormData();
  //     data.append('FirstName', this.FirstName);
  //     data.append('LastName', this.LastName);
  //     data.append('Street', this.Street);
  //     data.append('City', this.City);
  //     data.append('State', this.State);
  //     data.append('Country', this.Country);
  //     data.append('PostalCode', this.PostalCode);
  //     data.append('Email', this.Email);
  //     data.append('Phone', this.Phone);
  //     data.append('PanCardNo', this.PanCardNo);
  //     data.append('GstNo', this.GstNo);
  //     let obj = {
  //       LocationName:
  //         this.locationData?.display_name ||
  //         this.locationData?.LocationName,

  //       Lattitude:
  //         this.locationData?.lat ||
  //         this.locationData?.Lattitude,

  //       Longitude:
  //         this.locationData?.lon ||
  //         this.locationData?.Longitude
  //     };

  //     if (!obj.LocationName || !obj.Lattitude || !obj.Longitude) {
  //       return this.toaster.error('location not found properly');
  //     }

  //     data.append('googleLocation', JSON.stringify(obj));
  //     data.append('ServiceProviderId', this.updateId);
  //     data.append('HeadServiceId', JSON.stringify(HeadServiceId));
  //     data.append('SubServiceId', JSON.stringify(SubServiceId));
  //     if (this.file2) {
  //       data.append('ProviderImage', this.file2);
  //     }

  //     this.providerService.updateServiceProviderDetail(data).subscribe({
  //       next: (result: any) => {
  //         if (!result) {
  //           this.toaster.error('not updated');
  //         } else {
  //           this.toaster.success('updated successfully');
  //           this.closeEditModal();
  //           this.allserviceProvider();
  //         }
  //       },
  //       error: () => this.toaster.error('not updated')
  //     });
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }


  UpdateServiceProviderLast() {
    let HeadServiceId: any = [];
    let SubServiceId: any = [];

    if (this.updateLoading) return;

    if (!this.updateId || !this.FirstName || !this.LastName || !this.Street || !this.City || !this.Country || !this.State || !this.GstNo || !this.PanCardNo || !this.Phone || !this.PostalCode || !this.Email) {
      this.toaster.error('please provide all information');
      return;
    }

    try {
      if (!this.updateSelectedServices || this.updateSelectedServices.length == 0) {
        return this.toaster.error('please provide service category ids');
      } else {
        this.updateSelectedServices.forEach((data) => {
          HeadServiceId.push(data.headServiceId);
          if (data.subServiceIds) {
            data.subServiceIds.forEach((result) => {
              SubServiceId.push(result);
            });
          }
        });
      }

      this.updateLoading = true;

      const data = new FormData();
      data.append('FirstName', this.FirstName);
      data.append('LastName', this.LastName);
      data.append('Street', this.Street);
      data.append('City', this.City);
      data.append('State', this.State);
      data.append('Country', this.Country);
      data.append('PostalCode', this.PostalCode);
      data.append('Email', this.Email);
      data.append('Phone', this.Phone);
      data.append('PanCardNo', this.PanCardNo);
      data.append('GstNo', this.GstNo);

      let obj = {
        LocationName: this.locationData?.display_name || this.locationData?.LocationName,
        Lattitude: this.locationData?.lat || this.locationData?.Lattitude,
        Longitude: this.locationData?.lon || this.locationData?.Longitude
      };

      if (!obj.LocationName || !obj.Lattitude || !obj.Longitude) {
        this.updateLoading = false;
        return this.toaster.error('location not found properly');
      }

      data.append('googleLocation', JSON.stringify(obj));
      data.append('ServiceProviderId', this.updateId);
      data.append('HeadServiceId', JSON.stringify(HeadServiceId));
      data.append('SubServiceId', JSON.stringify(SubServiceId));

      if (this.file2) {
        data.append('ProviderImage', this.file2);
      }

      this.providerService.updateServiceProviderDetail(data).subscribe({
        next: (result: any) => {
          this.updateLoading = false;
          if (!result) {
            this.toaster.error('not updated');
          } else {
            this.toaster.success('updated successfully');
            this.closeEditModal();
            this.allserviceProvider();
          }
        },
        error: (error: any) => {
          this.updateLoading = false;
          this.toaster.error(error.error?.message || 'not updated');
        }
      });
    } catch (error) {
      this.updateLoading = false;
      console.log(error);
      this.toaster.error('Something went wrong');
    }
  }


  async UpdateCompany(data: any) {
    this.Operation = true;
    this.UpdateSubServicesMap = {};
    this.updateSelectedServices = [];
    this.HeadServiceIds = [];
    this.SubServicesIds = [];
    this.FirstName = data.FirstName;
    this.LastName = data.LastName;
    this.Street = data.Street;
    this.City = data.City;
    this.Country = data.Country;
    this.State = data.State;
    this.GstNo = data.GstNo;
    this.PanCardNo = data.PanCardNo;
    this.Phone = data.Phone;
    this.PostalCode = data.PostalCode;
    this.Email = data.Email;
    this.updateId = data._id;
    this.updateGoogleLocation = data.googleLocation.LocationName;
    this.locationData = data.googleLocation
    this.UpdateSearchControl.setValue(
      data.googleLocation.LocationName,
      { emitEvent: false }
    );
    this.imagePreviewUrlforupdate = this.serviceProviderImage + data.ProviderImage;
    this.HeadServiceIds = data.HeadServiceId;
    this.SubServicesIds = data.SubServiceId;
    await this.autoSelectHeadServices();
    this.Operation = false;
  }

  // DeleteServiceProvider(_id: any) {
  //   try {
  //     if (!_id) {
  //       this.toaster.error('id not got');
  //       return;
  //     }

  //     this.providerService.deleteServiceProvider(_id).subscribe({
  //       next: (result: any) => {
  //         if (!result) {
  //           this.toaster.error('not deleted');
  //         } else {
  //           this.toaster.success('deleted successfully');
  //           this.allserviceProvider();
  //         }
  //       },
  //       error: () => this.toaster.error('not deleted')
  //     });
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }


  DeleteServiceProvider(_id: any) {
    try {
      if (!_id) {
        this.toaster.error('ID not found');
        return;
      }

      // SweetAlert confirmation popup
      Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
        reverseButtons: true
      }).then((result) => {
        if (result.isConfirmed) {
          // Show loading state
          Swal.fire({
            title: 'Deleting...',
            text: 'Please wait',
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            }
          });

          this.providerService.deleteServiceProvider(_id).subscribe({
            next: (result: any) => {
              Swal.close();
              if (!result) {
                Swal.fire({
                  title: 'Error!',
                  text: 'Service provider not deleted',
                  icon: 'error',
                  confirmButtonColor: '#3085d6'
                });
              } else {
                Swal.fire({
                  title: 'Deleted!',
                  text: 'Service provider deleted successfully',
                  icon: 'success',
                  confirmButtonColor: '#3085d6',
                  timer: 2000,
                  showConfirmButton: false
                });
                this.allserviceProvider();
              }
            },
            error: (error: any) => {
              Swal.close();
              Swal.fire({
                title: 'Error!',
                text: error.error?.message || 'Failed to delete service provider',
                icon: 'error',
                confirmButtonColor: '#3085d6'
              });
            }
          });
        }
      });
    } catch (error) {
      console.log(error);
      Swal.fire({
        title: 'Error!',
        text: 'Something went wrong',
        icon: 'error',
        confirmButtonColor: '#3085d6'
      });
    }
  }





  // Add these properties to your ServiceProvider class
  openDropdowns: { [key: string]: boolean } = {};
  updateOpenDropdowns: { [key: string]: boolean } = {};

  // Add these methods
  toggleDropdown(headId: string) {
    this.openDropdowns[headId] = !this.openDropdowns[headId];
  }

  toggleUpdateDropdown(headId: string) {
    this.updateOpenDropdowns[headId] = !this.updateOpenDropdowns[headId];
  }


  isHeadSelected(headId: string): boolean {
    return this.selectedServices.some(s => s.headServiceId === headId);
  }

  isSubSelected(headId: string, subId: string): boolean {
    const head = this.selectedServices.find(s => s.headServiceId === headId);
    return head ? head.subServiceIds.includes(subId) : false;
  }
}