import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDropdownModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { result } from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { SharedModule } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Orderservice } from 'src/app/demo/shopping services/orderservice';

@Component({
  selector: 'app-orderdetails',
  imports: [
    CommonModule,
    SharedModule,
    ReactiveFormsModule,
    DialogModule,
    NgbDropdownModule,
    PaginatorModule
  ],
  templateUrl: './orderdetails.html',
  styleUrl: './orderdetails.scss'
})
export class Orderdetails implements OnInit {
  isModalOpen = false;
  productId: any;
  data: any;
  expandedIndex: number | null = null;
  freeServiceOpen = true;
  paidServiceOpen = false;

  // orderFlow = [
  //   'INITIATED',
  //   'PENDING',
  //   'ASSIGNED',
  //   'OUTFORDELIVERY',
  //   'SHIPPED'
  // ];

showFullJourney: { [key: number]: boolean } = {};

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    this.loadorderbyid();
  }
  constructor(private fb: FormBuilder, private toastr: ToastrService, private modalService: NgbModal, private orderservice: Orderservice, private globalservice: Globalservice, private route: ActivatedRoute) {

  }

  loadorderbyid() {
    try {
      this.orderservice.getuserorderdetails(this.productId).subscribe({
        next: (result: any) => {
          console.log('.......hiii', result)
          this.data = result?.data[0]
        }
      })
    } catch (error: any) {
      console.log('Excetion error', error)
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

  toggleAccordion(idx: number) {
    this.expandedIndex = this.expandedIndex === idx ? null : idx;
  }
  getTotalServiceAmount(paidservice: any[]) {
    let amount = paidservice.reduce((total: number, eachservice: any) => {
      return total + (eachservice.ProductServiceAmount || 0);
    }, 0);
    if (amount)
      return `₹${amount}`
  }

  openModal() {
    this.isModalOpen = true;
  }
  closeModal() {
    this.isModalOpen = false;
  }



 orderFlow: string[] = ['PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'RETURNED', 'CANCELED'];

getCurrentStatus(product: any): string {
  return product?.OrderStatus?.[product.OrderStatus.length - 1]?.Status;
}

getStatusIndex(status: string): number {
  return this.orderFlow.indexOf(status);
}

getCanceledIndex(product: any): number {
  return product?.OrderStatus?.findIndex((s: any) => s.Status === 'CANCELED');
}

isCanceled(status: string, product: any): boolean {
  const canceledIndex = this.getCanceledIndex(product);
  if (canceledIndex === -1) return false;

  const statusIndex = product.OrderStatus.findIndex((s: any) => s.Status === status);
  return statusIndex <= canceledIndex;
}

isActive(status: string, product: any): boolean {
  const canceledIndex = this.getCanceledIndex(product);
  if (canceledIndex !== -1) return false;

  const currentStatus = this.getCurrentStatus(product);

  if (currentStatus === 'SHIPPED' || currentStatus === 'DELIVERED' || currentStatus === 'RETURNED') {
    return false;
  }

  return status === currentStatus;
}

isCompleted(status: string, product: any): boolean {
  const canceledIndex = this.getCanceledIndex(product);
  const currentStatus = this.getCurrentStatus(product);

  // Canceled → no green
  if (canceledIndex !== -1) return false;

  // If order is RETURNED → green up to SHIPPED
  if (currentStatus === 'RETURNED') {
    console.log('green',currentStatus)
    return this.getStatusIndex(status) <= this.getStatusIndex('SHIPPED'); 
  }

  // Normal flow → green up to and including current status
  return this.getStatusIndex(status) <= this.getStatusIndex(currentStatus);
}




getTimelineStatuses(orderStatus: any[]) {
  const timelines = [];
  let temp: any[] = [];

  orderStatus.forEach(s => {
    temp.push(s);

    // Whenever we hit CANCELED or RETURNED, close this sub-timeline
    if (s.Status === 'CANCELED' || s.Status === 'RETURNED') {
      timelines.push([...temp]); // store copy
      temp = []; // start new sub-timeline
    }
  });

  // Push remaining steps (if any)
  if (temp.length > 0) {
    timelines.push([...temp]);
  }

  return timelines;
}

isReturned(status: string): boolean {
  return status === 'RETURNED' || status === 'RETURN';
}

toggleJourney(idx: number) {
  this.showFullJourney[idx] = !this.showFullJourney[idx];
}

getLatestStatusClass(product: any): string {
  const status = product?.OrderStatus?.[product.OrderStatus.length - 1]?.Status;
   
  switch (status) {
    case 'ASSIGNED':
      return 'ls-placed';

    case 'PENDING':
      return 'ls-processing';

    case 'SHIPPED':
      return 'ls-shipped';

    case 'OUTFORDELIVERY':
      return 'ls-delivered';

    case 'RETURNED':
      return 'ls-returned';

    case 'CANCELED':
      return 'ls-canceled';

    default:
      return 'ls-default';
  }
}

}
