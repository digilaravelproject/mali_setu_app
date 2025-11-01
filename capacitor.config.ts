import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.malisetu.app',
  appName: 'malisetu',
  webDir: 'www',
  server: {
    androidScheme: 'https',
    cleartext: true,
    hostname: 'localhost'
  },
  android: {
    buildOptions: {
      keystorePath: 'release.keystore',
      keystorePassword: '',
      keystoreAlias: 'key',
      keystoreAliasPassword: ''
    },
    allowMixedContent: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000,
      launchAutoHide: true,
      backgroundColor: "#ffffffff",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: true,
      androidSpinnerStyle: "large",
      iosSpinnerStyle: "small",
      spinnerColor: "#999999",
      splashFullScreen: true,
      splashImmersive: true,
      layoutName: "launch_screen",
      useDialog: true
    },
    FacebookLogin: {
      appId: '1312196173459923',
      clientToken: 'cee323679fc2d58333dfb330808f8f7f',
      permissions: ['email', 'public_profile']
    },
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '631607049793-1n500lmmfvvvfmb5l1p5lr3utrdoup5o.apps.googleusercontent.com',
      forceCodeForRefreshToken: true,
    }
  }
};

export default config;