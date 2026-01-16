import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentsReceived } from './payments-received';

describe('PaymentsReceived', () => {
  let component: PaymentsReceived;
  let fixture: ComponentFixture<PaymentsReceived>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsReceived]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentsReceived);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
