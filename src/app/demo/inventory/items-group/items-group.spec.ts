import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsGroup } from './items-group';

describe('ItemsGroup', () => {
  let component: ItemsGroup;
  let fixture: ComponentFixture<ItemsGroup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemsGroup]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemsGroup);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
