import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ComNavigationComponent } from './com-navigation.component';

const routes: Routes = [
  {
    path: '',
    component: ComNavigationComponent,
    children: [
      {
        path: '',
        redirectTo: 'components/basic/button',
        pathMatch: 'full'
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ComNavigationRoutingModule {}
