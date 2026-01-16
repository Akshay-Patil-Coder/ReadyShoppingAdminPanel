import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompositeItems } from './composite-items';

describe('CompositeItems', () => {
  let component: CompositeItems;
  let fixture: ComponentFixture<CompositeItems>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompositeItems]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompositeItems);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
