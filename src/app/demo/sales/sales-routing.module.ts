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
        path: 'credit-notes',
        loadComponent: () => import('./credit-notes/credit-notes').then((c) => c.CreditNotes),
        data: {
          roles: [Role.Admin, Role.User]
        }
      },
      {
        path: 'customers',
        loadComponent: () => import('./customers/customers').then((c) => c.Customers),
        data: {
          roles: [Role.Admin, Role.User]
        }
      },
      {
        path: 'delivery-challans',
        loadComponent: () => import('./delivery-challans/delivery-challans').then((c) => c.DeliveryChallans),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'invoices',
        loadComponent: () => import('./invoices/invoices').then((c) => c.Invoices),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'packages',
        loadComponent: () => import('./packages/packages').then((c) => c.Packages),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'payment-received',
        loadComponent: () => import('./payments-received/payments-received').then((c) => c.PaymentsReceived),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'retainer-invoice',
        loadComponent: () => import('./retainer-invoice/retainer-invoice').then((c) => c.RetainerInvoice),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'sales-orders',
        loadComponent: () => import('./sales-order/sales-order').then((c) => c.SalesOrder),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'sales-returns',
        loadComponent: () => import('./sales-returns/sales-returns').then((c) => c.SalesReturns),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'shipments',
        loadComponent: () => import('./shipments/shipments').then((c) => c.Shipments),
        data: {
          roles: [Role.Admin]
        }
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SalesRoutingModule { }
