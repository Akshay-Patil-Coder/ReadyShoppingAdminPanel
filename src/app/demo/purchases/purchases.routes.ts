// Angular imports
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// project import
import { Role } from 'src/app/theme/shared/components/_helpers/role';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'vendors',
        loadComponent: () => import('./vendors/vendors').then((c) => c.Vendors),
        data: {
          roles: [Role.Admin, Role.User]
        }
      },
      {
        path: 'vendors-credit',
        loadComponent: () => import('./vendor-credit/vendor-credit').then((c) => c.VendorCredit),
        data: {
          roles: [Role.Admin, Role.User]
        }
      },
      {
        path: 'purchase-orders',
        loadComponent: () => import('./purchase-orders/purchase-orders').then((c) => c.PurchaseOrders),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'purchase-receives',
        loadComponent: () => import('./purchase-receives/purchase-receives').then((c) => c.PurchaseReceives),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'bills',
        loadComponent: () => import('./bills/bills').then((c) => c.Bills),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'payments-made',
        loadComponent: () => import('./payments-made/payments-made').then((c) => c.PaymentsMade),
        data: {
          roles: [Role.Admin]
        }
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PurchasesRoutingModule { }
