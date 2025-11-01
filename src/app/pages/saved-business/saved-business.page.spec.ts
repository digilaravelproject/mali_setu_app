import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SavedBusinessPage } from './saved-business.page';

describe('SavedBusinessPage', () => {
  let component: SavedBusinessPage;
  let fixture: ComponentFixture<SavedBusinessPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SavedBusinessPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
