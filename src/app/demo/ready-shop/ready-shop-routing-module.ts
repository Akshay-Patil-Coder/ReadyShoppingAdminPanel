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
        path: 'banner',
        loadComponent: () => import('./banner/banner').then((c) => c.Banner),
        data: {
          roles: [Role.Admin, Role.User]
        }
      },
      {
        path: 'brand-management',
        loadComponent: () => import('./brand-management/brand-management').then((c) => c.BrandManagement)
      },
      {
        path: 'brand-management/add-brand-master',
        loadComponent: () => import('./brand-management/add-brandmaster/add-brandmaster').then((c) => c.AddBrandmaster)
      },
      {
        path: 'variant',
        loadComponent: () => import('./variant/variant').then((c) => c.Variant)
      },
      {
        path: 'trending-products',
        loadComponent: () => import('./trending/trending').then((c) => c.Trending)
      },
      {
        path: 'product-service',
        loadComponent: () => import('./productservice/productservice').then((c) => c.ProductserviceComponent)
      },
      {
        path: 'product-category',
        loadComponent: () => import('./product-category/product-category').then((c) => c.ProductCategory)
      },
      {
        path: 'company-management',
        loadComponent: () => import('./companymanagement/companymanagement').then((c) => c.Companymanagement)
      },
      {
        path: 'app-managment',
        loadComponent: () => import('./app-managment/app-managment').then((c) => c.AppManagment)
      },
      {
        path: 'badge-managment',
        loadComponent: () => import('./badge-managment/badge-managment').then((c) => c.BadgeManagment)
      },
      {
        path: 'product-add',
        loadComponent: () => import('./productadd/productadd').then((c) => c.Productadd)
      },
      {
        path: 'product-add/add-product',
        loadComponent: () => import('./productadd/add-product/add-product').then((c) => c.AddProduct)
      },
      {
        path: 'product-add/edit-product',
        loadComponent: () => import('./productadd/edit-product/edit-product').then((c) => c.EditProduct)
      },

      {
        path: 'order',
        loadComponent: () => import('./order/order').then((c) => c.Order)
      },
      {
        path: 'orderdetails/:id',
        loadComponent: () => import('./order/orderdetails/orderdetails').then((c) => c.Orderdetails)
      },

      {
        path: 'csv-add-product',
        loadComponent: () => import('./csv-add-product/csv-add-product').then((c) => c.CSVAddProduct)
      },
      {
        path: 'csv-product-list',
        loadComponent: () => import('./csv-add-product/csv-product-list/csv-product-list').then((c) => c.CsvProductList)
      },

       {
        path: 'product-scraper',
        loadComponent: () => import('./product-scraper/product-scraper').then((c) => c.ProductScraper)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReadyShopRoutingModule { }
