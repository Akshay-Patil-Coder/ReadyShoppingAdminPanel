import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseReceives } from './purchase-receives';

describe('PurchaseReceives', () => {
  let component: PurchaseReceives;
  let fixture: ComponentFixture<PurchaseReceives>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PurchaseReceives]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseReceives);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
