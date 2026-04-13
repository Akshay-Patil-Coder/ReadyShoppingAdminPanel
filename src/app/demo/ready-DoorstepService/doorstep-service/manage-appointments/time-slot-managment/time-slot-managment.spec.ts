import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeSlotManagment } from './time-slot-managment';

describe('TimeSlotManagment', () => {
  let component: TimeSlotManagment;
  let fixture: ComponentFixture<TimeSlotManagment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeSlotManagment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimeSlotManagment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
