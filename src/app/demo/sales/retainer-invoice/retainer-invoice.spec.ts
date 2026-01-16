import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RetainerInvoice } from './retainer-invoice';

describe('RetainerInvoice', () => {
  let component: RetainerInvoice;
  let fixture: ComponentFixture<RetainerInvoice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RetainerInvoice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RetainerInvoice);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
