import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreditNotes } from './credit-notes';

describe('CreditNotes', () => {
  let component: CreditNotes;
  let fixture: ComponentFixture<CreditNotes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreditNotes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreditNotes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
