import { Injectable, OnInit } from '@angular/core';
import { result } from 'lodash';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Company } from 'src/app/demo/MasterCompanyServices/company';
import { Role } from 'src/app/theme/shared/components/_helpers/role';
import Swal from 'sweetalert2';
import { firstValueFrom } from 'rxjs';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NavigationService implements OnInit {
  private NavigationItems: any[] = [];
  private UserRole: string = '';
  companyDataAll: any;
  companyData: any;
  companyId: any;
  private navigationSource = new BehaviorSubject<any[]>([]);
  navigation$ = this.navigationSource.asObservable();

  private selectedCompanySource = new BehaviorSubject<any>(null);
  selectedCompany$ = this.selectedCompanySource.asObservable();
  private AdminUrls = [
    {
      id: 'Admin',
      title: 'admin',
      type: 'group',
      classes: 'first-group',
      icon: 'icon-navigation',
      role: [Role.Admin, Role.User],
      children: [
        {
          id: 'Admin',
          title: 'Admin',
          type: 'collapse',
          icon: 'gold',
          groupClasses: 'arrow-edge',
          role: [Role.Admin, Role.User],
          children: [
            {
              id: 'App Managment',
              title: 'App Management',
              type: 'item',
              url: '/ready-shop/app-managment',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
            {
              id: 'Badge Managment',
              title: 'Badge Management',
              type: 'item',
              url: '/ready-shop/badge-managment',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },

            {
              id: 'Company Managment',
              title: 'company-management',
              type: 'item',
              url: '/ready-shop/company-management',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            }
          ]
        },

      ]
    }
  ];


  private companyUrls = [
    {
      id: 'companyprofile',
      title: 'Company Profile',
      type: 'collapse',
      icon: 'lock',
      groupClasses: 'arrow-edge',
      role: [Role.Admin, Role.User],
      children: [

        {
          id: 'companyprofileview',
          title: 'View Company Profile',
          type: 'item',
          url: '/company-profile',
          breadcrumbs: false,
          role: [Role.Admin, Role.User]
        }
      ]
    }
  ];



  private ShoppingUrls = [
    {
      id: 'ReadyShop',
      type: 'group',
      classes: 'first-group',
      icon: 'icon-navigation',
      role: [Role.Admin, Role.User],
      children: [
        {
          id: 'ReadyShop',
          title: 'Ready shopping',
          type: 'collapse',
          icon: 'gold',
          groupClasses: 'arrow-edge',
          role: [Role.Admin, Role.User],
          children: [

            {
              id: 'product-category',
              title: 'Product Category',
              type: 'item',
              url: '/ready-shop/product-category',
              breadcrumbs: false,
              role: [Role.Admin]
            },
            {
              id: 'Brand',
              title: 'Brand Management',
              type: 'item',
              url: '/ready-shop/brand-management',
              breadcrumbs: false,
              role: [Role.Admin]
            },
            {
              id: 'Products Service',
              title: 'Products Service ',
              type: 'item',
              url: '/ready-shop/product-service',
              breadcrumbs: false,
              role: [Role.Admin]
            },
            {
              id: 'Variant',
              title: 'Variant',
              type: 'item',
              url: '/ready-shop/variant',
              breadcrumbs: false,
              role: [Role.Admin]
            },
            {
              id: 'banner',
              title: 'Banner',
              type: 'item',
              url: '/ready-shop/banner',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
            // {
            //   id: 'Trending Products',
            //   title: 'Trending Products ',
            //   type: 'item',
            //   url: '/ready-shop/trending-products',
            //   breadcrumbs: false,
            //   role: [Role.Admin]
            // },
            {
              id: 'product-add',
              title: 'Add Product',
              type: 'item',
              url: '/ready-shop/product-add',
              breadcrumbs: false,
              role: [Role.Admin]
            },
            {
              id: 'csv-add-product',
              title: 'Add CSV Product',
              type: 'item',
              url: '/ready-shop/csv-add-product',
              breadcrumbs: false,
              role: [Role.Admin]
            },
            {
              id: 'order',
              title: 'Order',
              type: 'item',
              url: '/ready-shop/order',
              breadcrumbs: false,
              role: [Role.Admin]
            },
            {
              id: 'product-scraper',
              title: 'Product Scraper',
              type: 'item',
              url: '/ready-shop/product-scraper',
              breadcrumbs: false,
              role: [Role.Admin]
            }
          ],
        },
      ]
    },

    
  ]



  private DoorstepUrls = [
    {
      id: 'DoorstepServiceGroup',
      type: 'group',
      classes: 'first-group',
      icon: 'icon-navigation',
      role: [Role.Admin, Role.User],
      children: [
        {
          id: 'DoorstepService',
          title: 'Doorstep Service',
          type: 'collapse',
          icon: 'gold',
          groupClasses: 'arrow-edge',
          role: [Role.Admin, Role.User],
          children: [
            {
              id: 'service-category',
              title: 'Service Category Managment',
              type: 'item',
              url: '/doorstep-service/service-category',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
            {
              id: 'service-provider',
              title: 'Service Provider Managment',
              type: 'item',
              url: '/doorstep-service/service-provider',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
            {
              id: 'service-product',
              title: 'Service Product Managment',
              type: 'item',
              url: '/doorstep-service/service-product',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
            {
              id: 'service-banner',
              title: 'Service Banner Managment',
              type: 'item',
              url: '/doorstep-service/service-banner',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
            {
              id: 'manage-time-slot',
              title: 'Service Time Slot Managment',
              type: 'item',
              url: '/doorstep-service/manage-time-slot',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
             {
              id: 'service-order-management',
              title: 'Service Order Management',
              type: 'item',
              url: '/doorstep-service/service-order-management',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            }
            // Add more Doorstep items here as needed 
          ]
        }
      ]
    },
    {
      id: 'UserProfile',
      type: 'group',
      classes: 'first-group',
      icon: 'icon-navigation',
      role: [Role.Admin, Role.User],
      children: [
        {
          id: 'UserProfile',
          title: 'User Profile',
          type: 'collapse',
          icon: 'user',
          groupClasses: 'arrow-edge',
          role: [Role.Admin, Role.User],
          children: [
            {
              id: 'AddUser',
              title: 'User List',
              type: 'item',
              url: '/user-list/user-list',
              breadcrumbs: false,
              role: [Role.Admin, Role.User]
            },
          ]
        },
      ]
    },

  ];


  private ServiceProvider = [
    {
      id: 'provider-profile',
      title: 'Service Provider Profile',
      type: 'item',
      url: '/doorstep-service/service-provider-profile',
      breadcrumbs: false,
      role: [Role.Admin, Role.User]
    },
    {
      id: 'manage-appointments',
      title: 'Service Time Slot & Order Management',
      type: 'item',
      url: '/doorstep-service/manage-appointments',
      breadcrumbs: false,
      role: [Role.Admin, Role.User]
    },
    {
      id: 'add-service-provider-product',
      title: 'Add Service Provider Product',
      type: 'item',
      url: '/doorstep-service/add-service-provider-product',
      breadcrumbs: false,
      role: [Role.Admin, Role.User]
    },
     {
      id: 'order',
      title: 'All Order',
      type: 'item',
      url: '/doorstep-service/order',
      breadcrumbs: false,
      role: [Role.Admin, Role.User]
    },
  ]

  constructor(private globalService: Globalservice, private companyservice: Company) { }

  ngOnInit(): void {
  }

  setSelectedCompany(company: any) {
    this.selectedCompanySource.next(company);
  }

  setAdminCompanyAccess(assignvalues: any[]) {

    let menu: any[] = [];
    console.log(this.UserRole, 'userrole')
    // Admin default menu
    if (this.UserRole === 'Admin') {
      menu.push(...this.AdminUrls);
    }
    if (this.UserRole === 'Service Provider') {
      menu.push(...this.ServiceProvider);

    }


    const companyId = localStorage.getItem('companyId');
    if (companyId && this.UserRole !== 'Service Provider') {
      menu.push(...this.companyUrls);
    }

    // Functional access
    if (assignvalues?.length && companyId && this.UserRole !== 'Service Provider') {
      for (let access of assignvalues) {
        const name = (access.FunctionallityName || '').toLowerCase().trim();

        if (name === 'shopping') {
          menu.push(...this.ShoppingUrls);
        }

        if (name === 'door step services') {
          menu.push(...this.DoorstepUrls);
        }

      }
    }

    this.NavigationItems = menu;
    this.navigationSource.next(menu);
  }


  async verifyRoleAndLoadNavigation(): Promise<void> {
    try {
      const result: any = await firstValueFrom(this.globalService.verifyToken());
      this.UserRole = result?.data?.role ?? result?.data?.Role ?? '';

      if (!this.UserRole) return;

      const savedCompanyId = localStorage.getItem('companyId');


      if (this.UserRole === 'Admin' && !savedCompanyId) {
        this.setAdminCompanyAccess([]);
        return;
      }

      if (this.UserRole === 'Admin' && savedCompanyId) {
        await this.restoreCompanyAccess(savedCompanyId);
      }

      if (this.UserRole === 'Company') {
        await this.restoreCompanyAccess(result?.data?.companyId);
      }

      if (this.UserRole === 'Service Provider') {
        await this.restoreCompanyAccess(result?.data?.companyId);
      }

    } catch (err) {
      console.error('Navigation bootstrap error', err);
    }
  }


  async restoreCompanyAccess(companyId: string) {
    const res: any = await firstValueFrom(
      this.companyservice.getadminusersformultiple(companyId)
    );

    const matched = res?.data?.find((d: any) => d.companyId == companyId);
    const assignvalues = matched?.assignvalues ?? [];

    this.setAdminCompanyAccess(assignvalues);
  }



  async getPerticularCompanyAccess(companyId: any): Promise<void> {
    try {
      const result: any = await firstValueFrom(this.companyservice.fetchCompanyData(companyId));

      if (!result?.data) {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Companies not found',
          confirmButtonText: 'OK'
        });
        this.companyData = []; // ensure defined
        return;
      }

      console.log(result.data, 'company data hello');
      this.companyData = result.data;
    } catch (error) {
      console.error('Failed to fetch particular company access:', error);
      try {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Failed to fetch company data!',
          confirmButtonText: 'OK'
        });
      } catch (err) {
        console.error('Error showing Swal:', err);
      }
      // rethrow if caller should handle it, otherwise swallow
      throw error;
    }
  }


  async getAllCompanyAccess(): Promise<void> {
    try {
      const result: any = await firstValueFrom(this.companyservice.fetchAllCompanyData());

      if (!result?.data) {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Companies not found',
          confirmButtonText: 'OK'
        });
        this.companyDataAll = [];
        return;
      }

      console.log(result, 'company data');
      this.companyDataAll = result.data;
    } catch (error) {
      console.error('Failed to fetch all company access:', error);
      try {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Something went wrong!',
          confirmButtonText: 'OK'
        });
      } catch (err) {
        console.error('Error showing Swal:', err);
      }
      throw error;
    }
  }



  async getNavigationAccess(): Promise<any[]> {
    if (!this.NavigationItems.length) {
      await this.verifyRoleAndLoadNavigation();
    }

    return this.NavigationItems;
  }



  // Returns user role after verifying
  async getUserRole(): Promise<string> {
    await this.verifyRoleAndLoadNavigation();
    return this.UserRole;
  }
}
