import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { DialogModule } from 'primeng/dialog';
import { Variantservice } from '../../shopping services/variantservice';
import { PaginatorModule } from 'primeng/paginator';
import { error } from 'console';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { ToastrService } from 'ngx-toastr';



@Component({
  selector: 'app-variant',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './variant.html',
  styleUrl: './variant.scss'
})
export class Variant implements OnInit {

  displayupadte: boolean = false;
  variantForm!: FormGroup;
  headCategoryList: any[] = [];
  subCategorylist: any[] = [];
  variantlist: any[] = [];
  pagedVariantList: any[] = [];
  selectedVariantId: string | null = null;
  isEdit: boolean = false;
  first: number = 0;
  rows: number = 10;
  inputType: string = 'text';
  inputPlaceholder: string = 'Enter Value';
  selectedType: string = '';

  searchTimer: any;
  searchText: string = '';
  filteredVariantList: any[] = [];
  selectedHeadId: string = '';
  selectedSubId: string = '';
  searchQuery: string = '';

  categoryOptions: Array<{ _id: string; label: string }> = [];

  @Input() show: boolean = false;
  @Output() onClose = new EventEmitter<any>();
  companyId: any;

  constructor(private fb: FormBuilder, private toastr: ToastrService, private variantService: Variantservice, private global: Globalservice) {
    this.variantForm = this.fb.group({
      HeadCategoryId: ['', Validators.required],
      SubCategoryId: ['', Validators.required],
      VariantName: ['', Validators.required],
      VariantType: ['', Validators.required],
      Extensions: this.fb.array([this.createExtension()])

      // Extension: this.fb.array([this.fb.control('')]),
      // VariantValues:this.fb.array([this.fb.control('')])
    });
  }

  ngOnInit(): void {
    this.companyId = localStorage.getItem('companyId');

    this.loadfunctionheadcat()
    this.loadvariantfunction()
  }



  updatePagedList() {
    const start = this.first ?? 0;
    const end = start + (this.rows ?? 10);
    this.pagedVariantList = (this.variantlist || []).slice(start, end);
  }

  onPageChange(event: any) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? this.rows;
    this.updatePagedList();
  }
  createExtension(): FormGroup {

    const type = this.variantForm?.get('VariantType')?.value ?? 'String';

    return this.fb.group({
      name: [''],
      VariantValues: this.fb.array([
        this.fb.control('', this.getValidatorsForType(type))
      ])
    });
  }


  loadfunctionheadcat() {
    try {
      this.variantService.getdropodownlist().subscribe({
        next: (res: any) => {
          this.headCategoryList = res?.data || res;

        },
        error: (error) => {
          console.log('loadfFunctionSubCatError:', error)

        }
      })

    } catch (error: any) {
      console.log('loadfFunctionSubCatError:', error.message)

    }
  }

  onHeadCategoryChange(event: any) {
    try {
      const selectedId = event.target.value;
      console.log(selectedId, 'selected id add or edit')

      if (!selectedId) {
        this.subCategorylist = [];
        return;
      }

      const selectedCategory = this.headCategoryList.find(x => x._id === selectedId);
      this.subCategorylist = selectedCategory?.leafCategories || [];

    } catch (error: any) {
      console.error('Error in onHeadCategoryChange:', error.message);
      this.subCategorylist = [];
    }
  }

  loadvariantfunction() {
    try {
      const companyId = this.companyId;
      // const headId = this.variantForm.get('HeadCategoryId')?.value;
      // const subId = this.variantForm.get('SubCategoryId')?.value;
      // const subCategoryId = this.variantForm.get('SubCategoryId')?.value;

      this.variantService.getVariantsById(companyId).subscribe({
        next: (res: any) => {
          this.variantlist = res?.data || res;
          this.filteredVariantList = [...this.variantlist];
          this.first = 0;
          if (!this.rows) this.rows = 10;
          this.updatePagedList();

        },
        error: (err) => {
          console.error("loadfunctinVariant error:", err);
          this.variantlist = [];
          this.pagedVariantList = [];
        }
      });
    } catch (error: any) {
      this.variantlist = [];
      this.pagedVariantList = [];
    }
  }


  onTypeChange(event: any) {
    const selectedType = (event.target?.value ?? event) as string;
    this.selectedType = selectedType;

    if (selectedType === 'String') {
      this.inputType = 'text';
      this.inputPlaceholder = 'Enter String';
    }
    else if (selectedType === 'Number') {
      this.inputType = 'number';
      this.inputPlaceholder = 'Enter Number';
    }
    else if (selectedType === 'Date') {
      this.inputType = 'date';
      this.inputPlaceholder = 'Select Date';
    }
    else {
      this.inputType = 'text';
      this.inputPlaceholder = 'Enter Value';
    }

    this.updateAllVariantValueValidators(selectedType);
  }
  updateAllVariantValueValidators(type: string) {
    const validators = this.getValidatorsForType(type);
    for (let i = 0; i < this.extensions.length; i++) {
      const arr = this.variantValues(i);
      for (let j = 0; j < arr.length; j++) {
        const ctrl = arr.at(j);
        ctrl.setValidators(validators);
        ctrl.updateValueAndValidity({ emitEvent: false });
      }
    }
  }

  onKeyPress(event: KeyboardEvent) {
    const selectedType = this.variantForm.get('VariantType')?.value;
    if (selectedType === 'Number') {
      const pattern = /[0-9]/;
      if (!pattern.test(event.key)) {
        event.preventDefault();
      }
    }
  }



  getValidatorsForType(type: string) {
  
    if (type === 'Number') {
      return [Validators.pattern(/^[0-9]+$/)];
    } else if (type === 'String') {
      return [ Validators.pattern(/^[A-Za-z\s]+$/)];
    } else if (type === 'Date') {
      return [];
    } else {
      return [];
    }
  }

  getVariantInputType(): string {
    const t = this.variantForm.get('VariantType')?.value;
    if (t === 'Date') return 'date';
    if (t === 'Number') return 'number';
    return 'text';
  }

  showupadatemodal() {
    this.displayupadte = true;
  }

  closedialog() {
    this.displayupadte = false;
    this.variantForm.reset();
    this.resetVariantForm();
    this.onClose.emit(null);
  }

  private resetVariantForm(): void {

    this.variantForm.reset();

    this.variantForm.setControl('Extensions', this.fb.array([this.createExtension()]));

    this.selectedVariantId = null;
    this.isEdit = false;

    this.variantForm.get('VariantType')?.enable();
    this.variantForm.get('HeadCategoryId')?.enable();
    this.variantForm.get('SubCategoryId')?.enable();
  }






  onSubmit() {
    if (this.variantForm.invalid) {

      const headCat = this.variantForm.get('HeadCategoryId');
      const subCat = this.variantForm.get('SubCategoryId');
      const variantName = this.variantForm.get('VariantName');
      const variantType = this.variantForm.get('VariantType');

      if (headCat?.errors?.['required']) {
        this.toastr.warning('Please select Head Category');
        return;
      }

      if (subCat?.errors?.['required']) {
        this.toastr.warning('Please select Sub Category');
        return;
      }

      if (variantName?.errors?.['required']) {
        this.toastr.warning('Please enter Variant Name');
        return;
      }

      if (variantType?.errors?.['required']) {
        this.toastr.warning('Please select Variant Type');
        return;
      }

      return;
    }

    try {
      const fv = this.variantForm.value;

      fv.Extensions.forEach((ext: any) => {

        const extensionName = (ext.name ?? '').toString().trim();

        // if (!extensionName) {
        //   return;
        // }

        const variantValues = (ext.VariantValues || [])
          .map((v: any) => (v == null ? '' : v.toString().trim()))
          .filter((v: string) => v !== '')
          .map((val: string, index: number) => ({
            Value: val,
            Count: index + 1
          }));

        const payload = {
          companyId: this.companyId || '',
          HeadCategoryId: fv.HeadCategoryId,
          SubCategoryId: fv.SubCategoryId,
          VariantName: fv.VariantName,
          Extension: extensionName || '',
          VariantType: fv.VariantType || '',
          VariantValues: variantValues.length ? variantValues : []
        };
        this.variantService.addVariant(payload).subscribe({
          next: () => {
            this.toastr.success(
              `Variant ${extensionName} added successfully`,
              'Success'
            );
            this.loadvariantfunction();
          },
          error: (err) => {
            console.error('saagar', err);
            this.toastr.error(
              `Error saving variant ${extensionName}`,
              'Error'
            );
          }
        });
      });

      this.displayupadte = false;
      this.variantForm.reset();
      this.variantForm.setControl(
        'Extensions',
        this.fb.array([this.createExtension()])
      );

    } catch (error: any) {
      console.log('Exception error', error.message);
    }
  }


  get extensionArray() {
    return this.variantForm.get('Extension') as FormArray;
  }

  get extensions(): FormArray {
    return this.variantForm.get('Extensions') as FormArray;
  }

  variantValues(index: number): FormArray {
    return this.extensions.at(index).get('VariantValues') as FormArray;
  }

  addExtension() {
    if (!this.canAddNextExtension()) {
      const last = this.extensions.length - 1;
      const ctrl = this.extensions.at(last).get('name');
      if (ctrl) { ctrl.markAsTouched(); ctrl.markAsDirty(); }
      return;
    }
    this.extensions.push(this.createExtension());

    setTimeout(() => {
      const inputs = document.querySelectorAll<HTMLInputElement>('input[data-ext-name="true"]');
      if (inputs && inputs.length) {
        const lastInput = inputs[inputs.length - 1];
        lastInput.focus();
        lastInput.setSelectionRange(lastInput.value.length, lastInput.value.length);
      }
    }, 0);
  }

  removeExtension(index: number) {
    this.extensions.removeAt(index);
  }

  addVariantValue(extensionIndex: number) {
    if (!this.canAddNextAddvalue(extensionIndex)) {
      const arr = this.variantValues(extensionIndex);
      if (arr && arr.length) {
        const lastCtrl = arr.at(arr.length - 1);
        lastCtrl.markAsTouched();
        lastCtrl.markAsDirty();
      }
      return;
    }

    const type = this.variantForm.get('VariantType')?.value;
    const validators = this.getValidatorsForType(type);
    this.variantValues(extensionIndex).push(this.fb.control('', validators));

    setTimeout(() => {
      const valueInputs = document.querySelectorAll<HTMLInputElement>('input[data-variant-value="true"]');
      if (valueInputs && valueInputs.length) {
        const last = valueInputs[valueInputs.length - 1];
        last.focus();
        last.setSelectionRange(last.value.length, last.value.length);
      }
    }, 0);
  }



  removeVariantValue(extensionIndex: number, valueIndex: number) {
    this.variantValues(extensionIndex).removeAt(valueIndex);
  }

  canAddNextExtension(): boolean {
    if (!this.extensions || this.extensions.length === 0) return true;
    const last = this.extensions.length - 1;
    const val = (this.extensions.at(last).get('name')?.value ?? '').toString().trim();
    return !!val;
  }
  canAddNextAddvalue(extensionIndex: number): boolean {
    const arr = this.variantValues(extensionIndex);
    if (!arr) return false;

    if (arr.length === 0) return true;

    const lastCtrl = arr.at(arr.length - 1);
    const lastVal = (lastCtrl?.value ?? '').toString().trim();

    return !!lastVal;
  }


  onAddNew() {
    this.isEdit = false;
    this.selectedVariantId = null;
    this.variantForm.reset();
    this.resetVariantForm();

    this.variantForm.get('VariantType')?.enable();
    this.variantForm.get('HeadCategoryId')?.enable();
    this.variantForm.get('SubCategoryId')?.enable();

    this.displayupadte = true;
  }

  editevariant(v: any) {
    try {
      console.log(v.VariantType, "variant data");
      this.isEdit = true;
      this.selectedVariantId = v._id ?? null;

      const newExt = this.fb.group({
        name: [v.Extension ?? '', Validators.required],
        VariantValues: this.fb.array([
          this.fb.control('', this.getValidatorsForType(v.VariantType ?? 'String'))
        ])
      });

      this.variantForm.setControl('Extensions', this.fb.array([newExt]));
      this.variantForm.patchValue({
        VariantName: v.VariantName ?? '',
        VariantType: v.VariantType ?? '',
        HeadCategoryId: v.HeadCategoryId ?? '',
        SubCategoryId: v.SubCategoryId ?? ''
      });

      this.subCategorylist = v.SubCategories;
      // this.variantForm.get('VariantType')?.disable();
      this.variantForm.get('HeadCategoryId')?.disable();
      this.variantForm.get('SubCategoryId')?.disable();

      this.displayupadte = true;
    } catch (error: any) {
      console.error('Unexpected error in editevariant:', error.message);
    }
  }


  onUpdateVariant() {
    try {
      if (!this.selectedVariantId) return;

      // if (this.variantForm.invalid) {
      //   this.variantForm.markAllAsTouched();
      //   return;
      // }

      const fv = this.variantForm.value;
      const ext = fv.Extensions[0] || {};

      const convertedValues = (ext.VariantValues || [])
        .map((v: any) => (v ?? '').toString().trim())
        .filter((v: string) => v !== '')
        .map((v: string, index: number) => ({
          Value: v,
          Count: index + 1
        }));

      const payload = {
        VariantId: this.selectedVariantId,
        VariantName: fv.VariantName,
        Extension: ext.name,
        VariantType: fv.VariantType || ' ',
        VariantValues: convertedValues.length ? convertedValues : []
      };


      this.variantService.UpdateVariantDetails(payload).subscribe({
        next: () => {
          this.toastr.success('Variant updated successfully');
          this.loadvariantfunction();
          this.closedialog();
        },
        error: (err) => {
          console.error(err);
          this.toastr.error(err.error?.message || 'Update failed');
        }
      });

    } catch (error: any) {
      console.error(error.message);

    }
  }

  // onUpdateVariant() {
  //   try {
  //     if (!this.selectedVariantId) {
  //       console.error('No Variant selected for update');
  //       return;
  //     }

  //     if (this.variantForm.invalid) {
  //       this.variantForm.markAllAsTouched();
  //       this.toastr.warning('Please fill all required fields', 'Validation');
  //       return;
  //     }

  //     const fv = this.variantForm.value;
  //     const type = fv.VariantType;
  //     const ext = fv.Extensions[0] || { name: '', VariantValues: [] };

  //     const convertedValues = (ext.VariantValues || [])
  //       .map((v: any) => (v == null ? '' : v.toString().trim()))
  //       .filter((v: string) => v !== '')
  //       .map((v: string) => {
  //         if (type === 'Date') {
  //           return { Value: new Date(v).toISOString() };
  //         } else if (type === 'Number') {
  //           return { Value: Number(v) };
  //         } else {
  //           return { Value: v };
  //         }
  //       });

  //     const payload = {
  //       VariantName: fv.VariantName,
  //       Extension: ext.name,
  //       VariantValues: convertedValues,
  //       VariantId: this.selectedVariantId
  //     };

  //     console.log('Final Update Payload:', payload);

  //     this.variantService.UpdateVariantDetails(payload).subscribe({
  //       next: (res: any) => {
  //         this.toastr.success('Variant updated successfully!', 'Success');

  //         this.loadvariantfunction();
  //         this.displayupadte = false;
  //         this.resetVariantForm();
  //         this.isEdit = false;
  //         this.variantForm.reset();
  //         this.variantForm.get('VariantType')?.enable();
  //         this.variantForm.get('HeadCategoryId')?.enable();
  //         this.variantForm.get('SubCategoryId')?.enable();
  //       },
  //       error: (err) => {
  //         console.error('Update failed:', err);
  //         this.toastr.error('Error updating variant', 'Error');
  //       }
  //     });
  //   } catch (error: any) {
  //     console.error('Unexpected error in onUpdateVariant:', error.message);
  //     this.toastr.error(error.message, 'Unexpected Error');
  //   }
  // }




  onHeadCategoryFilterChange(event: any) {
    const headId = event.target.value;
    console.log(headId, 'selected id')

    this.categoryOptions = [];
    this.selectedSubId = '';

    this.variantService.getdropodownlisttree(headId).subscribe((res: any) => {
      this.buildCategoryPaths(res.data)
    })
    this.selectedHeadId = headId;
    this.selectedSubId = '';

    const selected = this.headCategoryList.find((c: any) => c._id === headId);
    this.subCategorylist = selected?.leafCategories || [];

    const filters: any = {};
    if (headId) filters.HeadCategoryId = headId;
    if (this.searchQuery) filters.VariantName = this.searchQuery;

    this.callVariantFilterApi(filters);
  }


  onSubCategoryFilterChange(event: any) {
    const subId = event.target.value || '';

    this.selectedSubId = subId;

    const filters: any = {};

    if (this.selectedHeadId) {
      filters.HeadCategoryId = this.selectedHeadId;
    }

    if (subId) {
      filters.SubCategoryId = subId;
    }

    if (this.searchQuery) {
      filters.VariantName = this.searchQuery;
    }

    this.callVariantFilterApi(filters);
  }



  onSearchVariant(query: string) {
    this.searchQuery = query?.trim() || '';
    clearTimeout(this.searchTimer);

    this.searchTimer = setTimeout(() => {
      try {
        const filters: any = {};
        if (this.searchQuery) filters.VariantName = this.searchQuery;
        if (this.selectedHeadId) filters.HeadCategoryId = this.selectedHeadId;
        if (this.selectedSubId) filters.SubCategoryId = this.selectedSubId;

        this.callVariantFilterApi(filters);

      } catch (error: any) {
        console.error('Unexpected error in search:', error.message);
        this.variantlist = [];
        this.pagedVariantList = [];
      }
    }, 300);
  }

  callVariantFilterApi(filters: any) {
    const params = {
      companyId: this.companyId,
      ...filters
    };

    this.variantService.getVariantsByIdfilters(params).subscribe({
      next: (res: any) => {
        this.variantlist = res?.data || res || [];
        this.first = 0;
        this.updatePagedList();
      },
      error: (err) => {
        console.error("Variant filter API error", err);
        this.variantlist = [];
        this.pagedVariantList = [];
      }
    });
  }



  buildCategoryPaths(categories: any[], parentPath: string = '') {
    categories.forEach(cat => {
      const currentPath = parentPath
        ? `${parentPath} / ${cat.categoryName}`
        : cat.categoryName;

      if (!cat.subcategories || cat.subcategories.length === 0) {
        this.categoryOptions.push({
          _id: cat._id,
          label: currentPath
        });
      }

      if (cat.subcategories?.length) {
        this.buildCategoryPaths(cat.subcategories, currentPath);
      }
    });
  }




}
