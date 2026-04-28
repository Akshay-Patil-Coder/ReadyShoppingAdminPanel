import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceProviderProfile } from './service-provider-profile';

describe('ServiceProviderProfile', () => {
  let component: ServiceProviderProfile;
  let fixture: ComponentFixture<ServiceProviderProfile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceProviderProfile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceProviderProfile);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
