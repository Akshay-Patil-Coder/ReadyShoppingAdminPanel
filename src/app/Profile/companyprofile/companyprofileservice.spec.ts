import { TestBed } from '@angular/core/testing';

import { Companyprofileservice } from './companyprofileservice';

describe('Companyprofileservice', () => {
  let service: Companyprofileservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Companyprofileservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
