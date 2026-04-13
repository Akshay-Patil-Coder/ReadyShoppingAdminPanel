import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyUnderService } from './my-under-service';

describe('MyUnderService', () => {
  let component: MyUnderService;
  let fixture: ComponentFixture<MyUnderService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyUnderService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyUnderService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
