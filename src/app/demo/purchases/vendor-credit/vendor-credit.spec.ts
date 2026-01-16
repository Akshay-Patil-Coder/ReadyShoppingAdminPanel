import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorCredit } from './vendor-credit';

describe('VendorCredit', () => {
  let component: VendorCredit;
  let fixture: ComponentFixture<VendorCredit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorCredit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorCredit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
