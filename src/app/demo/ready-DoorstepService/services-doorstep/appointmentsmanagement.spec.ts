import { TestBed } from '@angular/core/testing';

import { Appointmentsmanagement } from './appointmentsmanagement';

describe('Appointmentsmanagement', () => {
  let service: Appointmentsmanagement;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Appointmentsmanagement);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
