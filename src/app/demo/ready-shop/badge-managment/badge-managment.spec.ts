import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BadgeManagment } from './badge-managment';

describe('BadgeManagment', () => {
  let component: BadgeManagment;
  let fixture: ComponentFixture<BadgeManagment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeManagment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BadgeManagment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
