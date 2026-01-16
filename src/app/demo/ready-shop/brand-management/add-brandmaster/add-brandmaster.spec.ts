import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddBrandmaster } from './add-brandmaster';

describe('AddBrandmaster', () => {
  let component: AddBrandmaster;
  let fixture: ComponentFixture<AddBrandmaster>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddBrandmaster]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddBrandmaster);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
