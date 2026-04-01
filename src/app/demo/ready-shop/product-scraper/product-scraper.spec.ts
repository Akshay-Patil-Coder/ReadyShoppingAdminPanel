import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductScraper } from './product-scraper';

describe('ProductScraper', () => {
  let component: ProductScraper;
  let fixture: ComponentFixture<ProductScraper>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductScraper]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductScraper);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
