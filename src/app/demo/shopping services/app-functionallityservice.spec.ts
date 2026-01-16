import { TestBed } from '@angular/core/testing';

import { AppFunctionallityservice } from './app-functionallityservice';

describe('AppFunctionallityservice', () => {
  let service: AppFunctionallityservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AppFunctionallityservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
