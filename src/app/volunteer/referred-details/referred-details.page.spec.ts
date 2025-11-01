import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReferredDetailsPage } from './referred-details.page';

describe('ReferredDetailsPage', () => {
  let component: ReferredDetailsPage;
  let fixture: ComponentFixture<ReferredDetailsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ReferredDetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
