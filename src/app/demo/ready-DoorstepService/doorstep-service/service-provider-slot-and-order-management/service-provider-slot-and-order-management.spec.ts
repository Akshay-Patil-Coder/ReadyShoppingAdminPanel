import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceProviderSlotAndOrderManagement } from './service-provider-slot-and-order-management';

describe('ServiceProviderSlotAndOrderManagement', () => {
  let component: ServiceProviderSlotAndOrderManagement;
  let fixture: ComponentFixture<ServiceProviderSlotAndOrderManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceProviderSlotAndOrderManagement]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceProviderSlotAndOrderManagement);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
