import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeliveryChallans } from './delivery-challans';

describe('DeliveryChallans', () => {
  let component: DeliveryChallans;
  let fixture: ComponentFixture<DeliveryChallans>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeliveryChallans]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeliveryChallans);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
