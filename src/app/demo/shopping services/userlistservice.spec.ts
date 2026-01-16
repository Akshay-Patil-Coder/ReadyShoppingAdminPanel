import { TestBed } from '@angular/core/testing';

import { Userlistservice } from './userlistservice';

describe('Userlistservice', () => {
  let service: Userlistservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Userlistservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
