import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Appointmentsmanagement } from '../../services-doorstep/appointmentsmanagement';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-appointments-management',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, DialogModule],
  templateUrl: './appointments-management.html',
  styleUrl: './appointments-management.scss'
})
export class AppointmentsManagement implements OnInit {

  companyId: any;
  ServiceProviderId: any;
  ServiceProductId: any;
  routeData: any;
  AllAppointmentsWithDate: any;
  AvailableSlots: any[] = [];
  BookingSlots: any[] = [];
  AvailableBoolean: boolean = false;   // fixed typo + primitive type
  BookingBoolean: boolean = false;     // primitive type
  updateDate: string = '';             // typed properly

  displayDialog: boolean = false;
  selectedOrder: any = null;
  loading: boolean = false;

  @ViewChild('targetSection') targetSection!: ElementRef;

  constructor(
    private activatedRoute: ActivatedRoute,
    private global: Globalservice,
    private toaster: ToastrService,
    private Appointmentsmanagementservice: Appointmentsmanagement,
    private route: Router
  ) {
    this.companyId = this.global.companyId;
    this.ServiceProviderId = this.global.ServiceProviderId;
  }

  ngOnInit(): void {
    // FIX: ServiceProductId must be assigned INSIDE the subscription
    this.activatedRoute.queryParams.subscribe((routeData) => {
      this.routeData = routeData;
      this.ServiceProviderId = this.routeData.ServiceProviderId;
      this.ServiceProductId = this.routeData.product_id;  // moved inside
      this.getAppointments();                              // moved inside
    });
  }

  getAppointments() {
    // FIX: was checking ServiceProductId twice instead of also checking ServiceProviderId
    if (!this.ServiceProductId || !this.ServiceProviderId) {
      return this.toaster.error('Something went wrong — all data is required');
    }

    this.Appointmentsmanagementservice.getAppointments(this.ServiceProductId, this.ServiceProviderId).subscribe({
      next: (result: any) => {
        if (!result) {
          return this.toaster.error('Appointments not found or no slots created');
        }
        console.log(result.data[0].schedule, 'data');
        this.AllAppointmentsWithDate = result.data[0].schedule;
      },
      error: (error: any) => {
        this.toaster.error('Appointments not found or no slots created');
        console.error(error.message, 'appointment fetch');
      }
    });
  }

  getAvailableSlots(appointments: any[], date: string) {
    this.updateDate = date;
    this.BookingBoolean = false;
    this.AvailableSlots = appointments.filter((appt: any) => appt.booked === false);

    if (this.AvailableSlots.length !== 0) {
      this.AvailableBoolean = true;   // fixed typo
      this.scrollToTarget();
    }

    console.log(this.AvailableSlots, 'available');
  }

  getBookedSlots(appointments: any[], date: string) {
    this.updateDate = date;
    this.AvailableBoolean = false;   // fixed typo
    this.BookingSlots = appointments.filter((appt: any) => appt.booked === true);

    if (this.BookingSlots.length !== 0) {
      this.BookingBoolean = true;
      this.scrollToTarget();
    }

    console.log(this.BookingSlots, 'booked');
  }

  makeItBusy(makeItBusyAppointment: any) {
    const TimeSlot = {
      ServiceStartTime: makeItBusyAppointment.ServiceStartTime,
      ServiceEndTime: makeItBusyAppointment.ServiceEndTime,
      date: this.updateDate
    };

    const data = {
      ServiceProviderId: this.ServiceProviderId,
      ServiceProductId: this.ServiceProductId,
      TimeSlot
    };

    this.Appointmentsmanagementservice.updateTimeSlotsBooking('booked', data).subscribe({
      next: (result: any) => {
        if (!result) {
          return this.toaster.error('Failed to update slot');
        }
        this.toaster.success('Successfully updated the slot');
        // FIX: corrected filter logic — remove slot where BOTH times match
        this.AvailableSlots = this.AvailableSlots.filter((slot: any) =>
          !(slot.ServiceStartTime === TimeSlot.ServiceStartTime &&
            slot.ServiceEndTime === TimeSlot.ServiceEndTime)
        );
        this.getAppointments();
      },
      error: (error: any) => {
        this.toaster.error('Failed to update slot');
        console.error(error.message, 'update time slot');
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
        this.getAppointments();
      },
      error: (error: any) => {
        this.toaster.error('Failed to cancel slot');
        console.error(error.message, 'cancel time slot');
      }
    });
  }

  // FIX: now accepts slot so order can be fetched by AppointmentId context
  openOrderDialog(slot: any) {
    this.displayDialog = true;
    this.loading = true;     // FIX: set loading before calling getOrders
    this.getOrders(slot);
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

  closeDialog() {
    this.displayDialog = false;
    this.selectedOrder = null;
  }

  // FIX: extracted scroll into a safe helper with null guard
  private scrollToTarget() {
    if (this.targetSection?.nativeElement) {
      this.targetSection.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  

  
}