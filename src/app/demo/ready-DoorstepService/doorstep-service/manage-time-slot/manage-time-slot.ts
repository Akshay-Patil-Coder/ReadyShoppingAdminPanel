import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Globalservice } from 'src/app/core/global_service/globalservice';
import { NgbTimepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { DoorstepTimeSlot } from '../../services-doorstep/doorstep-time-slot';

@Component({
  selector: 'app-manage-time-slot',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbTimepickerModule
  ],
  templateUrl: './manage-time-slot.html',
  styleUrls: ['./manage-time-slot.scss']
})
export class ManageTimeSlot implements OnInit {

  routeData: any;
  ServiceProviderId: any;
  ServiceProductId: any;
  companyId: any;
  serviceTime: any;

  opd_time: any = [null, null];
  minDate: any;

  daysArr: any = [];
  dayShedule: { [key: string]: any } = {};

  days: any = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ].map(day => ({
    Day: day,
    startTime: { hour: 9, minute: 0, second: 0 },
    endTime: { hour: 18, minute: 0, second: 0 },
    isDaySelected: false
  }));

  constructor(
    private activatedRoute: ActivatedRoute,
    private global: Globalservice,
    private toaster: ToastrService,
    private doorsteptimeslot: DoorstepTimeSlot,
    private router: Router
  ) {
    this.companyId = this.global.companyId;
    this.global.assignServiceProviderIdValues();
    this.ServiceProviderId = this.global.ServiceProviderId;
  }

  ngOnInit(): void {
    this.minDate = new Date();

    this.activatedRoute.queryParams.subscribe((routeData) => {
      this.routeData = routeData;
    });

    this.ServiceProductId = this.routeData?.product_id || null;
    this.serviceTime = Number(this.routeData?.serviceTime) || 0;
    this.ServiceProviderId = this.routeData?.ServiceProviderId || null;

    this.getServiceAppointmentdata();
  }




  daysSelect(e: Event, day: any) {
    const isChecked = (e.target as HTMLInputElement).checked;
    day.isDaySelected = isChecked;

    if (isChecked) {
      this.daysArr.push(day);
    } else {
      this.daysArr = this.daysArr.filter((d: any) => d.Day !== day.Day);
      day.startTime = { hour: 0, minute: 0, second: 0 };
      day.endTime = { hour: 0, minute: 0, second: 0 };
    }
  }




  getServiceAppointmentdata() {
    this.doorsteptimeslot.getAppointments(this.ServiceProductId, this.ServiceProviderId).subscribe({
      next: (result: any) => {
        if (!result || !result.data?.length) {
          return this.toaster.error('No appointments found');
        }

        result.data[0].schedule.forEach((EachSchedule: any) => {
          this.dayShedule[EachSchedule.day] = {
            Day: EachSchedule.day,
            startTime: EachSchedule.startTime,
            endTime: EachSchedule.endTime,
            isDaySelected: true
          };
        });

        Object.values(this.dayShedule).forEach((adjustShedule: any) => {
          let result = this.days.find((oldShedule: any) => oldShedule.Day === adjustShedule.Day);
          if (result) {
            Object.assign(result, adjustShedule);
            this.daysSelect({ target: { checked: true } } as unknown as Event, result);
          }
        });
      },
      error: (error: any) => {
        console.error('Error fetching appointments:', error);
        this.toaster.error('Failed to fetch appointments.');
      }
    });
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
        if (localStorage.getItem('role') == 'Service Provider')
          this.router.navigate(['doorstep-service/manage-appointments']);
        else
          this.router.navigate(['doorstep-service/manage-time-slot']);

      },
      error: (error: any) => {
        console.error('Error:', error);
        this.toaster.error('Service slot not created');
      }
    });
  }




}