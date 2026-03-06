import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { BrandManagementservice } from 'src/app/demo/shopping services/brand-managementservice';
import { ToastrService } from 'ngx-toastr';
import { error } from 'console';



@Component({
  selector: 'app-add-brandmaster',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './add-brandmaster.html',
  styleUrl: './add-brandmaster.scss'
})
export class AddBrandmaster implements OnInit {

  brandForm!: FormGroup;

  headCategoryList: any[] = [];
  subCategorylist: any[] = [];
  alreadyselectsubCategorylist: any[] = [];
  first: number = 0;
  rows: number = 10;
  imagePreviewSrc: string | null = null;
  isEdit = false;
  editBrandId: string | null = null;
  editheadcategoryid: any
  selectcategoryids: any = []
  selectedSubCategoryIds: string[] = [];
  constructor(private route: ActivatedRoute, private toastr: ToastrService, private router: Router, private brandservice: BrandManagementservice, private global: Globalservice, private fb: FormBuilder) {

    this.brandForm = this.fb.group({
      companyId: [],
      HeadCategoryId: [],
      SubCategoryId: [],
      BrandName: [],
      BrandImage: []
    });

  }
  ngOnInit(): void {
    this.edite()
  }


  goBack() {
    this.router.navigate(['/ready-shop/brand-management']);
  }

  edite = async () => {
    const action = this.route.snapshot.queryParamMap.get('action');
    const brandId = this.route.snapshot.queryParamMap.get('brandId');

    // console.log('Action value:', action);
    // console.log('BrandId value:', brandId);


    try {
      if (action === 'edit' && brandId) {
        this.isEdit = true;
        this.editBrandId = brandId.trim();

        if (!this.editBrandId) {
          console.warn('Brand not found');
          return;
        }

        await this.loadBrandForEdit(this.editBrandId);
      } else if (action === 'add') {
        this.isEdit = false;
        await this.loadfunctionheadcat();

      }


    } catch (error: any) {
      console.error('Error initializing AddBrandmaster:', error.message);
    }
  };




  loadfunctionheadcat = async () => {
    try {
      if (this.isEdit && this.editBrandId) {
        let selectedids = this.selectcategoryids.length !== 0 ? this.selectcategoryids.join() : '';
        this.brandservice.getdropodownlistwithselectids(this.editheadcategoryid, selectedids).subscribe({
          next: (res: any) => {
            try {
              this.headCategoryList = res?.data || res;
              this.alreadyselectsubCategorylist = res?.selectedCategories || [];
              this.subCategorylist = this.headCategoryList[0]?.leafCategories || [];
            } catch (innerErr: any) {
              console.error('Error inside loadfunctionheadcat next handler:', innerErr);
            }
          },
          error: (error: any) => {
            console.error('Error loading Head Categories:', error.error.message);
          }
        });
      } else {
        this.brandservice.getdropodownlist().subscribe({
          next: (res: any) => {
            try {
              this.headCategoryList = res?.data || res;
            } catch (innerErr: any) {
              console.error('Error inside loadfunctionheadcat next handler:', innerErr);
            }
          },
          error: (error) => {
            console.error('Error loading Head Categories:', error);
          }
        });
      }
    } catch (error: any) {
      console.error('Unexpected error in loadfunctionheadcat:', error?.message);
    }
  }

 

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.brandForm.patchValue({ BrandImage: file });

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreviewSrc = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  getSelectedHeadCategoryName(): string {
    const id = this.brandForm.get('HeadCategoryId')?.value;
    const cat = this.headCategoryList.find(c => c._id === id);
    return cat?.categoryName || 'No category selected';
  }

  getLeafImageUrl(leaf: any): string {
    if (leaf?.imageName) {
      return `${this.global.ProductCategoryImagePath}${leaf.imageName}`;
    }
    return 'assets/images/Defult/image_not_found.png';
  }

 

  onImgError(event: any) {
    event.target.src = 'assets/images/Defult/image_not_found.png';
  }
  onHeadCategoryChange(event: any) {
    try {
      this.selectedSubCategoryIds = []
      this.subCategorylist = []
      const selectedId = event.target.value;

      if (!selectedId) {
        this.subCategorylist = [];
        return;
      }

      const selectedCategory = this.headCategoryList.find(x => x._id === selectedId);
      this.subCategorylist = selectedCategory?.leafCategories || [];

    } catch (error) {
      this.subCategorylist = [];
    }
  }



  toggleLeaf(id: string, checked: boolean) {
    if (checked) {
      if (!this.selectedSubCategoryIds.includes(id)) {
        this.selectedSubCategoryIds.push(id);
      }
    } else {
      this.selectedSubCategoryIds =
        this.selectedSubCategoryIds.filter(x => x !== id);
    }
  }


  onSave() {
    if (this.isEdit) {
      this.onUpdate();
      return;
    }

    if (!this.brandForm.value.HeadCategoryId) {
      this.toastr.error('Please select category', 'Validation Error');
      return;
    }

    // Brand Name
    if (!this.brandForm.value.BrandName || this.brandForm.value.BrandName.trim() === '') {
      this.toastr.error('Please enter brand name', 'Validation Error');
      return;
    }

    // Image
    if (!this.brandForm.value.BrandImage) {
      this.toastr.error('Please upload brand image', 'Validation Error');
      return;
    }

    // Sub Category
    if (!this.selectedSubCategoryIds || this.selectedSubCategoryIds.length === 0) {
      this.toastr.error('Please select at least one sub category', 'Validation Error');
      return;
    }

    try {
      const fd = new FormData();
      fd.append('companyId', this.global.companyId || '');
      fd.append('HeadCategoryId', this.brandForm.value.HeadCategoryId);
      fd.append('BrandName', this.brandForm.value.BrandName);

      const imgFile = this.brandForm.value.BrandImage;
      if (imgFile) {
        fd.append('BrandImage', imgFile);
      }

      fd.append('SubCategoryId', JSON.stringify(this.selectedSubCategoryIds));

      this.brandservice.addbrands(fd).subscribe({
        next: (res: any) => {
          this.toastr.success('Brand saved successfully', 'Success');
          this.brandForm.reset();
          this.selectedSubCategoryIds = [];
          this.subCategorylist = [];

          const img = document.getElementById('imagePreview') as HTMLImageElement | null;
          if (img) { img.src = ''; img.style.display = 'none'; }

          setTimeout(() => {
            this.router.navigate(['/ready-shop/brand-management']);
          }, 600);
        },
        error: (error: any) => {
          this.toastr.error(error.error.message);
        }
      });

    } catch (error: any) {
      this.toastr.error('Unexpected error. Check console.', 'Error');
    }
  }

  loadBrandForEdit = async (id: any) => {
    try {
      if (!id) return;
      const filters: any = { BrandId: id };
      this.brandservice.getBrandsById(filters).subscribe({
        next: async (res: any) => {
          try {
            const brand = (res?.data && res.data.length) ? res.data[0] : (res?.[0] ?? null);
            if (!brand) return;

            this.editheadcategoryid = brand.HeadCategoryId;
            this.selectcategoryids = brand.SubCategoryId;

            this.brandForm.patchValue({
              HeadCategoryId: this.editheadcategoryid,
              BrandName: brand.BrandName,


            });
            this.brandForm.get('HeadCategoryId')?.disable();
            if (brand.BrandImage) {
              this.imagePreviewSrc = this.global.BrandImageImagePath + brand.BrandImage;
              const img = document.getElementById('imagePreview') as HTMLImageElement | null;
              if (img) {
                img.src = this.imagePreviewSrc;
                img.style.display = 'block';
              }
              this.brandForm.patchValue({ BrandImage: null });
            }

            await this.loadfunctionheadcat();

            const subs = Array.isArray(brand.SubCategoryId)
              ? brand.SubCategoryId.map((s: any) => s._id ?? s)
              : (brand.SubCategoryId ? [brand.SubCategoryId._id ?? brand.SubCategoryId] : []);
            this.selectedSubCategoryIds = subs;
            // console.log("eeeeeee", this.alreadyselectsubCategorylist, this.subCategorylist);

          } catch (innerErr: any) {
            console.error("Error inside loadBrandForEdit subscribe:", innerErr);
          }
        },
        error: (err: any) => {
          console.error('Error loading brand for edit:', err.error.message);
        }
      });

    } catch (error: any) {
      console.error("Unexpected error in loadBrandForEdit:", error?.message);
    }
  }



  onUpdate() {

    if (!this.brandForm.value.BrandName || this.brandForm.value.BrandName.trim() === '') {
      this.toastr.error('Please enter brand name', 'Validation Error');
      return;
    }

    if (!this.selectedSubCategoryIds || this.selectedSubCategoryIds.length === 0) {
      this.toastr.error('Please select at least one sub category', 'Validation Error');
      return;
    }
    try {
      if (!this.editBrandId) {
        this.toastr.warning('No brand selected for update.', 'Warning');
        return;
      }

      const raw = this.brandForm.getRawValue();
      const fd = new FormData();

      fd.append('BrandId', this.editBrandId);
      fd.append('HeadCategoryId', this.editheadcategoryid || '');
      fd.append('BrandName', raw.BrandName || '');
      fd.append('SubCategoryId', JSON.stringify(this.selectedSubCategoryIds || []));

      const imgFile = this.brandForm.value.BrandImage;
      if (imgFile) {
        fd.append('BrandImage', imgFile);
      }

      this.brandservice.updateBrandDetails(fd).subscribe({
        next: (res: any) => {
          try {
            this.toastr.success('Brand updated successfully!', 'Success');
            this.isEdit = false;
            this.editBrandId = null;
            this.router.navigate(['/ready-shop/brand-management']);
          } catch (error: any) {
            this.toastr.error('Unexpected error after update.', error.error.message);
          }
        },
        error: (error: any) => {
          this.toastr.error(error.error.message);
        }
      });

    } catch (error: any) {
      this.toastr.error('Unexpected error. Check console.', error.error.message);
    }
  }




  getAllSubCategories() {
    const all = [
      ...(this.alreadyselectsubCategorylist || []),
      ...(this.subCategorylist || [])
    ];

    const unique = new Map();
    all.forEach(item => {
      if (item?._id) {
        unique.set(item._id, item);
      }
    });

    return Array.from(unique.values());
  }


}
