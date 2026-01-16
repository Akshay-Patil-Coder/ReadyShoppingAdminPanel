import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { Companyprofileservice } from './companyprofileservice';
import { Company } from 'src/app/demo/MasterCompanyServices/company';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { NavigationService } from 'src/app/theme/layout/admin-layout/navigation/navigation-service';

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
export class Companyprofile implements OnInit {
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

  constructor(private companyprofileservice: Companyprofileservice, private fb: FormBuilder, private CompanyService: Company, private toastr: ToastrService, private globalservice: Globalservice, private navigationService: NavigationService,) {
    this.companyForm = this.fb.group({
      CompanyName: ['', Validators.required],
      CompanyLogo: [''],
      PredifinedDomain: [{ value: '', disabled: true }],
      Street: ['', Validators.required],
      City: ['', Validators.required],
      State: ['', Validators.required],
      Country: ['', Validators.required],
      PostalCode: [''],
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

    this.navigationService.selectedCompany$.subscribe(company => {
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

  loadCompanyById(companyId: any) {
    this.CompanyService.getCompanyByIdByCompanyId(companyId).subscribe({
      next: (res: any) => {
        this.companyData = res?.data?.[0];
      }
    });

    this.getfunctionlity(companyId);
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
    const file = event.target.files?.[0] ?? null;

    if (this.selectedFilePreview) {
      URL.revokeObjectURL(this.selectedFilePreview);
      this.selectedFilePreview = null;
    }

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
          this.locationEnabled = true; // mark as filled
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
      BankAddress: ''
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
              BankAddress: res.ADDRESS || ''
            });
          }
        },

      });
    } catch (error: any) {
      console.log('FetchBankDetailByIfscCodeError:', error.message)
    }
  }

  closedialog() {
    this.displayupadte = false;
  }

  onEditCompany(c: any) {
    this.currentEditingCompanyId = c._id;
    this.domaininput = !!c.PredifinedDomain;
    this.msgofnodomain = !this.domaininput;

    this.companyForm.patchValue({
      CompanyName: c.CompanyName ?? '',
      PredifinedDomain: c.PredifinedDomain ?? '',
      Street: c.Street ?? '',
      City: c.City ?? '',
      State: c.State ?? '',
      Country: c.Country ?? '',
      PostalCode: c.PostalCode ?? '',
      Phone: c.Phone ?? '',
      Email: c.Email ?? '',
      PanCardNo: c.PanCardNo ?? '',
      GstNo: c.GstNo ?? '',
      Contact_person_name: c.contact_person_name ?? c.Contact_person_name ?? '',
      Latitude: c.Latitude ?? '',
      Longitude: c.Longitude ?? '',
      IFSC: c.BankDetails?.IFSC ?? '',
      AccountNumber: c.BankDetails?.AccountNumber ?? '',
      BankName: c.BankDetails?.BankName ?? '',
      BranchName: c.BankDetails?.BranchName ?? '',
      MICR: c.BankDetails?.MICR ?? '',
      BankState: c.BankDetails?.BankState ?? '',
      Address: c.BankDetails?.Address ?? ''
    });

    if (c.CompanyLogo) {
      this.selectedFilePreview = this.imageBaseUrl + c.CompanyLogo + '?v=' + this.imageVersion;
    } else {
      this.selectedFilePreview = null;
    }

    this.getfunctionlity(c._id).then(() => {
      this.displayupadte = true;
    });
  }




  // onUpdateCompany() {
  //   if (this.companyForm.invalid) {
  //     this.companyForm.markAllAsTouched();
  //     // this.toastr.error('Please fill all required fields.', 'Validation Error');
  //     return;
  //   }

  //   const formValue = this.companyForm.getRawValue();
  //   const data = new FormData();
  //   data.append('_id', this.currentEditingCompanyId);
  //   data.append('CompanyName', formValue.CompanyName || '');
  //   if (this.domaininput && formValue.PredifinedDomain) {
  //     data.append('PredifinedDomain', formValue.PredifinedDomain);
  //   }
  //   data.append('Street', formValue.Street ?? '');
  //   data.append('City', formValue.City ?? '');
  //   data.append('State', formValue.State ?? '');
  //   data.append('Country', formValue.Country ?? '');
  //   data.append('PostalCode', formValue.PostalCode ?? '');
  //   data.append('Phone', formValue.Phone ?? '');
  //   data.append('Email', formValue.Email ?? '');
  //   data.append('PanCardNo', formValue.PanCardNo ?? '');
  //   data.append('GstNo', formValue.GstNo ?? '');
  //   data.append('Contact_person_name', formValue.Contact_person_name ?? '');
  //   data.append('Latitude', formValue.Latitude ?? '');
  //   data.append('Longitude', formValue.Longitude ?? '');

  //   const selectedFunctionalityIds = (this.functionallityDetailList || [])
  //     .map((f, idx) => {
  //       const ctrl = this.functionalities && this.functionalities.at(idx);
  //       return ctrl && ctrl.value ? f._id : null;
  //     })
  //     .filter((id) => !!id);

  //   data.append('AccessFunctionalityIds', JSON.stringify(selectedFunctionalityIds));

  //   if (this.selectedFile) {
  //     data.append('CompanyLogo', this.selectedFile, this.selectedFile.name);
  //   }

  //   const companyId = this.currentEditingCompanyId;
  //   if (!companyId) {
  //     this.toastr.error('Company ID not found.', 'Update Failed');
  //     return;
  //   }

  //   // call update
  //   this.CompanyService.updateCompany(data).subscribe({
  //     next: (result: any) => {
  //       this.toastr.success('Company updated successfully!', 'Success');

  //       if (result) {
  //         if (selectedFunctionalityIds.length !== 0) {
  //           try {
  //             const obj = {
  //               companyId: result.data._id,
  //               assignvalues: selectedFunctionalityIds
  //             };
  //             console.log("sagar....", obj);
  //             this.CompanyService.addadminusers(obj).subscribe({
  //               next: (res: any) => {
  //                 if (!res) {
  //                   this.toastr.error('Access not added — contact admin');
  //                   return;
  //                 }
  //                 console.log(res, 'result');
  //                 this.toastr.success('Access successfully added');
  //                 // this.functionallityDetailList = [];
  //               },
  //               error: (err: any) => {
  //                 console.error('addadminusers error', err);
  //                 this.toastr.error('Failed to add access (Internal Server Error)');
  //               }
  //             });
  //           } catch (error: any) {
  //             console.log('CompanyAccessAddError:', error.message);
  //             this.toastr.error('Access Not Added To This Company (Internal Server Error) Contact To Admin');
  //           }
  //         }

  //         // Bank details handling (unchanged behaviour)
  //         const IFSC = this.companyForm.get('IFSC')?.value;
  //         const AccountNumber = this.companyForm.get('AccountNumber')?.value;
  //         if (IFSC && IFSC !== '' && IFSC !== null && IFSC !== undefined) {
  //           if (!AccountNumber || AccountNumber == null || AccountNumber == undefined) {
  //             // note: this returns early, so consider whether you want to abort entire flow or not
  //             return this.toastr.error('please provide account number');
  //           }

  //           try {
  //             const bankObj = {
  //               IFSC: IFSC,
  //               AccountNumber: AccountNumber,
  //               BankName: this.companyForm.get('BankName')?.value || '',
  //               BranchName: this.companyForm.get('BranchName')?.value || '',
  //               MICR: this.companyForm.get('MICR')?.value || '',
  //               BankState: this.companyForm.get('BankState')?.value || '',
  //               BankAddress: this.companyForm.get('BankAddress')?.value || '',
  //               companyId: result.data._id
  //             };
  //             this.CompanyService.addBankDetailOfCompany(bankObj).subscribe({
  //               next: (res: any) => {
  //                 if (!res) {
  //                   return this.toastr.error('Bank Detail Not Added');
  //                 }
  //                 return this.toastr.success('Bank Detail Added');
  //               },
  //               error: (error: any) => {
  //                 this.toastr.error('Bank detail Not Added (Internal Server Error)');
  //               }
  //             });
  //           } catch (error: any) {
  //             console.log('CompanyAccessAddError:', error.message);
  //             this.toastr.error('Bank Details Not Added (Internal Server Error) Contact To Admin');
  //           }
  //         }
  //       }

  //       // refresh UI after update
  //       this.getcompanydetails();
  //       this.getcompanyprofile();
  //       this.closedialog();
  //     },
  //     error: (err: any) => {
  //       this.toastr.error('Failed to update company.', 'Error');
  //     }
  //   });
  // }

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
                    if (!AccountNumber) return this.toastr.error('please provide account number');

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

                    this.CompanyService.addBankDetailOfCompany(bankObj).subscribe({
                      next: (res: any) => {
                        try {
                          if (!res) return this.toastr.error('Bank Detail Not Added');
                          this.toastr.success('Bank Detail Added');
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
}
