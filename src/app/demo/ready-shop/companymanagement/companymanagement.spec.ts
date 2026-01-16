import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Companymanagement } from './companymanagement';

describe('Companymanagement', () => {
  let component: Companymanagement;
  let fixture: ComponentFixture<Companymanagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Companymanagement]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Companymanagement);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
