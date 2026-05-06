import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { roleGuard } from 'src/app/core/guard/role-guard';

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
        path: 'service-banner',
        loadComponent: () => import('./service-banner/service-banner').then(c => c.ServiceBanner)
      },
      {
        path: 'time-slot-managment',
        loadComponent: () => import('./manage-time-slot/manage-time-slot').then(c => c.ManageTimeSlot)
      },
      {
        path: 'appointments-management',
        loadComponent: () => import('./appointments-management/appointments-management').then(c => c.AppointmentsManagement)
      },
      {
        path: 'manage-time-slot',
        loadComponent: () => import('./manage-appointments/manage-appointments').then(c => c.ManageAppointments)
      },
      {
        path: 'manage-appointments',
        loadComponent: () => import('./service-provider-slot-and-order-management/service-provider-slot-and-order-management').then(c => c.ServiceProviderSlotAndOrderManagement)
      },
      {
        path: 'service-provider-profile',
        loadComponent: () => import('./service-provider-profile/service-provider-profile').then(c => c.ServiceProviderProfile)
      },
      {
        path: 'add-service-provider-product',
        loadComponent: () => import('./add-service-provider-product/add-service-provider-product').then(c => c.AddServiceProviderProduct)
      },
      {
        path: 'order',
        loadComponent: () => import('./order/order').then(c => c.Order)
      },
      {
        path: 'order/:providerId',
        loadComponent: () => import('./order/order').then(c => c.Order)
      },
      {
        path: 'service-order-management',
        loadComponent: () => import('./service-order-management/service-order-management').then(c => c.ServiceOrderManagement)
      }


    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DoorstepServiceRoutingModule { }
