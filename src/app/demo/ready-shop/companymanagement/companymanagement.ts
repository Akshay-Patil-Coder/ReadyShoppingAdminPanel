import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbDropdownModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { Company } from '../../MasterCompanyServices/company';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { Globalservice } from 'src/app/core/global_service/globalservice';



@Component({
  selector: 'app-companymanagement',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './companymanagement.html',
  styleUrl: './companymanagement.scss'
})
export class Companymanagement implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  displayupadte = false;
  companyForm!: FormGroup;
  selectedFile: File | null = null;
  imageBaseUrl: any;
  domaininput = false;
  msgofnodomain = false;
  displayedCompanies: any[] = [];
  first: number = 0;
  rows: number = 10;
  isEditing = false;
  currentEditingCompanyId: any = '';
  existingLogoUrl: string | null = null;
  selectedFilePreview: string | null = null;
  functionallityDetailList: any[] = [];
  companies: any[] = [];
  locationEnabled: boolean = false;
  AllReadyHaveAccessFunctionallity: any = [];
  AllReadyFunctionallityName: any = [];
  showPassword: boolean = false;

  selectedCompany: any = null;
  displayInfo: boolean = false;

  cur: number = 0;
  stepStatus: boolean[] = [false, false, false, false];

  searchTimer: any;
  searchText: string = '';

  constructor(private fb: FormBuilder, private global: Globalservice, private toastr: ToastrService, private modalService: NgbModal, private CompanyService: Company) {
    this.imageBaseUrl = this.global.imageBaseUrl
    this.companyForm = this.fb.group({
      CompanyName: ['', Validators.required],
      CompanyLogo: [''],
      PredifinedDomain: this.fb.control(
        { value: '', disabled: true },
        [Validators.pattern('^(https?:\\/\\/)?([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,}$')]
      ),
      Street: ['', [
        Validators.required,
        Validators.pattern("^[a-zA-Z0-9 ,.'()/\\-]{3,150}$"),
      ]],
      City: ['', [
        Validators.required,
        Validators.pattern('^[A-Za-z]+(?: [A-Za-z]+)*$')
      ]],
      State: ['', [Validators.required, Validators.pattern('^[a-zA-Z ]{2,50}$')],],
      Country: ['', Validators.required],
      PostalCode: ['', [
        Validators.required,
        Validators.pattern('^[0-9]{6}$')
      ]],
      Phone: ['', [
        Validators.required,
        Validators.pattern('^[6-9][0-9]{9}$')
      ]],
      Email: ['', [Validators.required, Validators.email]],
      PanCardNo: ['', [
        Validators.required,
        Validators.pattern('^[A-Z]{5}[0-9]{4}[A-Z]{1}$')
      ]],
      GstNo: ['', [
        Validators.required,
        Validators.pattern('^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$')
      ]],
      Contact_person_name: ['', Validators.required],
      Password: ['', Validators.required],
      functionalities: this.fb.array([]),
      IFSC: ['', [
        Validators.pattern('^[A-Z]{4}0[A-Z0-9]{6}$')
      ]],
      AccountNumber: ['', [
        Validators.pattern('^[0-9]{9,18}$')
      ]],
      BankName: ['', [
        Validators.minLength(3),
        Validators.maxLength(100),
        Validators.pattern("^[a-zA-Z0-9\\s\\.\\-&']+$")
      ]],
      BranchName: ['', [
        Validators.minLength(3),
        Validators.maxLength(100),
        Validators.pattern('^[a-zA-Z0-9_\\-/ ]+$')
      ]],
      MICR: ['', [
        Validators.pattern('^[0-9]{9}$')
      ]],
      BankState: ['', [
        Validators.pattern('^[a-zA-Z ]{2,50}$')
      ]],
      Address: [''],
      ManualAddress: [''],
      Latitude: [''],
      Longitude: ['']
    });
  }

  ngOnInit(): void {
    this.loadfunctinaty();
    this.loadCompanies();
  }


  goStep(step: number) {
    if (step <= this.cur || this.stepStatus[step - 1]) {
      this.cur = step;
    }
  }

  nextStep() {
    if (!this.isCurrentStepValid()) {
      this.companyForm.markAllAsTouched();
      this.toastr.warning('Please fill required fields before proceeding');
      return;
    }

    if (this.cur < 3) {
      this.stepStatus[this.cur] = true;
      this.cur++;
    }
  }
  prevStep() {
    if (this.cur > 0) {
      this.stepStatus[this.cur] = false;
      this.cur--;
    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onPageChange(event: PaginatorState) {
    console.log("event pagination..", event)
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
    this.updateDisplayedCompanies();
  }


  closedialog = async () => {

    await this.ResetDataOnAddCompany();
    this.cur = 0;
    this.stepStatus = [false, false, false, false];
    this.displayupadte = false;
  }


  loadfunctinaty() {
    try {
      this.CompanyService.getFunctionallity().subscribe({
        next: (res: any) => {
          if (res && res.data) {
            this.functionallityDetailList = res?.data;

            const arr = this.functionallityDetailList?.map(() => this.fb.control(false));
            this.companyForm.setControl('functionalities', new FormArray(arr));
          }
        },
        error: (err: any) => {
          console.error('Failed to load functionalities', err);
        },
      });
    } catch (error: any) {
      console.error('Failed to load functionalities', error.message);

    }
  }

  onFileSelect(event: any) {
    const file = event.target.files?.[0] ?? null;

    if (this.selectedFilePreview) {
      URL.revokeObjectURL(this.selectedFilePreview);
      this.selectedFilePreview = null;
    }

    if (!file) {
      this.selectedFile = null;
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

    if (!allowedTypes.includes(file.type)) {
      this.toastr.error('Only JPG, JPEG, PNG, GIF files are allowed');

      this.selectedFile = null;
      event.target.value = '';

      return;
    }

    this.selectedFile = file;
    this.selectedFilePreview = URL.createObjectURL(file);
  }

  yesdomain() {
    this.domaininput = true;
    this.msgofnodomain = false;
    this.companyForm.get('PredifinedDomain')?.enable();
  }

  nodomain() {
    this.domaininput = false;
    this.msgofnodomain = true;
    this.companyForm.get('PredifinedDomain')?.reset();
    this.companyForm.get('PredifinedDomain')?.disable();
  }

  get functionalities(): FormArray {
    return this.companyForm.get('functionalities') as FormArray;
  }

  createDomainFromCompanyName(): string {
    const name = this.companyForm.get('CompanyName')?.value || 'yourcompany';
    const slug = name.toString().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '').substring(0, 30);
    const domain = `https://${slug}.in`;
    this.companyForm.get('PredifinedDomain')?.enable();
    this.companyForm.get('PredifinedDomain')?.setValue(domain);
    return domain;
  }




  updateDisplayedCompanies() {
    const start = this.first ?? 0;
    const end = start + (this.rows ?? 10);
    this.displayedCompanies = (this.companies || []).slice(start, end);
  }

  checkIFSC() {
    this.companyForm.patchValue({
      BankName: '',
      BranchName: '',
      MICR: '',
      BankState: '',
      Address: ''
    });
    let IFSC = this.companyForm.get('IFSC')?.value;
    try {
      this.CompanyService.getDataByIFSCCode(IFSC).subscribe({
        next: (res: any) => {
          if (res) {
            this.companyForm.patchValue({
              IFSC: res.IFSC || '',
              BankName: res.BANK || '',
              BranchName: res.BRANCH || '',
              MICR: res.MICR || '',
              BankState: res.STATE || '',
              Address: res.ADDRESS || ''
            });
          }
          else {
            return this.toastr.error('Data Not Found For Given IFSC Code')
          }
        },
        error: (error: any) => {
          return this.toastr.error(`IFSC_Code_Error:${error.error}`)
        }

      });
    } catch (error: any) {
      console.log('FetchBankDetailByIfscCodeError:', error.message)
    }
  }
  useCurrentLocation() {

    if (this.locationEnabled) {
      this.companyForm.patchValue({
        Latitude: '',
        Longitude: '',
        Street: '',
        City: '',
        State: '',
        Country: '',
        PostalCode: '',
        ManualAddress: ''
      });
      this.locationEnabled = false;
      return;
    }


    if (!navigator.geolocation) return alert('Geolocation not supported');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        console.log("Position coordinates:", pos);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        this.companyForm.patchValue({
          Latitude: lat,
          Longitude: lng
        });

        this.CompanyService.getCurrentLocation(lat, lng).subscribe((res: any) => {
          console.log("Response after getting live location", res);
          if (res?.data) {
            this.companyForm.patchValue({
              Street: res.data.Street,
              City: res.data.City,
              State: res.data.State,
              Country: res.data.Country,
              PostalCode: res.data.PostalCode,
              ManualAddress: res.data.formattedAddress
            });
          }
          this.locationEnabled = true;
        });
      },
      (err) => console.error(err)
    );
  }
  private makePasswordRequired() {
    this.companyForm.get('Password')?.setValidators([Validators.required]);
    this.companyForm.get('Password')?.updateValueAndValidity();
  }

  private removePasswordValidators() {
    this.companyForm.get('Password')?.clearValidators();
    this.companyForm.get('Password')?.updateValueAndValidity();
    // clear any leftover value when editing so it isn't accidentally sent
    this.companyForm.get('Password')?.setValue('');
  }
  showupadatemodal() {
    this.isEditing = false;
    this.currentEditingCompanyId = null;
    this.cur = 0;
    this.stepStatus = [false, false, false, false];

    this.domaininput = false;
    this.msgofnodomain = false;

    this.displayupadte = true;
    this.ResetDataOnAddCompany()
    this.companyForm.get('PredifinedDomain')?.disable();

    this.makePasswordRequired();

    if (!this.functionallityDetailList || this.functionallityDetailList.length === 0) {
      this.loadfunctinaty();
    } else {
      const arr = this.functionallityDetailList?.map(() => this.fb.control(false));
      this.companyForm.setControl('functionalities', new FormArray(arr));
    }
  }

  OnChangeFunctionallity(event: Event, id: any) {
    const input = event.target as HTMLInputElement;

    if (input.checked) {
      if (!this.AllReadyHaveAccessFunctionallity.includes(id)) {
        this.AllReadyHaveAccessFunctionallity?.push(id);
      }
    } else {
      this.AllReadyHaveAccessFunctionallity = this.AllReadyHaveAccessFunctionallity.filter((x: any) => x !== id);
    }
  }

  ResetDataOnAddCompany = async () => {
    if (this.selectedFilePreview) {
      URL.revokeObjectURL(this.selectedFilePreview);
      this.selectedFilePreview = null;
    }
    this.selectedFile = null;
    this.existingLogoUrl = null;

    this.companyForm.reset();

    setTimeout(() => {
      if (this.fileInput && this.fileInput.nativeElement) {
        this.fileInput.nativeElement.value = '';
      }
    }, 100);
    this.AllReadyHaveAccessFunctionallity = [];
    this.AllReadyFunctionallityName = [];
    this.currentEditingCompanyId = ''
    this.domaininput = false
    this.msgofnodomain = false
    this.selectedCompany = null;

    this.cur = 0;
    this.stepStatus = [false, false, false, false];
  }

  loadCompanies() {
    try {
      this.CompanyService.getCompanies().subscribe({
        next: (res: any) => {

          this.companies = res?.data || res;
          this.first = 0;
          this.updateDisplayedCompanies();
        },

      });

    } catch (error: any) {
      console.log("Failed to loadCompany ", error.message)
    }
  }

  onSubmit() {
    try {
      if (this.companyForm.invalid) {
        this.companyForm.markAllAsTouched();
        this.toastr.warning('Please fill all required fields.');
        return;
      }

      const formValue = this.companyForm.getRawValue();

      const IFSC = formValue.IFSC?.trim();
      const AccountNumber = formValue.AccountNumber?.trim();

      if (AccountNumber && !IFSC) {
        return this.toastr.error('Please provide IFSC code');
      }

      if (IFSC && !AccountNumber) {
        return this.toastr.error('Please provide Account Number');
      }

      if (IFSC && this.companyForm.get('IFSC')?.invalid) {
        return this.toastr.error('Invalid IFSC Code');
      }
      if (IFSC) {
        this.checkIFSC();
      }
      if (AccountNumber && this.companyForm.get('AccountNumber')?.invalid) {
        return this.toastr.error('Invalid Account Number');
      }

      const data = new FormData();
      data.append('CompanyName', formValue.CompanyName || '');

      if (this.domaininput && formValue.PredifinedDomain) {
        data.append('PredifinedDomain', formValue.PredifinedDomain);
      }

      data.append('Street', formValue.Street ?? '');
      data.append('City', formValue.City ?? '');
      data.append('State', formValue.State ?? '');
      data.append('Country', formValue.Country ?? '');
      data.append('PostalCode', formValue.PostalCode ?? '');
      data.append('ManualAddress', formValue.ManualAddress ?? '');
      data.append('Phone', formValue.Phone ?? '');
      data.append('Email', formValue.Email ?? '');
      data.append('PanCardNo', formValue.PanCardNo ?? '');
      data.append('GstNo', formValue.GstNo ?? '');
      data.append('Contact_person_name', formValue.Contact_person_name ?? '');
      data.append('Password', formValue.Password ?? '');

      if (this.selectedFile) {
        data.append('CompanyLogo', this.selectedFile, this.selectedFile.name);
      }

      const lat = formValue.Latitude;
      const lng = formValue.Longitude;

      if (lat && lng) {
        data.append('Latitude', String(lat));
        data.append('Longitude', String(lng));
      }

      this.CompanyService.addCompanies(data).subscribe({
        next: (result: any) => {

          if (!result) {
            return this.toastr.error('Company not added');
          }

          const companyId = result.data._id;

          if (this.AllReadyHaveAccessFunctionallity.length > 0) {
            const obj = {
              companyId: companyId,
              assignvalues: this.AllReadyHaveAccessFunctionallity
            };

            this.CompanyService.addadminusers(obj).subscribe({
              next: () => this.toastr.success('Access successfully added'),
              error: () => this.toastr.error('Access not added')
            });
          }

          if (IFSC && AccountNumber) {
            const bankObj = {
              IFSC: IFSC,
              AccountNumber: AccountNumber,
              BankName: formValue.BankName || '',
              BranchName: formValue.BranchName || '',
              MICR: formValue.MICR || '',
              BankState: formValue.BankState || '',
              Address: formValue.Address || '',
              companyId: companyId
            };

            this.CompanyService.addBankDetailOfCompany(bankObj).subscribe({
              next: () => this.toastr.success('Bank Detail Added'),
              error: () => this.toastr.error('Bank detail not added')
            });
          }

          this.closedialog();
          this.ResetDataOnAddCompany();
          this.loadfunctinaty();
          this.loadCompanies();

        },

        error: (error: any) => {
          console.error('Add company error', error?.error?.message);
          this.toastr.error(error?.error?.message || 'Something went wrong');
        }
      });

    } catch (error: any) {
      console.error('Failed to save', error?.message);
      this.toastr.error(error?.message || 'Unexpected error');
    }
  }

  onDeleteCompany(c: any) {
    try {
      Swal.fire({
        title: 'Are you sure?',
        text: `You want to delete "${c.CompanyName}"?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Delete',
        cancelButtonText: 'Cancel'
      }).then((result) => {

        if (result.isConfirmed) {

          this.CompanyService.deletecompanies(c._id).subscribe({

            next: (res: any) => {
              if (res.success) {
                Swal.fire('Deleted!', 'Company has been deleted successfully.', 'success');
                this.loadCompanies();
              } else {
                Swal.fire('Error', res.message || 'Failed to delete company', 'error');
              }
            },

            error: (err) => {
              Swal.fire('Error', 'Something went wrong while deleting the company.', 'error');
            }

          });

        }

      });

    } catch (error: any) {
      console.log("Feailed to delete ", error.error.message)
    }

  }

  onEditCompany = async (c: any) => {
    console.log("Edit clicked", c);
    this.isEditing = true;
    this.currentEditingCompanyId = c._id;
    this.domaininput = !!c.PredifinedDomain;
    this.msgofnodomain = !this.domaininput;
    if (c.CompanyLogo) {
      this.existingLogoUrl = this.imageBaseUrl + c.CompanyLogo;
      this.selectedFilePreview = null;
    }
    this.companyForm.patchValue({
      _id: c._id ?? '',
      CompanyName: c.CompanyName ?? '',
      PredifinedDomain: c.PredifinedDomain ?? '',
      Street: c.Street ?? '',
      City: c.City ?? '',
      State: c.State ?? '',
      Country: c.Country ?? '',
      PostalCode: c.PostalCode ?? '',
      ManualAddress: c.ManualAddress ?? c.formattedAddress ?? '',
      Phone: c.Phone ?? '',
      Email: c.Email ?? '',
      PanCardNo: c.PanCardNo ?? '',
      GstNo: c.GstNo ?? '',
      Contact_person_name: c.contact_person_name ?? c.Contact_person_name ?? '',
      Latitude: c.Latitude ?? '',
      Longitude: c.Longitude ?? '',
      IFSC: c.BankDetails?.IFSC || '',
      AccountNumber: c.BankDetails?.AccountNumber || '',
      BankName: c.BankDetails?.BankName || '',
      BranchName: c.BankDetails?.BranchName || '',
      MICR: c.BankDetails?.MICR || '',
      BankState: c.BankDetails?.BankState || '',
      Address: c.BankDetails?.Address || ''
    });
    this.removePasswordValidators();
    await this.getfunctionlity(c._id)


    this.displayupadte = true;

  }

  // onUpdateCompany() {
  //   try {
  //     if (this.companyForm.invalid) {
  //       this.companyForm.markAllAsTouched();
  //       this.toastr.error('Please fill all required fields.', 'Validation Error');
  //       return;
  //     }

  //     const formValue = this.companyForm.getRawValue();


  //     const IFSC = formValue.IFSC?.trim();
  //     const AccountNumber = formValue.AccountNumber?.trim();

  //      if (AccountNumber && !IFSC) {
  //       return this.toastr.error('Please provide IFSC code');
  //     }

  //      if (IFSC && !AccountNumber) {
  //       return this.toastr.error('Please provide Account Number');
  //     }

  //      if (IFSC && this.companyForm.get('IFSC')?.invalid) {
  //       return this.toastr.error('Invalid IFSC Code');
  //     }
  //     if (IFSC) {
  //       this.checkIFSC();
  //     }
  //     if (AccountNumber && this.companyForm.get('AccountNumber')?.invalid) {
  //       return this.toastr.error('Invalid Account Number');
  //     }

  //     const data = new FormData();
  //     data.append('_id', this.currentEditingCompanyId)
  //     data.append('CompanyName', formValue.CompanyName || '');
  //     if (this.domaininput && formValue.PredifinedDomain) {
  //       data.append('PredifinedDomain', formValue.PredifinedDomain);
  //     }
  //     data.append('Street', formValue.Street ?? '');
  //     data.append('City', formValue.City ?? '');
  //     data.append('State', formValue.State ?? '');
  //     data.append('Country', formValue.Country ?? '');
  //     data.append('PostalCode', formValue.PostalCode ?? '');
  //     data.append('ManualAddress', formValue.ManualAddress ?? '');
  //     data.append('Phone', formValue.Phone ?? '');
  //     data.append('Email', formValue.Email ?? '');
  //     data.append('PanCardNo', formValue.PanCardNo ?? '');
  //     data.append('GstNo', formValue.GstNo ?? '');
  //     data.append('Contact_person_name', formValue.Contact_person_name ?? '');
  //     data.append('Latitude', formValue.Latitude ?? '');
  //     data.append('Longitude', formValue.Longitude ?? '');

  //     if (this.selectedFile) {
  //       data.append('CompanyLogo', this.selectedFile, this.selectedFile.name);
  //     }

  //     data.forEach((key, value) => {
  //       console.log(key, ':', value, 'data to edit')

  //     })

  //     const companyId = this.currentEditingCompanyId;
  //     if (!companyId) {
  //       this.toastr.error('Company ID not found.', 'Update Failed');
  //       return;
  //     }

  //     // call update
  //     this.CompanyService.updateCompany(data).subscribe({
  //       next: (result: any) => {
  //         this.toastr.success('Company updated successfully!', 'Success');
  //         if (!result) {

  //         } else {
  //           if (this.AllReadyHaveAccessFunctionallity.length !== 0) {
  //             try {
  //               let obj = {
  //                 "companyId": result.data?._id,
  //                 "assignvalues": this.AllReadyHaveAccessFunctionallity
  //               }
  //               this.CompanyService.addadminusers(obj).subscribe({
  //                 next: (result: any) => {
  //                   if (!result) {
  //                     this.toastr.error('access not added contact with admin')

  //                     return;
  //                   }
  //                   this.toastr.success('access successfully added')
  //                   this.functionallityDetailList = [];
  //                 }
  //               })
  //             } catch (error: any) {
  //               console.log('CompanyAccessAddError:', error.message)
  //               this.toastr.error('Access Not Added To This Company (Internal Server Error) Contact To Admin')

  //             }
  //           }
  //           let IFSC = this.companyForm.get('IFSC')?.value
  //           let AccountNumber = this.companyForm.get('AccountNumber')?.value
  //           if (IFSC && IFSC !== '' && IFSC !== null && IFSC !== undefined) {
  //             if (!AccountNumber || AccountNumber == null || AccountNumber == undefined) {
  //               return this.toastr.error('please provide account number')
  //             }

  //             try {
  //               let obj = {
  //                 "IFSC": IFSC,
  //                 "AccountNumber": AccountNumber,
  //                 "BankName": this.companyForm.get('BankName')?.value || '',
  //                 "BranchName": this.companyForm.get('BranchName')?.value || '',
  //                 "MICR": this.companyForm.get('MICR')?.value || '',
  //                 "BankState": this.companyForm.get('BankState')?.value || '',
  //                 "Address": this.companyForm.get('Address')?.value || '',
  //                 "companyId": result.data._id
  //               }
  //               this.CompanyService.addBankDetailOfCompany(obj).subscribe({
  //                 next: (result: any) => {
  //                   if (!result) {
  //                     return this.toastr.error('Bank Detail Not Added')
  //                   }
  //                   return this.toastr.success('Bank Detail Added')
  //                 },
  //                 error: (error: any) => {
  //                   this.toastr.error('Bank detail Not Added (Internal Server Error)')
  //                 }
  //               })
  //             } catch (error: any) {
  //               this.toastr.error('Bank Details Not Added (Internal Server Error) Contact To Admin')

  //             }
  //           }
  //         }

  //         this.closedialog();
  //         this.ResetDataOnAddCompany();
  //         this.loadfunctinaty();
  //         this.loadCompanies();
  //       },
  //       error: (error: any) => {
  //         this.toastr.error('Failed to update company.', 'Error', error.error.message);
  //       }
  //     });

  //   } catch (error: any) {
  //     this.toastr.error("Feiled to Update", error.error.message)
  //   }
  // }

  onUpdateCompany() {
    try {
      if (this.companyForm.invalid) {
        this.companyForm.markAllAsTouched();
        this.toastr.warning('Please fill all required fields.');
        return;
      }

      const formValue = this.companyForm.getRawValue();

      const IFSC = formValue.IFSC?.trim();
      const AccountNumber = formValue.AccountNumber?.trim();

      // ✅ SAME VALIDATION AS SAVE
      if (AccountNumber && !IFSC) {
        return this.toastr.error('Please provide IFSC code');
      }

      if (IFSC && !AccountNumber) {
        return this.toastr.error('Please provide Account Number');
      }

      if (IFSC && this.companyForm.get('IFSC')?.invalid) {
        return this.toastr.error('Invalid IFSC Code');
      }

      if (AccountNumber && this.companyForm.get('AccountNumber')?.invalid) {
        return this.toastr.error('Invalid Account Number');
      }

      const data = new FormData();

      data.append('_id', this.currentEditingCompanyId);
      data.append('CompanyName', formValue.CompanyName || '');

      if (this.domaininput && formValue.PredifinedDomain) {
        data.append('PredifinedDomain', formValue.PredifinedDomain);
      }

      data.append('Street', formValue.Street ?? '');
      data.append('City', formValue.City ?? '');
      data.append('State', formValue.State ?? '');
      data.append('Country', formValue.Country ?? '');
      data.append('PostalCode', formValue.PostalCode ?? '');
      data.append('ManualAddress', formValue.ManualAddress ?? '');
      data.append('Phone', formValue.Phone ?? '');
      data.append('Email', formValue.Email ?? '');
      data.append('PanCardNo', formValue.PanCardNo ?? '');
      data.append('GstNo', formValue.GstNo ?? '');
      data.append('Contact_person_name', formValue.Contact_person_name ?? '');

      if (this.selectedFile) {
        data.append('CompanyLogo', this.selectedFile, this.selectedFile.name);
      }

      if (formValue.Latitude && formValue.Longitude) {
        data.append('Latitude', formValue.Latitude);
        data.append('Longitude', formValue.Longitude);
      }

      // ================= UPDATE API =================
      this.CompanyService.updateCompany(data).subscribe({
        next: (result: any) => {

          if (!result) {
            return this.toastr.error('Company not updated');
          }

          const companyId = result.data._id;

          // ✅ FUNCTIONALITY UPDATE (same as save)
          if (this.AllReadyHaveAccessFunctionallity.length > 0) {
            const obj = {
              companyId: companyId,
              assignvalues: this.AllReadyHaveAccessFunctionallity
            };

            this.CompanyService.addadminusers(obj).subscribe({
              next: () => this.toastr.success('Access successfully updated'),
              error: () => this.toastr.error('Access not updated')
            });
          }

          // ✅ BANK DETAILS UPDATE
          if (IFSC && AccountNumber) {
            const bankObj = {
              IFSC: IFSC,
              AccountNumber: AccountNumber,
              BankName: formValue.BankName || '',
              BranchName: formValue.BranchName || '',
              MICR: formValue.MICR || '',
              BankState: formValue.BankState || '',
              Address: formValue.Address || '',
              companyId: companyId
            };

            this.CompanyService.addBankDetailOfCompany(bankObj).subscribe({
              next: () => this.toastr.success('Bank Detail Updated'),
              error: () => this.toastr.error('Bank detail not updated')
            });
          }

          // ✅ SUCCESS FINAL
          this.toastr.success('Company updated successfully');

          this.closedialog();
          this.ResetDataOnAddCompany();
          this.loadfunctinaty();
          this.loadCompanies();
        },

        error: (error: any) => {
          console.error('Update error', error);
          this.toastr.error(error?.error?.message || 'Something went wrong');
        }
      });

    } catch (error: any) {
      console.error('Update failed', error);
      this.toastr.error('Unexpected error');
    }
  }

  getfunctionlity = async (_id: any) => {
    try {
      this.CompanyService.getadminusersformultiple(_id).subscribe({
        next: (res: any) => {
          this.AllReadyHaveAccessFunctionallity = res?.data[0]?.assignvalues.map((EachAccess: any) => (EachAccess?._id))
          this.AllReadyFunctionallityName = res?.data[0]?.assignvalues

        },
        error: (err: any) => {
          console.error('Failed to load functionalities', err);

        }
      });
    } catch (error: any) {
      console.error('Failed to load functionalities', error.message);

    }

  }

  viewCompany = async (company: any) => {
    this.selectedCompany = company;
    this.AllReadyFunctionallityName = [];
    this.displayInfo = true;
    await this.getfunctionlity(this.selectedCompany._id)

  }
  closeInfo = async () => {
    await this.ResetDataOnAddCompany();
    this.displayInfo = false;
    this.selectedCompany = null;
  }
  clearSelectedCompany() {
    this.selectedCompany = null;
  }


  onSearchCompany(query: string) {

    const searchText = query?.trim() || '';
    clearTimeout(this.searchTimer);

    this.searchTimer = setTimeout(() => {

      if (!searchText) {
        this.loadCompanies();
        return;
      }

      this.CompanyService.searchCompanies(searchText).subscribe({
        next: (res: any) => {

          this.companies = res?.data?.filter((c: any) =>
            c.CompanyName?.toLowerCase().includes(searchText.toLowerCase())
          ) || [];

          this.first = 0;
          this.updateDisplayedCompanies();

        },
        error: () => {
          this.companies = [];
          this.updateDisplayedCompanies();
        }
      });

    }, 200);
  }



  allowOnlyLetters(event: KeyboardEvent) {
    const key = event.key;
    const input = event.target as HTMLInputElement;

    // allow control keys
    if (
      key === 'Backspace' ||
      key === 'Tab' ||
      key === 'ArrowLeft' ||
      key === 'ArrowRight' ||
      key === 'Delete'
    ) {
      return;
    }

    if (key === ' ' && input.selectionStart === 0) {
      event.preventDefault();
      return;
    }


    const regex = /^[A-Za-z ]$/;

    if (!regex.test(key)) {
      event.preventDefault();
    }
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const key = event.key;
    const input = event.target as HTMLInputElement;


    if (
      key === 'Backspace' ||
      key === 'Tab' ||
      key === 'ArrowLeft' ||
      key === 'ArrowRight' ||
      key === 'Delete'
    ) {
      return;
    }

    if (input.value.length >= 10) {
      event.preventDefault();
      return;
    }

 
    if (!/^[0-9]$/.test(key)) {
      event.preventDefault();
    }
  }


  isCurrentStepValid() {
    if (this.cur === 0) {
      return this.companyForm.get('CompanyName')?.valid &&
        (this.selectedFilePreview || this.existingLogoUrl);
    }

    if (this.cur === 1) {
      return this.companyForm.get('Street')?.valid &&
        this.companyForm.get('City')?.valid &&
        this.companyForm.get('State')?.valid &&
        this.companyForm.get('Country')?.valid &&
        this.companyForm.get('PostalCode')?.valid &&
        this.companyForm.get('Contact_person_name')?.valid &&
        this.companyForm.get('Phone')?.valid &&
        this.companyForm.get('Email')?.valid &&
        this.companyForm.get('PanCardNo')?.valid &&
        this.companyForm.get('GstNo')?.valid &&
        this.companyForm.get('Password')?.valid;
    }

    if (this.cur === 2) {
      return this.AllReadyHaveAccessFunctionallity.length > 0;
    }


    return true;
  }

}
