import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateVolunteerPage } from './create-volunteer.page';

describe('CreateVolunteerPage', () => {
  let component: CreateVolunteerPage;
  let fixture: ComponentFixture<CreateVolunteerPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateVolunteerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
