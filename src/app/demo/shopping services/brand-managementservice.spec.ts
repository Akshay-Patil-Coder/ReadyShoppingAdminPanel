import { TestBed } from '@angular/core/testing';

import { BrandManagementservice } from './brand-managementservice';

describe('BrandManagementservice', () => {
  let service: BrandManagementservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BrandManagementservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
