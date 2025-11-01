import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BuisnessRegisterationAddressPagePage } from './buisness-registeration-address-page.page';

describe('BuisnessRegisterationAddressPagePage', () => {
  let component: BuisnessRegisterationAddressPagePage;
  let fixture: ComponentFixture<BuisnessRegisterationAddressPagePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BuisnessRegisterationAddressPagePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
