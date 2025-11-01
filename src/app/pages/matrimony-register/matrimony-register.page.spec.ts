import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatrimonyRegisterPage } from './matrimony-register.page';

describe('MatrimonyRegisterPage', () => {
  let component: MatrimonyRegisterPage;
  let fixture: ComponentFixture<MatrimonyRegisterPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MatrimonyRegisterPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
