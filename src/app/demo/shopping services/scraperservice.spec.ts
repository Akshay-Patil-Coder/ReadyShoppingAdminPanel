import { TestBed } from '@angular/core/testing';

import { Scraperservice } from './scraperservice';

describe('Scraperservice', () => {
  let service: Scraperservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Scraperservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
