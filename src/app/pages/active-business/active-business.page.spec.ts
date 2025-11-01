import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiveBusinessPage } from './active-business.page';

describe('ActiveBusinessPage', () => {
  let component: ActiveBusinessPage;
  let fixture: ComponentFixture<ActiveBusinessPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ActiveBusinessPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
