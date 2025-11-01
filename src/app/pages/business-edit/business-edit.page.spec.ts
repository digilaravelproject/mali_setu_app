import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessEditPage } from './business-edit.page';

describe('BusinessEditPage', () => {
  let component: BusinessEditPage;
  let fixture: ComponentFixture<BusinessEditPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessEditPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
