import { Component } from '@angular/core';
import { Platform } from '@ionic/angular';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import { IonApp, IonRouterOutlet } from "@ionic/angular/standalone";
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
    imports: [IonApp, IonRouterOutlet],   // 👈 Add this line

})
export class AppComponent {
  constructor(private platform: Platform,private themeService: ThemeService) {
    // this.platform.ready().then(() => this.fixStatusBar());
  }

  // async fixStatusBar() {
  //   try {
  //     // only run on native
  //     if (Capacitor.getPlatform() === 'android' || Capacitor.getPlatform() === 'ios') {
  //       // ensure webview does NOT overlay by default
  //       await StatusBar.setOverlaysWebView({ overlay: false });
  //       // use enum
  //       await StatusBar.setStyle({ style: Style.Dark });
  //       console.log('StatusBar: overlay disabled, style set');
  //     } else {
  //       console.log('StatusBar: not native platform, skipping');
  //     }
  //   } catch (err) {
  //     console.error('StatusBar error', err);
  //   }
  // }
}
