import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Role } from 'src/app/theme/shared/components/_helpers/role';

const routes: Routes = [

  {
    path: '',
    children: [
      {
        path: 'service-category',
        loadComponent: () => import('./service-category/service-category').then(c => c.ServiceCategory)
      },
      {
        path: 'service-provider',
        loadComponent: () => import('./service-provider/service-provider').then(c => c.ServiceProvider)
      },
       {
        path: 'service-product',
        loadComponent: () => import('./service-product/service-product').then(c => c.ServiceProduct)
      },
       {
        path: 'service-product/add-service-product',
        loadComponent: () => import('./service-product/add-service-product/add-service-product').then(c => c.AddServiceProduct)
      },
       {
        path: 'manage-time-slot',
        loadComponent: () => import('./manage-appointments/manage-appointments').then(c => c.ManageAppointments)
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DoorstepServiceRoutingModule { }
