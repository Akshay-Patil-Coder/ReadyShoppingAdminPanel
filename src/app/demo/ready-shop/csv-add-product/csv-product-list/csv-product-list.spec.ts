import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsvProductList } from './csv-product-list';

describe('CsvProductList', () => {
  let component: CsvProductList;
  let fixture: ComponentFixture<CsvProductList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CsvProductList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsvProductList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
