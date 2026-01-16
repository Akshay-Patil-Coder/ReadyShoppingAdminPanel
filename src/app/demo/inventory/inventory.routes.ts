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
        path: 'items',
        loadComponent: () => import('./items/items').then((c) => c.Items),
        data: {
          roles: [Role.Admin, Role.User]
        }
      },
      {
        path: 'item-groups',
        loadComponent: () => import('./items-group/items-group').then((c) => c.ItemsGroup),
        data: {
          roles: [Role.Admin, Role.User]
        }
      },
      {
        path: 'composite-items',
        loadComponent: () => import('./composite-items/composite-items').then((c) => c.CompositeItems),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'inventory-adjustments',
        loadComponent: () => import('./inventory-adjustment/inventory-adjustment').then((c) => c.InventoryAdjustment),
        data: {
          roles: [Role.Admin]
        }
      },
      {
        path: 'price-lists',
        loadComponent: () => import('./pricelist/pricelist').then((c) => c.Pricelist),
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
export class InventoryRoutingModule { }
