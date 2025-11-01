import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobApplicationDetailsPage } from './job-application-details.page';

describe('JobApplicationDetailsPage', () => {
  let component: JobApplicationDetailsPage;
  let fixture: ComponentFixture<JobApplicationDetailsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(JobApplicationDetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
