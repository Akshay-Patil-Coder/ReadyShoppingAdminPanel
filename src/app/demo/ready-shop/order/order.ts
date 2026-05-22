import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NgbDropdownModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { Orderservice } from '../../shopping services/orderservice';
import { result } from 'lodash';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Router } from '@angular/router';

@Component({
  selector: 'app-order',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './order.html',
  styleUrl: './order.scss'
})
export class Order implements OnInit {

  orders1: any[] = [];
  loading: boolean = false;

  ngOnInit(): void {
    this.getproductId();
  }

  constructor(private fb: FormBuilder, private toastr: ToastrService, private modalService: NgbModal, private orderservice: Orderservice, private globalservice: Globalservice, private router: Router) {

  }

  getStatusClass(status: string) {
    switch (status?.toUpperCase()) {
      case 'SUCCESS':
        return 'status-success';
      case 'DELIVERED':
        return 'status-delivered';
      case 'PENDING':
        return 'status-pending';
      case 'CANCELLED':
        return 'status-cancelled';
      case 'SHIPPED':
        return 'status-shipped';
      case 'FAILED':
        return 'status-failed';
      default:
        return 'status-default';
    }
  }

  getImageUrl(fileName: string): string {
    try {
      return `${this.globalservice.baseUrl}/ProductImage/${fileName}`;
    } catch (err) {
      console.error('❌ getImageUrl failed:', err);
      return '';
    }
  }

  // getproductId() {
  //   try {
  //     this.loading = true;
  //     this.orderservice.getOrders().subscribe({
  //       next: (result: any) => {
  //         console.log("This is the getAll order:", result);
  //         this.orders1 = result?.data || [];
  //         this.loading = false;
  //       }
  //     });
  //   } catch (error: any) {
  //     console.log('Exception error', error)
  //      this.loading = false;
  //   }
  // }

  getproductId() {
    try {
      this.loading = true;

      this.orderservice.getOrders().subscribe({
        next: (result: any) => {
          this.orders1 = result?.data || [];
          this.loading = false;
        },
        error: (err) => {
          if (err?.error?.message === 'Orders Not Found') {
            this.orders1 = [];
          } else {
           console.error('Failed to load orders');
          }

          this.loading = false;
        }
      });
    } catch (error:any) {
        console.error(error.error.message);
    }
  }


  gotoProduct(product: any) {
    this.router.navigate(['ready-shop/orderdetails', product._id])
  }

getGatewayClass(gateway: string) {
  switch (gateway?.toUpperCase()) {
    case 'COD':
    case 'CASH ON DELIVERY':
      return 'gateway-cod';
    case 'PAYTM':
      return 'gateway-paytm';
    default:
      return 'gateway-default';
  }
}

}
