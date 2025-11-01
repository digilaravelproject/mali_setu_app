import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TotalBusinessPage } from './total-business.page';

describe('TotalBusinessPage', () => {
  let component: TotalBusinessPage;
  let fixture: ComponentFixture<TotalBusinessPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TotalBusinessPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
