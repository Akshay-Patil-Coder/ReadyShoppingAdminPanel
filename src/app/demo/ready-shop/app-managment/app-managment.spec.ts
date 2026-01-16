import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppManagment } from './app-managment';

describe('AppManagment', () => {
  let component: AppManagment;
  let fixture: ComponentFixture<AppManagment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppManagment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppManagment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
