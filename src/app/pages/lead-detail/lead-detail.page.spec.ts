import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeadDetailPage } from './lead-detail.page';

describe('LeadDetailPage', () => {
  let component: LeadDetailPage;
  let fixture: ComponentFixture<LeadDetailPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(LeadDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
