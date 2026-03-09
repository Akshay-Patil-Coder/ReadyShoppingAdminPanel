import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { Companyprofileservice } from './companyprofileservice';
import { Company } from 'src/app/demo/MasterCompanyServices/company';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { NavigationService } from 'src/app/theme/layout/admin-layout/navigation/navigation-service';
import { Subscription } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-companyprofile',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    FormsModule
  ],
  templateUrl: './companyprofile.html',
  styleUrl: './companyprofile.scss'
})
export class Companyprofile implements OnInit, OnDestroy {
  companyForm: FormGroup;
  companyData: any;
  assignedAccess: any;
  selectedFilePreview: string | null = null;
  selectedFile: File | null = null;
  domaininput = false;
  msgofnodomain = false;
  locationEnabled: boolean = false;
  functionallityDetailList: any[] = [];
  AllReadyHaveAccessFunctionallity: any = [];
  displayupadte: boolean = false;
  currentEditingCompanyId: any = '';
  AllReadyFunctionallityName: any = [];
  imageVersion: number = Date.now();
  stepStatus: boolean[] = [false, false, false, false];

  private sub!: Subscription;

  constructor(private cdr: ChangeDetectorRef, private el: ElementRef, private renderer: Renderer2, private companyprofileservice: Companyprofileservice, private fb: FormBuilder, private CompanyService: Company, private toastr: ToastrService, private globalservice: Globalservice, private navigationService: NavigationService,) {
    this.companyForm = this.fb.group({
      CompanyName: ['', Validators.required],
      CompanyLogo: [''],
      PredifinedDomain: [{ value: '', disabled: true }],
      Street: ['', Validators.required],
      City: ['', Validators.required],
      State: ['', Validators.required],
      Country: ['', Validators.required],
      PostalCode: ['', Validators.required],
      Phone: ['', Validators.required],
      Email: ['', [Validators.required, Validators.email]],
      PanCardNo: [''],
      GstNo: [''],
      Contact_person_name: ['', Validators.required],
      Password: [''],
      functionalities: this.fb.array([]),
      IFSC: [''],
      AccountNumber: [''],
      BankName: [''],
      BranchName: [''],
      MICR: [''],
      BankState: [''],
      Address: [''],
      ManualAddress: [''],
      Latitude: [''],
      Longitude: ['']
    });
  }

  ngOnInit(): void {
    // this.displayupadte = true;

    this.sub = this.navigationService.selectedCompany$.subscribe(company => {
      if (company) {
        this.loadCompanyById(company.CompanyId || company._id);
      }
    });




    // page reload case
    const companyId = localStorage.getItem('companyId');
    if (companyId) {
      this.loadCompanyById(companyId);
    }
    this.getcompanyprofile();
    this.getcompanydetails();
    this.loadfunctinaty();
  }



  ngOnDestroy(): void {

    if (this.sub) {
      this.sub.unsubscribe();
    }
  }



  isStepComplete(step: number): boolean {
    switch (step) {
      case 0: // Identity step
        return !!(
          this.companyForm.get('CompanyName')?.valid &&
          this.companyForm.get('Contact_person_name')?.valid &&
          this.companyForm.get('Email')?.valid &&
          this.companyForm.get('Phone')?.valid
        );

      case 1: // Address step
        return !!(
          this.companyForm.get('Street')?.valid &&
          this.companyForm.get('City')?.valid &&
          this.companyForm.get('State')?.valid &&
          this.companyForm.get('Country')?.valid &&
          this.companyForm.get('PostalCode')?.valid
        );

      case 2: // Access step
        // Check if at least one functionality is selected
        const functionalities = this.functionalities;
        if (!functionalities || functionalities.length === 0) return false;

        for (let i = 0; i < functionalities.length; i++) {
          const control = functionalities.at(i);
          if (control && control.value === true) return true;
        }
        return false;

      case 3: // Bank step (optional, always considered complete)
        return true;

      default:
        return false;
    }
  }


  loadCompanyById(companyId: any) {
    try {
      this.CompanyService.getCompanyByIdByCompanyId(companyId).subscribe({
        next: (res: any) => {
          this.companyData = res?.data?.[0];
        }
      });

      this.getfunctionlity(companyId);

    } catch (error: any) {
      console.log(error.error.message)
    }
  }


  getcompanyprofile() {
    try {
      this.companyprofileservice.getadminusers().subscribe({
        next: (result: any) => {
          try {
            this.assignedAccess = result?.data[0].assignvalues.map((x: any) => x.FunctionallityName).join(', ');
          } catch (error: any) {
            console.log("data fetch", error.message)
          }
        }
      })
    } catch (error: any) {
      console.log("no data fetch", error.message)
    }
  }


  getcompanydetails() {
    try {
      this.CompanyService.getCompanyById().subscribe({
        next: (result: any) => {
          try {
            this.companyData = result?.data[0];

          } catch (error: any) {
            console.log("data fetch", error.message)
          }
        }
      })
    } catch (error: any) {
      console.log("no data fetch", error.message)

    }
  }

  imageBaseUrl = this.globalservice.baseUrl + "/CompanyLogos/"

  onFileSelect(event: any) {

    if (this.selectedFilePreview) {
      URL.revokeObjectURL(this.selectedFilePreview);
    }

    const file = event.target.files?.[0] ?? null;

    this.selectedFile = file;

    if (file) {
      this.selectedFilePreview = URL.createObjectURL(file);
    }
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

  useCurrentLocation() {
    // If already filled, clear location fields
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
      return; // stop here (don’t fetch again)
    }

    // Otherwise, get location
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

  loadfunctinaty() {
    try {
      this.CompanyService.getFunctionallity().subscribe({
        next: (res: any) => {
          try {
            if (res && res.data) {
              this.functionallityDetailList = res?.data;

              const arr = this.functionallityDetailList.map(() => this.fb.control(false));
              this.companyForm.setControl('functionalities', new FormArray(arr));

              this.setFunctionalityFormArraySelections();
            }
          } catch (error: any) {
            console.error('Failed to load functionalities', error.message);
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


  OnChangeFunctionallity(event: Event, id: any, index?: number) {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      if (!this.AllReadyHaveAccessFunctionallity.includes(id)) {
        this.AllReadyHaveAccessFunctionallity.push(id);
      }
    } else {
      this.AllReadyHaveAccessFunctionallity = this.AllReadyHaveAccessFunctionallity.filter((x: any) => x !== id);
    }

    const fa = this.companyForm.get('functionalities') as FormArray;
    if (typeof index === 'number' && fa && fa.at(index)) {
      fa.at(index).setValue(checked);
    }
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
      this.companyprofileservice.getDataByIFSCCode(IFSC).subscribe({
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
        },

      });
    } catch (error: any) {
      console.log('FetchBankDetailByIfscCodeError:', error.message)
    }
  }

  closedialog(): void {
    console.log("Closing dialog...");
    this.displayupadte = false;

    this.reloadCompanyData();
  }

  reloadCompanyData() {
    const companyId = localStorage.getItem('companyId');
    if (companyId) {
      this.loadCompanyById(companyId);
    }
    this.getcompanyprofile();
    this.getcompanydetails();
  }

  onEditCompany(company: any) {

    this.currentEditingCompanyId = company._id || company.CompanyId;

    this.companyForm.patchValue({
      CompanyName: company.CompanyName,
      PredifinedDomain: company.PredifinedDomain,
      Street: company.Street,
      City: company.City,
      State: company.State,
      Country: company.Country,
      PostalCode: company.PostalCode,
      Phone: company.Phone,
      Email: company.Email,
      PanCardNo: company.PanCardNo,
      GstNo: company.GstNo,
      Contact_person_name: company.Contact_person_name,
      IFSC: company.BankDetails?.IFSC,
      AccountNumber: company.BankDetails?.AccountNumber,
      BankName: company.BankDetails?.BankName,
      BranchName: company.BankDetails?.BranchName,
      BankState: company.BankDetails?.BankState,
      Address: company.BankDetails?.Address
    });

    this.openDialog();
  }






  onUpdateCompany() {
    try {
      if (this.companyForm.invalid) {
        this.companyForm.markAllAsTouched();
        return;
      }

      const formValue = this.companyForm.getRawValue();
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
      data.append('Phone', formValue.Phone ?? '');
      data.append('Email', formValue.Email ?? '');
      data.append('PanCardNo', formValue.PanCardNo ?? '');
      data.append('GstNo', formValue.GstNo ?? '');
      data.append('Contact_person_name', formValue.Contact_person_name ?? '');
      data.append('Latitude', formValue.Latitude ?? '');
      data.append('Longitude', formValue.Longitude ?? '');

      const selectedFunctionalityIds = (this.functionallityDetailList || [])
        .map((f, idx) => {
          const ctrl = this.functionalities && this.functionalities.at(idx);
          return ctrl && ctrl.value ? f._id : null;
        })
        .filter((id) => !!id);

      data.append('AccessFunctionalityIds', JSON.stringify(selectedFunctionalityIds));

      if (this.selectedFile) {
        data.append('CompanyLogo', this.selectedFile, this.selectedFile.name);
      }

      const companyId = this.currentEditingCompanyId;
      if (!companyId) {
        this.toastr.error('Company ID not found.', 'Update Failed');
        return;
      }

      try {
        this.CompanyService.updateCompany(data).subscribe({
          next: (result: any) => {
            try {
              this.toastr.success('Company updated successfully!', 'Success');

              if (result) {
                // Access update
                if (selectedFunctionalityIds.length !== 0) {
                  try {
                    const obj = {
                      companyId: result.data._id,
                      assignvalues: selectedFunctionalityIds
                    };
                    this.CompanyService.addadminusers(obj).subscribe({
                      next: (res: any) => {
                        try {
                          if (!res) {
                            this.toastr.error('Access not added — contact admin');
                            return;
                          }
                          this.toastr.success('Access successfully added');
                          this.getcompanyprofile();
                        } catch (innerErr) {
                          console.error('addadminusers next error:', innerErr);
                          this.toastr.error('Error processing access update');
                        }
                      },
                      error: (err: any) => {
                        console.error('addadminusers error', err);
                        this.toastr.error('Failed to add access (Internal Server Error)');
                      }
                    });
                  } catch (errAccess) {
                    console.error('Access update try-catch error:', errAccess);
                    this.toastr.error('Access Not Added To This Company (Internal Server Error) Contact Admin');
                  }
                }

                // Bank details handling
                try {
                  const IFSC = this.companyForm.get('IFSC')?.value;
                  const AccountNumber = this.companyForm.get('AccountNumber')?.value;

                  if (IFSC && IFSC !== '' && IFSC != null) {
                    if (!AccountNumber) {
                      this.toastr.warning('Account number missing, bank details skipped');
                    }

                    const bankObj = {
                      IFSC: IFSC,
                      AccountNumber: AccountNumber,
                      BankName: this.companyForm.get('BankName')?.value || '',
                      BranchName: this.companyForm.get('BranchName')?.value || '',
                      MICR: this.companyForm.get('MICR')?.value || '',
                      BankState: this.companyForm.get('BankState')?.value || '',
                      Address: this.companyForm.get('Address')?.value || '',
                      companyId: result.data._id
                    };

                    this.companyprofileservice.addBankDetailOfCompany(bankObj).subscribe({
                      next: (res: any) => {
                        try {
                          if (!res) {
                            this.toastr.error('Bank Detail Not Added');
                            return;
                          }
                          this.toastr.success('Bank Detail Added');
                          this.getcompanyprofile();


                        } catch (bankErr) {
                          console.error('Bank next callback error:', bankErr);
                          this.toastr.error('Bank detail processing failed internally');
                        }

                      },
                      error: (err: any) => {
                        this.toastr.error('Bank detail Not Added (Internal Server Error)');
                      }
                    });
                  }
                } catch (errBankOuter) {
                  console.error('Bank details try-catch error:', errBankOuter);
                  this.toastr.error('Bank Details Not Added (Internal Server Error) Contact Admin');
                }
              }

              // refresh UI
              this.getcompanydetails();
              this.getcompanyprofile();
              this.closedialog();
            } catch (errNext) {
              console.error('updateCompany next callback error:', errNext);
              this.toastr.error('Internal Error during update process');
            }
          },
          error: (err: any) => {
            this.toastr.error('Failed to update company.', 'Error');
          }
        });
      } catch (errOuter) {
        console.error('updateCompany subscribe try-catch error:', errOuter);
        this.toastr.error('Internal Error before update call');
      }

    } catch (erro: any) {
      console.error('updateCompany subscribe try-catch error:', erro.message);

    }
  }


  getfunctionlity(id: any): Promise<void> {
    return new Promise((resolve) => {
      this.CompanyService.getadminusersformultiple(id).subscribe({
        next: (res: any) => {
          try {
            const assign = res?.data?.[0]?.assignvalues ?? [];
            this.AllReadyHaveAccessFunctionallity = assign.map((a: any) => a?._id);
            this.AllReadyFunctionallityName = assign;
            this.setFunctionalityFormArraySelections();
            resolve();

          } catch (error: any) {
            console.error('Failed to load functionalities', error.message);
          }
        },
        error: (err: any) => {
          console.error('Failed to load functionalities', err);
          resolve();
        }
      });
    });
  }

  get functionalities(): FormArray {
    return this.companyForm.get('functionalities') as FormArray;
  }


  private setFunctionalityFormArraySelections() {
    const fa = this.functionalities;
    if (!fa || !this.functionallityDetailList) return;
    this.functionallityDetailList.forEach((f, idx) => {
      const shouldBe = (this.AllReadyHaveAccessFunctionallity || []).includes(f._id);
      if (fa.at(idx)) fa.at(idx).setValue(shouldBe);
    });
  }


  onFunctionalityToggled(index: number, id: any) {
    const fa = this.functionalities;
    const checked = !!(fa.at(index).value);
    const selectedIds: any[] = [];
    this.functionallityDetailList.forEach((f, idx) => {
      if (fa.at(idx).value) selectedIds.push(f._id);
    });
    this.AllReadyHaveAccessFunctionallity = selectedIds;
  }


  cur: number = 0;
  total: number = 4;


  closeDialog(): void {
    const overlay = document.getElementById('overlay');
    if (overlay) {
      overlay.classList.remove('open');
    }
    document.body.style.overflow = '';
  }

  handleOv(event: any): void {
    const overlay = document.getElementById('overlay');
    if (event.target === overlay) {
      this.closeDialog();
    }
  }

  goStep(n: number): void {
    this.cur = n;
    this.cdr.detectChanges();
  }


  setDomain(yes: boolean, btn: HTMLElement): void {

    document.querySelectorAll('.tog-btn').forEach(b => {
      b.classList.remove('on');
    });

    btn.classList.add('on');

    const domField = document.getElementById('domField');
    if (domField) {
      domField.style.display = yes ? '' : 'none';
    }
  }


  togAcc(el: HTMLElement): void {

    el.classList.toggle('on');

    const checkbox = el.querySelector('input') as HTMLInputElement;

    if (checkbox) {
      checkbox.checked = el.classList.contains('on');
    }
  }


  previewLogo(event: any): void {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e: any) => {

      const thumb = document.querySelector('.logo-thumb');

      if (thumb) {
        thumb.innerHTML = `<img src="${e.target.result}" alt="preview"/>`;
      }
    };

    reader.readAsDataURL(file);
  }


  openDialog(): void {
    this.displayupadte = true;
    this.cur = 0;
    this.stepStatus = [false, false, false, false];
  }


  nextStep() {
    if (this.cur === 0) {
      if (!this.isStepComplete(0)) {
        this.toastr.warning('Please fill all required fields in Identity step');
        ['CompanyName', 'Contact_person_name', 'Email', 'Phone'].forEach(field => {
          this.companyForm.get(field)?.markAsTouched();
        });
        return;
      }
      this.stepStatus[0] = true;
    } else if (this.cur === 1) {
      if (!this.isStepComplete(1)) {
        this.toastr.warning('Please fill all required address fields');
        ['Street', 'City', 'State', 'Country'].forEach(field => {
          this.companyForm.get(field)?.markAsTouched();
        });
        return;
      }
      this.stepStatus[1] = true;
    } else if (this.cur === 2) {
      if (!this.isStepComplete(2)) {
        this.toastr.warning('Please select at least one module');
        return;
      }
      this.stepStatus[2] = true;
    }

    if (this.cur < this.total - 1) {
      this.cur++;
    } else {
      this.onUpdateCompany();
    }

    this.cdr.detectChanges();
  }

  prevStep() {
    if (this.cur > 0) {
      this.stepStatus[this.cur] = false;

      this.cur--;

      this.cdr.detectChanges();
    }
  }


}


