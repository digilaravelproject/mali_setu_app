import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TotalBusinessDataPage } from './total-business-data.page';

describe('TotalBusinessDataPage', () => {
  let component: TotalBusinessDataPage;
  let fixture: ComponentFixture<TotalBusinessDataPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TotalBusinessDataPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
