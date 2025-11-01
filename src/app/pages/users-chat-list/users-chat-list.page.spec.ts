import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UsersChatListPage } from './users-chat-list.page';

describe('UsersChatListPage', () => {
  let component: UsersChatListPage;
  let fixture: ComponentFixture<UsersChatListPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UsersChatListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
