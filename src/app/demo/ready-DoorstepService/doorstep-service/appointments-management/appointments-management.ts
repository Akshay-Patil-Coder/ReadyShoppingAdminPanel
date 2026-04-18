import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Appointmentsmanagement } from '../../services-doorstep/appointmentsmanagement';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-appointments-management',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './appointments-management.html',
  styleUrl: './appointments-management.scss'
})
export class AppointmentsManagement implements OnInit {



  companyId: any;
  ServiceProviderId: any;
  ServiceProductId: any;
  routeData: any;
  AllAppointmentsWithDate: any;
  AvailableSlots: any = [];
  BookingSlots: any = [];
  AvailbleBoolean: Boolean = false;
  BookingBoolean: Boolean = false;
  updateDate: any;
  @ViewChild('targetSection') targetSection!: ElementRef;

  constructor(
    private activatedRoute: ActivatedRoute,
    private global: Globalservice,
    private toaster: ToastrService,
    private Appointmentsmanagementservice: Appointmentsmanagement,
    private route: Router
  ) {
    this.companyId = this.global.companyId;
    this.ServiceProviderId = this.global.ServiceProviderId
  }

  ngOnInit(): void {

    this.activatedRoute.queryParams.subscribe((routeData) => {
      this.routeData = routeData;
       this.ServiceProviderId = this.routeData.ServiceProviderId;
    })
    this.ServiceProductId = this.routeData.product_id;
    this.getAppointments()
  }
  getAppointments() {
    try {
      if (!this.ServiceProductId || !this.ServiceProductId) {
        return this.toaster.error('something went wrong must be all data should required')
      }
      this.Appointmentsmanagementservice.getAppointments(this.ServiceProductId, this.ServiceProviderId).subscribe({
        next: (result: any) => {
          if (!result) {
            return this.toaster.error('appointments not found or you was not created slots for it')
          }
          console.log(result.data[0].schedule, 'data')
          this.AllAppointmentsWithDate = result.data[0].schedule;
        },
        error: (error: any) => {
          return this.toaster.error('appointments not found or you was not created slots for it')
        }
      })
    } catch (error: any) {
      this.toaster.error('something went wrong')
      console.log(error.message, 'appoinrtment fetch')
    }
  }
  getAvailableSlots(appointments: any, date: any) {
    this.updateDate = date;
    this.BookingBoolean = false;
    this.AvailableSlots = [];
    this.AvailableSlots = appointments.filter((EachAppointments: any) => {
      return EachAppointments.booked == false
    })
    if (this.AvailableSlots.length !== 0) {
      this.AvailbleBoolean = true;
      this.BookingBoolean = false;
      this.targetSection.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    console.log(this.AvailableSlots, 'available')
  }
  getBookedSlots(appointments: any, date: any) {
    this.updateDate = date;
    this.AvailbleBoolean = false;
    this.BookingSlots = [];
    this.BookingSlots = appointments.filter((EachAppointments: any) => {
      return EachAppointments.booked == true
    })
    if (this.BookingSlots.length !== 0) {
      this.BookingBoolean = true;
      this.AvailbleBoolean = false;
      this.targetSection.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    console.log(this.BookingSlots, 'booked')
  }
  makeItBusy(makeItBusyAppointment: any) {
    let TimeSlot = {
      ServiceStartTime: makeItBusyAppointment.ServiceStartTime,
      ServiceEndTime: makeItBusyAppointment.ServiceEndTime,
      date: this.updateDate
    }
    try {
      let data = {
        ServiceProviderId: this.ServiceProviderId,
        ServiceProductId: this.ServiceProductId,
        TimeSlot: TimeSlot
      }
      this.Appointmentsmanagementservice.updateTimeSlotsBooking('booked', data).subscribe({
        next: (result: any) => {
          if (!result) {
            return this.toaster.error('failed to update slots')
          }
          this.toaster.success('successfully updated the slots')
          this.AvailableSlots = this.AvailableSlots.filter((EachAvailableSlots: any) => {
            return EachAvailableSlots.ServiceStartTime !== TimeSlot.ServiceStartTime && EachAvailableSlots.ServiceEndTime !== TimeSlot.ServiceEndTime
          })
          this.getAppointments()
        },
        error: (error: any) => {
          return this.toaster.error('failed to update slots')
        }
      })
    } catch (error: any) {
      console.log(error.message, 'update time slot')
    }
  }
  cancelAppointment(cancelAppointmentSlot: any) {
    let TimeSlot = {
      ServiceStartTime: cancelAppointmentSlot.ServiceStartTime,
      ServiceEndTime: cancelAppointmentSlot.ServiceEndTime,
      date: this.updateDate
    }
    try {
      let data = {
        ServiceProviderId: this.ServiceProviderId,
        ServiceProductId: this.ServiceProductId,
        TimeSlot: TimeSlot
      }
      this.Appointmentsmanagementservice.updateTimeSlotsBooking('unbooked', data).subscribe({
        next: (result: any) => {
          if (!result) {
            return this.toaster.error('failed to cancel slots')
          }
          this.toaster.success('successfully cancelled the slots')
          this.BookingSlots = this.BookingSlots.filter((EachBookingSlots: any) => {
            return EachBookingSlots.ServiceStartTime !== TimeSlot.ServiceStartTime && EachBookingSlots.ServiceEndTime !== TimeSlot.ServiceEndTime
          })
          this.getAppointments()
        },
        error: (error: any) => {
          return this.toaster.error('failed to cancel slots')
        }
      })
    } catch (error: any) {
      console.log(error.message, 'cancelled time slot')
    }
  }


  
}
