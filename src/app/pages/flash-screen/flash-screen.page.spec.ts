import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlashScreenPage } from './flash-screen.page';

describe('FlashScreenPage', () => {
  let component: FlashScreenPage;
  let fixture: ComponentFixture<FlashScreenPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FlashScreenPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
