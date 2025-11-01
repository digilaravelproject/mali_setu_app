import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessEnquiryPage } from './business-enquiry.page';

describe('BusinessEnquiryPage', () => {
  let component: BusinessEnquiryPage;
  let fixture: ComponentFixture<BusinessEnquiryPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessEnquiryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
