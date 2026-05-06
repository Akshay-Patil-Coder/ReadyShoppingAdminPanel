import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { DoorstepProviderservice } from '../../services-doorstep/doorstep-providerservice';
import { Categoryservice } from '../../services-doorstep/categoryservice';
import { DoorstepProductservice } from '../../services-doorstep/doorstep-productservice';
import { Appointmentsmanagement } from '../../services-doorstep/appointmentsmanagement';
import { DoorstepTimeSlot } from '../../services-doorstep/doorstep-time-slot';

export interface Product {
  id: number;
  name: string;
  image: string;
  duration: number;
  price: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Vendor {
  name: string;
  email: string;
  phone: string;
  location: string;
  avatar: string;
}

@Component({
  selector: 'app-service-provider-slot-and-order-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './service-provider-slot-and-order-management.html',
  styleUrl: './service-provider-slot-and-order-management.scss'
})
export class ServiceProviderSlotAndOrderManagement implements OnInit {
  
  // ── Image base paths (same pattern as service-provider.ts) ──
  serviceProviderImage: any;
  serviceProductImage: any;

  // ── Provider lists ──
  serviceProviderList: any[] = [];
  filteredProviders: any[] = [];

  // ── Head / Sub categories (same as service-provider.ts) ──
  headServices: any[] = [];
  allsubNewServices: any[] = [];

  // ── Filter state ──
  searchText: string = '';
  searchHeadId: string = '';
  searchSubId: string = '';
  searchCity: string = '';


  selectedProvider: any = null;

  // ── Products inside modal ──
  selectedProviderProducts: any[] = [];
  filteredModalProducts: any[] = [];
  productsLoading: boolean = false;
  productFilter: string = 'all';   // 'all' | 'active' | 'pending'
  productSearch: string = '';



  companyId: string = '';
  providerId: string = '';

  updateDate: any = new Date(); // or ''
  ServiceProviderId: string = '';
  ServiceProductId: string = '';

  AvailableSlots: any[] = [];
  BookingSlots: any[] = [];

  selectedOrder: any = null;
  loading: boolean = false;
  opd_time: any = [null, null];
  daysArr: any = [];
  serviceTime: any;

  constructor(
    private router: Router,
    private toaster: ToastrService,
    private global: Globalservice,
    private productService: DoorstepProductservice,
    private Appointmentsmanagementservice: Appointmentsmanagement,
    private doorsteptimeslot: DoorstepTimeSlot,

  ) {
    this.serviceProviderImage = this.global.serviceProviderImage;
    this.serviceProductImage = this.global.serviceProductImage;
  }



  ngOnInit(): void {
    this.companyId = localStorage.getItem('companyId') || '';
    this.providerId = localStorage.getItem('ServiceProviderId') || '';

    if (this.providerId) {
      this.selectedProvider = { _id: this.providerId };
      this.loadProductsForProvider(this.providerId);
    } else {
      this.toaster.error('Provider not found');
    }
  }



  SubmitTimeSlot() {
    if (!this.opd_time || this.opd_time.length < 2) {
      return this.toaster.error('Please select a valid OPD time range');
    }

    const startDate = new Date(this.opd_time[0]);
    const endDate = new Date(this.opd_time[1]);
    let result = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
      const matchingDay = this.daysArr.find((d: any) => d.Day === dayName && d.isDaySelected);

      if (matchingDay) {
        result.push({
          date: currentDate.toLocaleDateString('en-GB'),
          day: dayName,
          startTime: { ...matchingDay.startTime },
          endTime: { ...matchingDay.endTime }
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (!this.companyId || !this.ServiceProductId || !this.ServiceProviderId || !this.serviceTime || result.length === 0) {
      return this.toaster.error('Please provide all required data');
    }

    const data = {
      companyId: this.companyId,
      ServiceProductId: this.ServiceProductId,
      ServiceProviderId: this.ServiceProviderId,
      ServiceTime: this.serviceTime,
      opd_time: this.opd_time,
      DayTime: result
    };

    this.doorsteptimeslot.addAppointments(data).subscribe({
      next: (result: any) => {
        if (!result) {
          return this.toaster.error('Service slot not created');
        }
        this.toaster.success('Service slots created');
        this.router.navigate(['doorstep-service/manage-time-slot']);
      },
      error: (error: any) => {
        console.error('Error:', error);
        this.toaster.error('Service slot not created');
      }
    });
  }


  getOrders(slot: any) {
    const filters: any = {
      // Pass slot context so the correct order is fetched
      AppointmentId: slot?._id || null
    };

    this.Appointmentsmanagementservice.getServiceOrders(filters).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.success && res.data.length) {
          this.selectedOrder = res.data[0];
        } else {
          this.selectedOrder = null;
          // this.toaster.error('No order found for this slot');
        }
      },
      error: (error: any) => {
        this.loading = false;
        this.toaster.error(error.error.message);
        console.error(error);
      }
    });
  }





  makeItBusy(slot: any, productId: string) {

    const TimeSlot = {
      ServiceStartTime: slot.ServiceStartTime,
      ServiceEndTime: slot.ServiceEndTime,
      date: this.updateDate
    };

    const data = {
      ServiceProviderId: this.providerId,
      ServiceProductId: productId,
      TimeSlot
    };

    this.Appointmentsmanagementservice.updateTimeSlotsBooking('booked', data).subscribe({
      next: () => {
        this.toaster.success('Slot booked');

        this.AvailableSlots = this.AvailableSlots.filter((s: any) =>
          !(s.ServiceStartTime === TimeSlot.ServiceStartTime &&
            s.ServiceEndTime === TimeSlot.ServiceEndTime)
        );
      },
      error: () => {
        this.toaster.error('Failed to update slot');
      }
    });
  }

  cancelAppointment(cancelAppointmentSlot: any) {
    const TimeSlot = {
      ServiceStartTime: cancelAppointmentSlot.ServiceStartTime,
      ServiceEndTime: cancelAppointmentSlot.ServiceEndTime,
      date: this.updateDate
    };

    const data = {
      ServiceProviderId: this.ServiceProviderId,
      ServiceProductId: this.ServiceProductId,
      TimeSlot
    };

    this.Appointmentsmanagementservice.updateTimeSlotsBooking('unbooked', data).subscribe({
      next: (result: any) => {
        if (!result) {
          return this.toaster.error('Failed to cancel slot');
        }
        this.toaster.success('Successfully cancelled the slot');
        // FIX: corrected filter logic — remove slot where BOTH times match
        this.BookingSlots = this.BookingSlots.filter((slot: any) =>
          !(slot.ServiceStartTime === TimeSlot.ServiceStartTime &&
            slot.ServiceEndTime === TimeSlot.ServiceEndTime)
        );
      },
      error: (error: any) => {
        this.toaster.error('Failed to cancel slot');
        console.error(error.message, 'cancel time slot');
      }
    });
  }


  loadProductsForProvider(providerId: string): void {
    this.productsLoading = true;
    this.selectedProviderProducts = [];
    this.filteredModalProducts = [];
    try {
      this.productService.getserviceProductByProviderId(providerId).subscribe({
        next: (result: any) => {
          if (!result) {
            this.toaster.error('Products not found');
            this.productsLoading = false;
            return;
          }
          this.selectedProviderProducts = result.data || [];
          this.productsLoading = false;
          this.applyModalFilters();
        },
        error: () => {
          this.toaster.error('Products not found');
          this.productsLoading = false;
        }
      });
    } catch (error: any) {
      console.error(error.message);
      this.productsLoading = false;
    }
  }

  setProductFilter(filter: string): void {
    this.productFilter = filter;
    this.applyModalFilters();
  }


  filterModalProducts(): void {
    this.applyModalFilters();
  }

  applyModalFilters(): void {
    const query = this.productSearch?.toLowerCase().trim();
    this.filteredModalProducts = this.selectedProviderProducts.filter(product => {
      const matchStatus =
        this.productFilter === 'all' ||
        (this.productFilter === 'active' && product.isActive) ||
        (this.productFilter === 'pending' && !product.isActive);

      const matchSearch = !query || product.ServiceName?.toLowerCase().includes(query);

      return matchStatus && matchSearch;
    });
  }


  manageAppointments(productId: string): void {
    try {
      this.router.navigate(
        ['doorstep-service/appointments-management'],
        { queryParams: { product_id: productId, ServiceProviderId: this.selectedProvider?._id } }
      );
    } catch (error) {
      console.error(error);
    }
  }

  /** Navigate to manage-time-slot page for a product */
  manageTimeSlot(productId: string, serviceTime: string, ServiceProviderId: string): void {
    try {
      this.router.navigate(
        ['doorstep-service/time-slot-managment'],
        { queryParams: { product_id: productId, serviceTime, ServiceProviderId: ServiceProviderId } }
      );
    } catch (error) {
      console.error(error);
    }
  }
}