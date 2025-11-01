export const environment = {
  production: false,
  apiUrl: 'https://greenyellow-grouse-707123.hostingersite.com/public',
  
  // Facebook configuration
  facebookAppId: '1312196173459923',
  facebookWebAppId: '1312196173459923',
  
  // Google configuration - Make sure these are correct
  googleClientId: '631607049793-1n500lmmfvvvfmb5l1p5lr3utrdoup5o.apps.googleusercontent.com',
  googleWebClientId: '631607049793-1n500lmmfvvvfmb5l1p5lr3utrdoup5o.apps.googleusercontent.com',
  
  platform: 'web',
  
  authorizedOrigins: [
    'http://localhost',
    'http://localhost:8100', 
    'http://localhost:8101',
    'https://localhost',
    'https://localhost:8100',
    'https://localhost:8101',
    'capacitor://localhost',
    'com.malisetu.app://'
  ]
};