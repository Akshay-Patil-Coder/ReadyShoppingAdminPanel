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
        Validators.pattern(/^[0-9]{6}$/)
      ]],
      Phone: ['', [
        Validators.required,
        Validators.pattern(/^[6-9][0-9]{9}$/)
      ]],
      Email: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
        ]
      ],
      PanCardNo: ['', [
        Validators.required,
        Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
      ]],
      GstNo: ['', [
        Validators.required,
        Validators.pattern('^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$')
      ]],
      Contact_person_name: ['', Validators.required],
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
          this.companyForm.get('Phone')?.valid &&
          this.companyForm.get('PanCardNo')?.valid &&
          this.companyForm.get('GstNo')?.valid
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

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

    if (!allowedTypes.includes(file.type)) {
      this.toastr.error('Only JPG, JPEG, PNG files are allowed');

      this.selectedFile = null;
      event.target.value = '';

      return;
    }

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
      // ✅ STEP-WISE VALIDATION (IMPORTANT FIX)
      if (!this.isStepComplete(0) || !this.isStepComplete(1) || !this.isStepComplete(2)) {
        this.toastr.warning('Please complete all required steps');
        return;
      }

      const formValue = this.companyForm.getRawValue();

      const IFSC = formValue.IFSC?.trim();
      const AccountNumber = formValue.AccountNumber?.trim();

      // ✅ LOGO VALIDATION (CORRECT WAY)
      if (!this.selectedFile && !this.companyData?.CompanyLogo) {
        return this.toastr.error('Company Logo is required');
      }

      // ✅ BANK VALIDATION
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

          // ✅ FUNCTIONALITY UPDATE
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

          // ✅ SUCCESS
          this.toastr.success('Company updated successfully');

          this.getcompanydetails();
          this.getcompanyprofile();
          this.closedialog();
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


  // togAcc(el: HTMLElement): void {

  //   el.classList.toggle('on');

  //   const checkbox = el.querySelector('input') as HTMLInputElement;

  //   if (checkbox) {
  //     checkbox.checked = el.classList.contains('on');
  //   }
  // }

  togAcc(el: HTMLElement, index: number, id: any): void {
    const fa = this.functionalities;

    const currentValue = fa.at(index).value;
    fa.at(index).setValue(!currentValue);

    // update array
    this.onFunctionalityToggled(index, id);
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
        ['CompanyName', 'Contact_person_name', 'Email', 'Phone', 'PanCardNo', 'GstNo'].forEach(field => {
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



  isCurrentStepValid() {
    if (this.cur === 0) {
      return this.companyForm.get('CompanyName')?.valid &&
        this.companyForm.get('Contact_person_name')?.valid &&
        this.companyForm.get('Email')?.valid &&
        this.companyForm.get('Phone')?.valid &&
        this.companyForm.get('PanCardNo')?.valid &&
        this.companyForm.get('GstNo')?.valid;
    }

    if (this.cur === 1) {
      return this.companyForm.get('Street')?.valid &&
        this.companyForm.get('City')?.valid &&
        this.companyForm.get('State')?.valid &&
        this.companyForm.get('Country')?.valid &&
        this.companyForm.get('PostalCode')?.valid;
    }

    if (this.cur === 2) {
      return true;
    }

    return true;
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

}


