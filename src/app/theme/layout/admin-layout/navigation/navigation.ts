import { DASHBOARD_PATH } from 'src/app/app-config';
import { Role } from 'src/app/theme/shared/components/_helpers/role';



export interface NavigationItem {
  id: string;
  title: string;
  type: 'item' | 'collapse' | 'group';
  translate?: string;
  icon?: string;
  hidden?: boolean;
  url?: string;
  classes?: string;
  groupClasses?: string;
  exactMatch?: boolean;
  external?: boolean;
  target?: boolean;
  breadcrumbs?: boolean;
  children?: NavigationItem[];
  link?: string;
  description?: string;
  path?: string;
  role?: string[];
  disabled?: boolean;
  isMainParent?: boolean; // specify if item is main parent
}

export const NavigationItems: NavigationItem[] = [
  // {
  //   id: 'Dashboard',
  //   title: 'Dashboard',
  //   type: 'group',
  //   classes: 'first-group',
  //   icon: 'icon-navigation',
  //   role: [Role.Admin, Role.User],
  //   children: [
  //     {
  //       id: 'Dashboard',
  //       title: 'Dashboard',
  //       type: 'collapse',
  //       icon: 'dashboard',
  //       groupClasses: 'arrow-edge',
  //       role: [Role.Admin, Role.User],
  //       children: [
  //         {
  //           id: 'default',
  //           title: 'Home',
  //           type: 'item',
  //           url: DASHBOARD_PATH,
  //           breadcrumbs: false,
  //           role: [Role.Admin, Role.User]
  //         },
  //       ]
  //     }
  //   ]
  // },

  // {
  //   id: 'Inventory',
  //   title: 'Inventory',
  //   type: 'group',
  //   classes: 'first-group',
  //   icon: 'icon-navigation',
  //   role: [Role.Admin, Role.User],
  //   children: [
  //     {
  //       id: 'Inventory',
  //       title: 'Inventory',
  //       type: 'collapse',
  //       icon: 'gold',
  //       groupClasses: 'arrow-edge',
  //       role: [Role.Admin, Role.User],
  //       children: [
  //         {
  //           id: 'items',
  //           title: 'Items',
  //           type: 'item',
  //           url: '/inventory/items',
  //           breadcrumbs: false,
  //           role: [Role.Admin, Role.User]
  //         },
  //         {
  //           id: 'item_group',
  //           title: 'Item group',
  //           type: 'item',
  //           url: '/inventory/item-groups',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'composite_item',
  //           title: 'Composite Items',
  //           type: 'item',
  //           url: '/inventory/composite-items',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'price_list',
  //           title: 'Price List',
  //           type: 'item',
  //           url: '/inventory/price-lists',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         }
  //       ]
  //     },
  //   ]
  // },


  // {
  //   id: 'ReadyShop',
  //   title: 'Ready shopping',
  //   type: 'group',
  //   classes: 'first-group',
  //   icon: 'icon-navigation',
  //   role: [Role.Admin, Role.User],
  //   children: [
  //     {
  //       id: 'ReadyShop',
  //       title: 'Ready shopping',
  //       type: 'collapse',
  //       icon: 'gold',
  //       groupClasses: 'arrow-edge',
  //       role: [Role.Admin, Role.User],
  //       children: [
  //         {
  //           id: 'banner',
  //           title: 'Banner',
  //           type: 'item',
  //           url: '/ready-shop/banner',
  //           breadcrumbs: false,
  //           role: [Role.Admin, Role.User]
  //         },
  //         {
  //           id: 'Brand',
  //           title: 'Brand Management',
  //           type: 'item',
  //           url: '/ready-shop/brand-management',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'Variant',
  //           title: 'Variant',
  //           type: 'item',
  //           url: '/ready-shop/variant',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'Trending Products',
  //           title: 'Trending Products ',
  //           type: 'item',
  //           url: '/ready-shop/trending-products',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'Products Service',
  //           title: 'Products Service ',
  //           type: 'item',
  //           url: '/ready-shop/product-service',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'product-category',
  //           title: 'Product Category',
  //           type: 'item',
  //           url: '/ready-shop/product-category',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'product-add',
  //           title: 'Add Product',
  //           type: 'item',
  //           url: '/ready-shop/product-add',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },     
         
  //       ]
  //     },
  //   ]
  // },



  // {
  //   id: 'Admin',
  //   title: 'admin',
  //   type: 'group',
  //   classes: 'first-group',
  //   icon: 'icon-navigation',
  //   role: [Role.Admin, Role.User],
  //   children: [
  //     {
  //       id: 'Admin',
  //       title: 'Admin',
  //       type: 'collapse',
  //       icon: 'gold',
  //       groupClasses: 'arrow-edge',
  //       role: [Role.Admin, Role.User],
  //       children: [
  //         {
  //           id: 'App Managment',
  //           title: 'App-management',
  //           type: 'item',
  //           url: '/ready-shop/company-management',
  //           breadcrumbs: false,
  //           role: [Role.Admin, Role.User]
  //         },
  //         {
  //           id: 'Company Managment',
  //           title: 'company-management',
  //           type: 'item',
  //           url: '/ready-shop/company-management',
  //           breadcrumbs: false,
  //           role: [Role.Admin, Role.User]
  //         },
  //       ]
  //     },
  //   ]
  // },

  // {
  //   id: 'Sales',
  //   title: 'Sales',
  //   type: 'group',
  //   classes: 'first-group',
  //   icon: 'icon-navigation',
  //   role: [Role.Admin, Role.User],
  //   children: [
  //     {
  //       id: 'Sales',
  //       title: 'Sales',
  //       type: 'collapse',
  //       icon: 'gold',
  //       groupClasses: 'arrow-edge',
  //       role: [Role.Admin, Role.User],
  //       children: [
  //         {
  //           id: 'customers',
  //           title: 'Customers',
  //           type: 'item',
  //           url: '/sales/customers',
  //           breadcrumbs: false,
  //           role: [Role.Admin, Role.User]
  //         },
  //         {
  //           id: 'retainer_invoices',
  //           title: 'Retainer Invoices',
  //           type: 'item',
  //           url: '/sales/retainer-invoice',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'sales_orders',
  //           title: 'Sales Orders',
  //           type: 'item',
  //           url: '/sales/sales-orders',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'packages',
  //           title: 'Packages',
  //           type: 'item',
  //           url: '/sales/packages',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'shipments',
  //           title: 'Shipments',
  //           type: 'item',
  //           url: '/sales/shipments',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'delivery_challans',
  //           title: 'Delivery Challans',
  //           type: 'item',
  //           url: '/sales/delivery-challans',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'invoices',
  //           title: 'Invoices',
  //           type: 'item',
  //           url: '/sales/invoices',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'payments_receieved',
  //           title: 'Payment Received',
  //           type: 'item',
  //           url: '/sales/payment-received',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'sales_returns',
  //           title: 'Sales Returns',
  //           type: 'item',
  //           url: '/sales/sales-returns',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'credit_notes',
  //           title: 'Credit Notes',
  //           type: 'item',
  //           url: '/sales/credit-notes',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //       ]
  //     },
  //   ]
  // },

  // {
  //   id: 'purchases',
  //   title: 'Purchases',
  //   type: 'group',
  //   classes: 'first-group',
  //   icon: 'shopping-cart',
  //   role: [Role.Admin, Role.User],
  //   children: [
  //     {
  //       id: 'purchases',
  //       title: 'Purchases',
  //       type: 'collapse',
  //       icon: 'gold',
  //       groupClasses: 'arrow-edge',
  //       role: [Role.Admin, Role.User],
  //       children: [
  //         {
  //           id: 'vendors',
  //           title: 'Vendors',
  //           type: 'item',
  //           url: '/purchases/vendors',
  //           breadcrumbs: false,
  //           role: [Role.Admin, Role.User]
  //         },
  //         {
  //           id: 'purchase_orders',
  //           title: 'Purchase Orders',
  //           type: 'item',
  //           url: '/purchases/purchase-orders',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'purchase_receives',
  //           title: 'Purchase Receives',
  //           type: 'item',
  //           url: '/purchases/purchase-orders',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'bills',
  //           title: 'Bills',
  //           type: 'item',
  //           url: '/purchases/bills',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'payment_made',
  //           title: 'Payment Made',
  //           type: 'item',
  //           url: '/purchases/payments-made',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //         {
  //           id: 'vendors_credits',
  //           title: 'Vendors Credits',
  //           type: 'item',
  //           url: '/purchases/vendors-credit',
  //           breadcrumbs: false,
  //           role: [Role.Admin]
  //         },
  //       ]
  //     },
  //   ]
  // },
]