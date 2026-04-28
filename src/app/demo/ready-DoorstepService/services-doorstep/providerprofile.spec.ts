import { TestBed } from '@angular/core/testing';

import { Providerprofile } from './providerprofile';

describe('Providerprofile', () => {
  let service: Providerprofile;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Providerprofile);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
