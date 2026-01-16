import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Productservice } from './productservice';

describe('Productservice', () => {
  let component: Productservice;
  let fixture: ComponentFixture<Productservice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Productservice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Productservice);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
