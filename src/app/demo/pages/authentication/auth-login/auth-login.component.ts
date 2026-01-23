// Angular import
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// project import
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { AuthenticationService } from 'src/app/theme/shared/service/authentication.service';
import Swal from 'sweetalert2';
import { ToastrService } from 'ngx-toastr';
import { Loginservice } from 'src/app/demo/MasterCompanyServices/loginservice';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Company } from 'src/app/demo/MasterCompanyServices/company';




@Component({
  selector: 'app-auth-login',
  imports: [CommonModule, RouterModule, SharedModule, ReactiveFormsModule],
  templateUrl: './auth-login.component.html',
  styleUrls: ['./auth-login.component.scss']
})
export class AuthLoginComponent implements OnInit {
  authenticationService = inject(AuthenticationService);

  // public method
  showPassword: boolean = false;

  loginForm!: FormGroup;
  loginUser: string[] = ['Admin', 'Service Provider', 'Company'];


  error = '';

  // constructor
  constructor(private fb: FormBuilder, private toastr: ToastrService, private loginservice: Loginservice, private globalservice: Globalservice, private companyservice: Company, private route: Router,) {


    this.loginForm = this.fb.group({
      Email: ['', [Validators.required

      ]],
      Password: ['', [Validators.required, Validators.minLength(6)]],
      userRole: ['', Validators.required],


    });
  }

  ngOnInit() {
    localStorage.clear()

  }


  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // RoleLogin() {
  //   if (!this.loginForm.valid) {
  //     return Swal.fire({
  //       icon: 'error',
  //       title: 'Required!',
  //       text: 'Please provide all fields or select a role',
  //       confirmButtonColor: 'hsl(218, 71%, 53%)'
  //     });
  //   }


  //   try {
  //     const userRole = this.loginForm.get('userRole')?.value;
  //     let loginMethod;

  //     if (userRole == 'Admin') {
  //       loginMethod = this.loginservice.AdminLogin(this.loginForm.value);
  //     }
  //     else if (userRole == 'Company') {
  //       loginMethod = this.loginservice.CompanyLogin(this.loginForm.value);
  //     }
  //     else if (userRole == 'Service Provider') {
  //       loginMethod = this.loginservice.ServiceProviderLogin(this.loginForm.value);
  //     }
  //     else {
  //       return Swal.fire({
  //         icon: 'error',
  //         title: 'Invalid Role',
  //         text: 'Invalid user role selected',
  //         confirmButtonColor: '#d33'
  //       });
  //     }

  //     loginMethod.subscribe({
  //       next: (data: any) => {
  //         if (!data) {
  //           return Swal.fire({
  //             icon: 'error',
  //             title: 'Login Failed',
  //             text: 'User not found or username/password is wrong',
  //             confirmButtonColor: '#d33'
  //           });
  //         }
  //         Swal.fire({
  //           icon: 'success',
  //           title: 'Login Successful',
  //           text: `${userRole} login successfully`,
  //           confirmButtonColor: '#3085d6'
  //         });

  //         localStorage.setItem('access_token', data.token);
  //       },
  //     })

  //     this.globalservice.getDataOfUser()
  //     this.globalservice.token = localStorage.getItem('access_token');
  //     setTimeout(() => {
  //       this.globalservice.assignCompanyIdValues();
  //       this.globalservice.assignServiceProviderIdValues();
  //       this.companyservice.fetchCompanyAccess(this.globalservice.companyId);
  //       let redirectPath = '/';

  //       if (userRole === 'Admin') {
  //         redirectPath = '/ready-shop/company-management';
  //       }
  //       else if (userRole === 'Company') {
  //         redirectPath = '/company-profile';
  //       }
  //       else if (userRole === 'Service Provider') {
  //         redirectPath = '/master-service-products/time-slot-managment';
  //       }
  //       localStorage.setItem('forceReload', 'true');

  //       this.route.navigateByUrl(redirectPath);

  //     }, 500);


  //   } catch (error: any) {
  //     console.log('Login error:', error.message);

  //   }
  // }


  RoleLogin() {
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();

      const emailCtrl = this.loginForm.get('Email');
      const passCtrl = this.loginForm.get('Password');
      const roleCtrl = this.loginForm.get('userRole');

      if (roleCtrl?.errors?.['required']) {
        this.toastr.error('Please select a user role', 'Validation Error');
        return;
      }

      if (emailCtrl?.errors?.['required']) {
        this.toastr.error('Email is required', 'Validation Error');
        return;
      }

      if (passCtrl?.errors?.['required']) {
        this.toastr.error('Password is required', 'Validation Error');
        return;
      }


    }

    try {
      const userRole = this.loginForm.get('userRole')?.value;
      let loginMethod;

      if (userRole == 'Admin') {
        loginMethod = this.loginservice.AdminLogin(this.loginForm.value);
      }
      else if (userRole == 'Company') {
        loginMethod = this.loginservice.CompanyLogin(this.loginForm.value);
      }
      else if (userRole == 'Service Provider') {
        loginMethod = this.loginservice.ServiceProviderLogin(this.loginForm.value);
      }
      else {
        this.toastr.error('Invalid user role selected', 'Validation Error');
        return;
      }

      loginMethod.subscribe({
        next: (data: any) => {
          if (!data) {
            this.toastr.error('User not found or username/password is wrong', 'Login Failed');
            return;
          }

          this.toastr.success(`${userRole} login successfully`, 'Login Successful');
          localStorage.setItem('access_token', data.token);

          this.globalservice.getDataOfUser();
          this.globalservice.token = localStorage.getItem('access_token');

          setTimeout(() => {
            this.globalservice.assignCompanyIdValues();
            this.globalservice.assignServiceProviderIdValues();
            this.companyservice.fetchCompanyAccess(this.globalservice.companyId);

            let redirectPath = '/';
            if (userRole === 'Admin') redirectPath = '/ready-shop/company-management';
            else if (userRole === 'Company') redirectPath = '/company-profile';
            else if (userRole === 'Service Provider') redirectPath = '/master-service-products/time-slot-managment';

            localStorage.setItem('forceReload', 'true');
            this.route.navigateByUrl(redirectPath);
          }, 500);
        },
        error: (error: any) => {
          this.toastr.error(error.error.message);
          console.error('Login error:', error);
        }
      });

    } catch (error: any) {
      console.log('Login error:', error.message);
      this.toastr.error('Unexpected error occurred', 'Error');
    }
  }


}
