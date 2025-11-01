import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyBusinesscopyPage } from './my-businesscopy.page';

describe('MyBusinesscopyPage', () => {
  let component: MyBusinesscopyPage;
  let fixture: ComponentFixture<MyBusinesscopyPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MyBusinesscopyPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
