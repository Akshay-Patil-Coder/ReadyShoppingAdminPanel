import { TestBed } from '@angular/core/testing';

import { DoorstepTimeSlot } from './doorstep-time-slot';

describe('DoorstepTimeSlot', () => {
  let service: DoorstepTimeSlot;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DoorstepTimeSlot);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
