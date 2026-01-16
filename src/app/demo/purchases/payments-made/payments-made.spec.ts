import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentsMade } from './payments-made';

describe('PaymentsMade', () => {
  let component: PaymentsMade;
  let fixture: ComponentFixture<PaymentsMade>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsMade]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentsMade);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
