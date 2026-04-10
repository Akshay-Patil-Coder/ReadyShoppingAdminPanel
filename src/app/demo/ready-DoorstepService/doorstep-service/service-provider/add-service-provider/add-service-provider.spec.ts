import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddServiceProvider } from './add-service-provider';

describe('AddServiceProvider', () => {
  let component: AddServiceProvider;
  let fixture: ComponentFixture<AddServiceProvider>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddServiceProvider]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddServiceProvider);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
