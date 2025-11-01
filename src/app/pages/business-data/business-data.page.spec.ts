import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessDataPage } from './business-data.page';

describe('BusinessDataPage', () => {
  let component: BusinessDataPage;
  let fixture: ComponentFixture<BusinessDataPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessDataPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
