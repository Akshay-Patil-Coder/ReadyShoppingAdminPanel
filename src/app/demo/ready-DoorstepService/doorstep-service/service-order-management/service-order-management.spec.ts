import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceOrderManagement } from './service-order-management';

describe('ServiceOrderManagement', () => {
  let component: ServiceOrderManagement;
  let fixture: ComponentFixture<ServiceOrderManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceOrderManagement]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceOrderManagement);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
