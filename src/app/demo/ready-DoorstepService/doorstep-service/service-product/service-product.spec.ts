import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceProduct } from './service-product';

describe('ServiceProduct', () => {
  let component: ServiceProduct;
  let fixture: ComponentFixture<ServiceProduct>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceProduct]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceProduct);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
