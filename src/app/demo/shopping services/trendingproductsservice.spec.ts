import { TestBed } from '@angular/core/testing';

import { Trendingproductsservice } from './trendingproductsservice';

describe('Trendingproductsservice', () => {
  let service: Trendingproductsservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Trendingproductsservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
