import { TestBed } from '@angular/core/testing';

import { Variantservice } from './variantservice';

describe('Variantservice', () => {
  let service: Variantservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Variantservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
