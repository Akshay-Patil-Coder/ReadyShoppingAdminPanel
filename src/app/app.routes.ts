// Angular Imports
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

// project import
import { AdminLayout } from './theme/layout/admin-layout/admin-layout.component';
import { GuestLayouts } from './theme/layout/guest-layout/guest-layout.component';
import { AuthGuardChild } from './theme/shared/components/_helpers/auth.guard';
import { Role } from './theme/shared/components/_helpers/role';
import { roleGuard } from './core/guard/role-guard';

const routes: Routes = [
  {
    path: '',
    component: GuestLayouts,
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      },
      {
        path: '',
        loadComponent: () => import('./demo/pages/landing/landing.component').then((c) => c.LandingComponent)
      },
      {
        path: 'login',
        loadComponent: () => import('./demo/pages/authentication/auth-login/auth-login.component').then((c) => c.AuthLoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./demo/pages/authentication/auth-register/auth-register.component').then((c) => c.AuthRegisterComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./demo/pages/authentication/forgot-password/forgot-password.component').then((c) => c.ForgotPasswordComponent)
      },
      {
        path: 'maintenance',

        loadChildren: () => import('./demo/pages/maintenance/maintenance.module').then((m) => m.MaintenanceModule),

      }
    ]
  },
  {
    path: '',
    component: AdminLayout,
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./demo/dashboard/dashboard.module').then((m) => m.DashboardModule),
      },
      {
        path: 'ready-shop',
        canActivate: [roleGuard],
        data: { permission: 'shopping' },
        loadChildren: () => import('./demo/ready-shop/ready-shop-module').then((m) => m.ReadyShopModule),
      },

      {
        path: 'doorstep-service',
        canActivate: [roleGuard],
        data: { permission: 'door step services' },
        loadChildren: () =>
         import('./demo/ready-DoorstepService/doorstep-service/doorstep-service-module')
            .then(m => m.DoorstepServiceModule)
      },

      {
        path: 'user-list',
        loadChildren: () => import('./demo/user-list/add-user-routing-module').then(m => m.AddUserRoutingModule),
      },


      {
        path: 'company-profile',
        canActivate: [roleGuard],
        data: { permission: 'company' },
        loadComponent: () => import('./Profile/companyprofile/companyprofile').then(m => m.Companyprofile)
      },
    ]
  },


  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./demo/pages/maintenance/unauthorize-error/unauthorize-error.component').then((c) => c.UnauthorizeErrorComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./demo/pages/maintenance/error/error.component').then((c) => c.ErrorComponent)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
