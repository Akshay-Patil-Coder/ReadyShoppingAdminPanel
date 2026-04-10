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
        loadComponent: () => import('./service-provider/service-provider').then(c => c.ServiceProvider),
        children: [
          {
            path: 'add-service-provider',
            loadComponent: () => import('./service-provider/add-service-provider/add-service-provider').then(c => c.AddServiceProvider)
          }
        ]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DoorstepServiceRoutingModule { }
