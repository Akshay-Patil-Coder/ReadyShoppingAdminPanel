import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { Appointmentsmanagement } from '../../services-doorstep/appointmentsmanagement';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import Swal from 'sweetalert2';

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
  AvailableBoolean: boolean = false;
  BookingBoolean: boolean = false;
  updateDate: string = '';

  displayDialog: boolean = false;
  selectedOrder: any = null;
  loading: boolean = false;

  showCancelActionsIndex: number | null = null;

  resendCountdown: number = 0;
  resendInterval: any;
  canResendOtp: boolean = true;

  otp1: string = '';
  otp2: string = '';
  otp3: string = '';
  otp4: string = '';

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
    this.activatedRoute.queryParams.subscribe((routeData) => {
      this.routeData = routeData;
      this.ServiceProviderId = this.routeData.ServiceProviderId;
      this.ServiceProductId = this.routeData.product_id;
      this.getAppointments();
    });
  }

  // ─── APPOINTMENTS ────────────────────────────────────────────────────────────

  getAppointments() {
    if (!this.ServiceProductId || !this.ServiceProviderId) {
      return this.toaster.error('Something went wrong — all data is required');
    }

    this.Appointmentsmanagementservice
      .getAppointments(this.ServiceProductId, this.ServiceProviderId)
      .subscribe({
        next: (result: any) => {
          if (!result) {
            return this.toaster.error('Appointments not found or no slots created');
          }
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
      this.AvailableBoolean = true;
      this.scrollToTarget();
    }
  }

  getBookedSlots(appointments: any[], date: string) {
    this.updateDate = date;
    this.AvailableBoolean = false;
    this.BookingSlots = appointments.filter((appt: any) => appt.booked === true);
    if (this.BookingSlots.length !== 0) {
      this.BookingBoolean = true;
      this.scrollToTarget();
    }
  }

  // ─── HELPER: resolve IDs ─────────────────────────────────────────────────────
  //
  // Priority:
  //   1. service.ServiceData.ProviderInfo / ServiceInfo (populated from order)
  //   2. selectedOrder top-level fields
  //   3. route-level params (always available from ngOnInit — safest fallback)
  //
  private resolveIds(service?: any): { serviceProviderId: string; serviceProductId: string } {
    const serviceProviderId =
      service?.ServiceData?.ProviderInfo?.ServiceProviderId ||
      service?.ServiceData?.ProviderInfo?._id ||
      this.selectedOrder?.ServiceProviderId?._id ||
      this.selectedOrder?.ServiceProviderId ||
      this.ServiceProviderId;   // ✅ route param — always set

    const serviceProductId =
      service?.ServiceData?.ServiceInfo?.ServiceProductId ||
      service?.ServiceData?.ServiceInfo?._id ||
      service?.ServiceData?.ServiceProductId?._id ||
      service?.ServiceData?.ServiceProductId ||
      this.selectedOrder?.ServiceProductId?._id ||
      this.selectedOrder?.ServiceProductId ||
      this.ServiceProductId;   // ✅ route param — always set

    return { serviceProviderId, serviceProductId };
  }

  // ─── MAKE IT BUSY (Available Slots list) ─────────────────────────────────────

  makeItBusy(slot: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to mark this slot as busy?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Make Busy',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (!result.isConfirmed) return;

      const data = {
        ServiceProviderId: this.ServiceProviderId,
        ServiceProductId: this.ServiceProductId,
        TimeSlot: {
          ServiceStartTime: slot.ServiceStartTime,
          ServiceEndTime: slot.ServiceEndTime,
          date: this.updateDate
        }
      };

      this.Appointmentsmanagementservice
        .updateTimeSlotsBooking('booked', data)
        .subscribe({
          next: () => {
            Swal.fire({ icon: 'success', title: 'Success', text: 'Slot marked as busy successfully' });
            this.AvailableSlots = this.AvailableSlots.filter(
              (s: any) => !(s.ServiceStartTime === slot.ServiceStartTime && s.ServiceEndTime === slot.ServiceEndTime)
            );
            this.getAppointments();
          },
          error: (err: any) => {
            Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Failed to update slot' });
          }
        });
    });
  }

  // ─── CANCEL APPOINTMENT (Booked Slots list) ───────────────────────────────────
  // 'booked' keeps slot blocked; backend auto-cancels the linked order.

  cancelAppointment(slot: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to cancel this booking?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel Booking',
      cancelButtonText: 'No'
    }).then((result) => {
      if (!result.isConfirmed) return;

      const data = {
        ServiceProviderId: this.ServiceProviderId,
        ServiceProductId: this.ServiceProductId,
        TimeSlot: {
          ServiceStartTime: slot.ServiceStartTime,
          ServiceEndTime: slot.ServiceEndTime,
          date: this.updateDate
        }
      };

      this.Appointmentsmanagementservice
        .updateTimeSlotsBooking('booked', data)   // ✅ blocks slot + backend cancels order
        .subscribe({
          next: () => {
            Swal.fire({ icon: 'success', title: 'Success', text: 'Booking cancelled successfully' });
            this.BookingSlots = this.BookingSlots.filter(
              (s: any) => !(s.ServiceStartTime === slot.ServiceStartTime && s.ServiceEndTime === slot.ServiceEndTime)
            );
            this.getAppointments();
          },
          error: (err: any) => {
            Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Failed to cancel slot' });
          }
        });
    });
  }

  // ─── DIALOG ──────────────────────────────────────────────────────────────────

  openOrderDialog(slot: any) {
    this.displayDialog = true;
    this.loading = true;
    this.selectedOrder = null;
    this.showCancelActionsIndex = null;
    this.getOrders(slot);
  }

  getOrders(slot: any) {
    console.log('SLOT =>', slot);
    const filters: any = { AppointmentId: slot?._id || null };

    this.Appointmentsmanagementservice.getServiceOrders(filters).subscribe({
      next: (res: any) => {
        console.log('GET ORDERS RESPONSE =>', res);
        this.loading = false;
        this.selectedOrder = res.success && res.data?.length ? res.data[0] : null;
        console.log('SELECTED ORDER =>', this.selectedOrder);
      },
      error: (error: any) => {
        this.loading = false;
        this.toaster.error(error?.error?.message || 'Failed to load order');
        console.error(error);
      }
    });
  }

  closeDialog() {
    this.displayDialog = false;
    this.selectedOrder = null;
    this.showCancelActionsIndex = null;
  }

  // ─── CANCEL SERVICE (dialog → "Cancelled Order" button) ──────────────────────
  //
  // Root cause of the original bug:
  //   selectedOrder was null because getOrders() returned [] (AppointmentId filter
  //   not matching on backend), so IDs were undefined.
  //
  // Fix:
  //   Use route-level ServiceProviderId + ServiceProductId as primary source.
  //   They are ALWAYS available from ngOnInit queryParams.
  //   Backend 'booked' operation handles order cancellation automatically —
  //   no separate updateServiceStatus call is needed.

  cancelService(service: any) {

    Swal.fire({
      title: 'Cancel Order?',
      text: 'This will cancel the order and release the appointment slot.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'No'
    }).then((result) => {

      if (!result.isConfirmed) return;

      const appointmentInfo = service?.ServiceData?.AppointmentInfo;

      if (!appointmentInfo) {

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Appointment info not found in service data'
        });

        return;
      }

      // ✅ Resolve IDs
      const { serviceProviderId, serviceProductId } = this.resolveIds(service);

      const data = {
        ServiceProviderId: serviceProviderId,
        ServiceProductId: serviceProductId,

        TimeSlot: {
          date: appointmentInfo?.Date,
          ServiceStartTime: appointmentInfo?.StartTime,
          ServiceEndTime: appointmentInfo?.EndTime
        }
      };

      console.log('cancelService DATA =>', data);

      // ✅ Validate
      const missing = [
        !data.ServiceProviderId && 'ServiceProviderId',
        !data.ServiceProductId && 'ServiceProductId',
        !data.TimeSlot.date && 'Date',
        !data.TimeSlot.ServiceStartTime && 'StartTime',
        !data.TimeSlot.ServiceEndTime && 'EndTime',
      ].filter(Boolean);

      if (missing.length) {

        Swal.fire({
          icon: 'error',
          title: 'Missing Data',
          text: `Missing: ${missing.join(', ')}`
        });

        return;
      }

      // ✅ Loader
      Swal.fire({
        title: 'Cancelling...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      // ✅ UNBOOK SLOT
      this.Appointmentsmanagementservice
        .updateTimeSlotsBooking('unbooked', data)

        .subscribe({

          next: (res: any) => {

            Swal.fire({
              icon: 'success',
              title: 'Cancelled',
              text: res?.message || 'Order cancelled and slot released'
            });

            // ✅ Update UI instantly
            if (!service.OrderStatus) {
              service.OrderStatus = [];
            }

            service.OrderStatus.push({
              Status: 'CANCELLED',
              StatusAt: new Date()
            });

            this.showCancelActionsIndex = null;

            this.getAppointments();
          },

          error: (err: any) => {

            Swal.fire({
              icon: 'error',
              title: 'Failed',
              text: err?.error?.message || 'Failed to cancel order'
            });

            console.error(err);
          }

        });

    });

  }



  makeItBusys(appointmentInfo: any, service: any) {
    Swal.fire({
      title: 'Make Slot Busy?',
      text: 'This will cancel the order and mark the slot as busy.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Make Busy',
      cancelButtonText: 'No'
    }).then((result) => {
      if (!result.isConfirmed) return;

      if (!appointmentInfo) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Appointment info missing' });
        return;
      }

      // ✅ resolveIds() falls back to route params — works even if selectedOrder is null
      const { serviceProviderId, serviceProductId } = this.resolveIds(service);

      const data = {
        ServiceProviderId: serviceProviderId,
        ServiceProductId: serviceProductId,
        TimeSlot: {
          date: appointmentInfo?.Date,                  // ✅ fixed field name
          ServiceStartTime: appointmentInfo?.StartTime,  // ✅ fixed field name
          ServiceEndTime: appointmentInfo?.EndTime        // ✅ fixed field name
        }
      };

      console.log('makeItBusys DATA =>', data);

      const missing = [
        !data.ServiceProviderId && 'ServiceProviderId',
        !data.ServiceProductId && 'ServiceProductId',
        !data.TimeSlot.date && 'Date',
        !data.TimeSlot.ServiceStartTime && 'StartTime',
        !data.TimeSlot.ServiceEndTime && 'EndTime',
      ].filter(Boolean);

      if (missing.length) {
        Swal.fire({ icon: 'error', title: 'Missing Data', text: `Missing: ${missing.join(', ')}` });
        return;
      }

      Swal.fire({ title: 'Updating Slot...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

      // ✅ Single call — backend cancelLinkedOrdersAndCart() auto-cancels order
      this.Appointmentsmanagementservice
        .updateTimeSlotsBooking('booked', data)
        .subscribe({
          next: (res: any) => {
            Swal.fire({ icon: 'success', title: 'Success', text: 'Slot marked busy and order cancelled' });
            if (!service.OrderStatus) service.OrderStatus = [];
            service.OrderStatus.push({ Status: 'CANCELLED', StatusAt: new Date() });
            this.showCancelActionsIndex = null;
            this.getAppointments();
          },
          error: (err: any) => {
            Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Failed to make slot busy' });
            console.error(err);
          }
        });
    });
  }

  // ─── OTP ─────────────────────────────────────────────────────────────────────

  sendOtp(service: any) {
    if (!this.canResendOtp) return;

    const orderId = this.selectedOrder?._id;
    const serviceId = service?._id;

    if (!orderId || !serviceId) {
      this.toaster.error('OrderId or ServiceId missing');
      return;
    }

    this.startResendTimer();
    this.displayDialog = false;

    setTimeout(() => {
      Swal.fire({
        title: 'Send OTP?',
        text: 'OTP will be sent to customer mobile number',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Send OTP',
        cancelButtonText: 'Cancel',
        allowOutsideClick: false
      }).then((result) => {
        if (!result.isConfirmed) return;

        Swal.fire({ title: 'Sending OTP...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        this.Appointmentsmanagementservice.sendOtp(orderId, serviceId).subscribe({
          next: (res: any) => {
            Swal.fire({ icon: 'success', title: 'OTP Sent', text: res.message || 'OTP sent successfully' });
          },
          error: (err: any) => {
            Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Failed to send OTP' });
            console.error(err);
          }
        });
      });
    }, 100);
  }

  startResendTimer() {
    this.canResendOtp = false;
    this.resendCountdown = 45;
    clearInterval(this.resendInterval);
    this.resendInterval = setInterval(() => {
      this.resendCountdown--;
      if (this.resendCountdown <= 0) {
        clearInterval(this.resendInterval);
        this.canResendOtp = true;
      }
    }, 1000);
  }

  verifyOtp(service: any) {
    const orderId = this.selectedOrder?._id;
    const serviceId = service?._id;
    const otp = this.otp1 + this.otp2 + this.otp3 + this.otp4;

    if (!otp || otp.length !== 4) {
      this.toaster.error('Please enter valid 4-digit OTP');
      return;
    }

    this.displayDialog = false;

    setTimeout(() => {
      Swal.fire({ title: 'Verifying OTP...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

      this.Appointmentsmanagementservice
        .verifyOtpAndComplete(orderId, serviceId, { otp })
        .subscribe({
          next: (res: any) => {
            Swal.fire({ icon: 'success', title: 'Completed', text: res.message || 'Service completed successfully' });
            if (!service.OrderStatus) service.OrderStatus = [];
            service.OrderStatus.push({ Status: 'COMPLETED', StatusAt: new Date() });
            this.otp1 = '';
            this.otp2 = '';
            this.otp3 = '';
            this.otp4 = '';
          },
          error: (err: any) => {
            Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'OTP verification failed' });
            console.error(err);
          }
        });
    }, 100);
  }

  // ─── UPDATE SERVICE STATUS ───────────────────────────────────────────────────

  updateServiceStatus(service: any, status: string) {
    const orderId = this.selectedOrder?._id;
    const serviceId = service?._id;

    if (!orderId || !serviceId) {
      this.toaster.error('OrderId or ServiceId missing');
      return;
    }

    this.displayDialog = false;

    setTimeout(() => {
      Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to change status to ${status}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (!result.isConfirmed) return;

        Swal.fire({ title: 'Updating Status...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        this.Appointmentsmanagementservice
          .updateServiceStatus(orderId, serviceId, { status })
          .subscribe({
            next: (res: any) => {
              Swal.fire({ icon: 'success', title: 'Updated', text: res.message || 'Status updated successfully' });
              if (!service.OrderStatus) service.OrderStatus = [];
              service.OrderStatus.push({ Status: status, StatusAt: new Date() });
            },
            error: (err: any) => {
              Swal.fire({ icon: 'error', title: 'Failed', text: err?.error?.message || 'Failed to update status' });
              console.error(err);
            }
          });
      });
    }, 100);
  }

  // ─── HELPERS ─────────────────────────────────────────────────────────────────

  private scrollToTarget() {
    if (this.targetSection?.nativeElement) {
      this.targetSection.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

}