import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DonationListPage } from './donation-list.page';

describe('DonationListPage', () => {
  let component: DonationListPage;
  let fixture: ComponentFixture<DonationListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DonationListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
