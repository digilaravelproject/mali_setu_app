import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import {  OnDestroy } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-otp',
  templateUrl: './otp.page.html',
  styleUrls: ['./otp.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule,RouterModule],
})
export class OtpPage implements OnInit {
  mobileNumber = '+91 9XXXXXXXXX'; // replace with actual number passed from nav params
  otp: string = '';
  isOtpValid = false;

  // timer state
  private totalSeconds = 30; // initial countdown (30s in example)
  minutes: number = 0;
  seconds: number = 30;
  private timerHandle: any;

  constructor() {}

  ngOnInit() {
    this.startTimer();
  }

  ngOnDestroy() {
    this.clearTimer();
  }

  onOtpChange() {
    // simple validation: 4-6 digits (adjust as needed)
    const numeric = /^[0-9]{4,6}$/.test(this.otp);
    this.isOtpValid = numeric;
  }

  onContinue() {
    if (!this.isOtpValid) return;
    // TODO: call API to verify OTP
    console.log('Verifying OTP:', this.otp);
    // navigation or success flow goes here
  }

  startTimer(seconds: number = 30) {
    this.clearTimer();
    this.totalSeconds = seconds;
    this.updateTimerDisplay();
    this.timerHandle = setInterval(() => {
      this.totalSeconds--;
      if (this.totalSeconds <= 0) {
        this.clearTimer();
        this.totalSeconds = 0;
      }
      this.updateTimerDisplay();
    }, 1000);
  }

  clearTimer() {
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }

  private updateTimerDisplay() {
    this.minutes = Math.floor(this.totalSeconds / 60);
    this.seconds = this.totalSeconds % 60;
  }
}