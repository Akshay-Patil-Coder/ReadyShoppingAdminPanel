import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddServiceProduct } from './add-service-product';

describe('AddServiceProduct', () => {
  let component: AddServiceProduct;
  let fixture: ComponentFixture<AddServiceProduct>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddServiceProduct]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddServiceProduct);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
