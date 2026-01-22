import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CSVAddProduct } from './csv-add-product';

describe('CSVAddProduct', () => {
  let component: CSVAddProduct;
  let fixture: ComponentFixture<CSVAddProduct>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CSVAddProduct]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CSVAddProduct);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
