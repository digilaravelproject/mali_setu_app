import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyMatrimonyProfilePage } from './my-matrimony-profile.page';

describe('MyMatrimonyProfilePage', () => {
  let component: MyMatrimonyProfilePage;
  let fixture: ComponentFixture<MyMatrimonyProfilePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MyMatrimonyProfilePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
