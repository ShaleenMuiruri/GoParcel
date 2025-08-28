import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mesongo.mooveit',
  appName: 'GoParcel',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
    allowNavigation: [
      'localhost:8080/*',
      'localhost:5173/*'
    ]
  },
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    backgroundColor: '#ffffff',
    scheme: 'mooveit',
    limitsNavigationsToAppBoundDomains: true
  },
  android: {
    backgroundColor: '#ffffff',
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
    buildOptions: {
      keystorePath: 'release.keystore',
      keystoreAlias: 'key0',
    },
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#7FFF00",
      showSpinner: true,
      spinnerColor: "#000000",
      androidSpinnerStyle: "large",
      iosSpinnerStyle: "large"
    }
  }
};

export default config;