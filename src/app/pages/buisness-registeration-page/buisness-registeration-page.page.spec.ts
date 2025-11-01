import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BuisnessRegisterationPagePage } from './buisness-registeration-page.page';

describe('BuisnessRegisterationPagePage', () => {
  let component: BuisnessRegisterationPagePage;
  let fixture: ComponentFixture<BuisnessRegisterationPagePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BuisnessRegisterationPagePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
