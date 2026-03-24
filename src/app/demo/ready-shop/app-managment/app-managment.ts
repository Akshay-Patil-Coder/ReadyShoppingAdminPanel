import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { AppFunctionallityservice } from '../../shopping services/app-functionallityservice';
import { Globalservice } from 'src/app/core/global_service/globalservice';

@Component({
  selector: 'app-app-managment',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './app-managment.html',
  styleUrl: './app-managment.scss'
})
export class AppManagment implements OnInit {
  displayupadte: boolean = false;
  selectedImage: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  AllFunctionallity: any[] = [];
  FunctionallityForm!: FormGroup;
  editingFunctionallityId: string | null = null;


  @ViewChild('fileInput') fileInput: any;


  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private AppFunctionallityService: AppFunctionallityservice,
    public global: Globalservice
  ) {
    this.FunctionallityForm = this.fb.group({
      FunctionallityName: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadallFunctionallity();
  }


  resetImage() {
    this.fileInput.nativeElement.value = '';
    this.selectedImage = null;
    this.imagePreview = null;
  }

  showupadatemodal() {
    this.displayupadte = true;
    this.editingFunctionallityId = null;
    this.FunctionallityForm.reset();
    this.selectedImage = null;
    this.imagePreview = null;
  }



  closedialog() {
    this.displayupadte = false;
    this.editingFunctionallityId = null;
    this.FunctionallityForm.reset();
    this.resetImage();
    this.selectedImage = null;
    this.imagePreview = null;
  }


  onImageChange(event: any) {
    const file: File | null = event.target.files?.[0] ?? null;

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

    if (!allowedTypes.includes(file.type)) {
      this.toastr.error('Only JPG, JPEG, PNG files are allowed');

      this.selectedImage = null;
      this.imagePreview = null;
      event.target.value = '';
      return;
    }

    this.selectedImage = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result;
    };
    reader.readAsDataURL(file);
  }

  loadallFunctionallity() {
    try {
      this.AppFunctionallityService.getallAppFunctionallity().subscribe({
        next: (res: any) => {
          this.AllFunctionallity = res?.data;
        },
      })

    } catch (error: any) {
      console.log("loadfFunctionSubCatError", error.error.message)
    }
  }


  Save() {
    try {
      if (this.FunctionallityForm.invalid) {
        this.toastr.warning('Please enter app name');
        return;
      }

      const formData = new FormData();
      formData.append(
        'FunctionallityName',
        this.FunctionallityForm.value.FunctionallityName!
      );

      if (this.selectedImage) {
        formData.append('FunctionallityLogo', this.selectedImage);
      }

      this.AppFunctionallityService.addAppFunctionallity(formData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.toastr.success(res.message);
            this.displayupadte = false;
            this.FunctionallityForm.reset();
            this.imagePreview = null;
            this.selectedImage = null;
            this.loadallFunctionallity();
          }
        },
        error: (err: any) => {
          this.toastr.error(err.error?.message || 'Failed to save');
        }
      });

    } catch (error: any) {
      console.log("Exception error:", error)
    }
  }

  onedite(Functionallity: any) {
    this.editingFunctionallityId = Functionallity._id;
    this.FunctionallityForm.patchValue({ FunctionallityName: Functionallity.FunctionallityName });
    this.imagePreview = Functionallity.FunctionallityLogo ? this.global.FunctionallityLogo + Functionallity.FunctionallityLogo : null;
    this.selectedImage = null;
    this.displayupadte = true;
  }


  Update() {
    try {
      if (this.FunctionallityForm.invalid) {
        this.toastr.warning('Please enter app name');
        return;
      }

      const formData = new FormData();
      formData.append('FunctionallityName', this.FunctionallityForm.value.FunctionallityName);

      if (this.selectedImage) {
        formData.append('FunctionallityLogo', this.selectedImage);
      }

      this.AppFunctionallityService.updateAppFunctionallity(this.editingFunctionallityId!, formData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.toastr.success(res.message);
            this.closedialog();
            this.loadallFunctionallity();
          }
        },
        error: (error: any) => {
          this.toastr.error(error.error?.message || 'Failed to update');
        }
      });

    } catch (error: any) {
      console.error('Exception error:', error);
    }
  }


}
