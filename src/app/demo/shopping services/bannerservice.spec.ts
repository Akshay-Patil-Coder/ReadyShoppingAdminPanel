import { TestBed } from '@angular/core/testing';

import { Bannerservice } from './bannerservice';

describe('Bannerservice', () => {
  let service: Bannerservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Bannerservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
