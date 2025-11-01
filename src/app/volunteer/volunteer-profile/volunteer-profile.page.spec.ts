import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VolunteerProfilePage } from './volunteer-profile.page';

describe('VolunteerProfilePage', () => {
  let component: VolunteerProfilePage;
  let fixture: ComponentFixture<VolunteerProfilePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(VolunteerProfilePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
