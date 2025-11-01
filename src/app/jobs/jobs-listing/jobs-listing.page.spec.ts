import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobsListingPage } from './jobs-listing.page';

describe('JobsListingPage', () => {
  let component: JobsListingPage;
  let fixture: ComponentFixture<JobsListingPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(JobsListingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
