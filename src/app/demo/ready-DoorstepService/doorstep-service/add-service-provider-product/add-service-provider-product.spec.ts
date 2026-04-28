import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddServiceProviderProduct } from './add-service-provider-product';

describe('AddServiceProviderProduct', () => {
  let component: AddServiceProviderProduct;
  let fixture: ComponentFixture<AddServiceProviderProduct>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddServiceProviderProduct]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddServiceProviderProduct);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
