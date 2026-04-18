import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageTimeSlot } from './manage-time-slot';

describe('ManageTimeSlot', () => {
  let component: ManageTimeSlot;
  let fixture: ComponentFixture<ManageTimeSlot>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageTimeSlot]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageTimeSlot);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
