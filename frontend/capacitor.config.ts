import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.devicecheck.app',
  appName: 'DeviceCheck',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
    cleartext: true,
    allowNavigation: ['*']
  },
  plugins: {
    Camera: {
      permissions: ['camera'],
      resultType: 'base64',
      saveToGallery: false,
      source: 'prompt',
      direction: 'rear'
    },
    BarcodeScanner: {
      scanOrientation: 'PORTRAIT'
    },
    Filesystem: {
      permissions: ['read', 'write']
    }
  }
};

export default config;
