import { Capacitor } from '@capacitor/core';

/**
 * Interface for webkit message handlers
 */
interface WebkitMessageHandlers {
  messageHandlers?: {
    cordova_iab?: unknown;
  };
}

/**
 * Interface for window with potential Capacitor extensions
 */
interface ExtendedWindow extends Window {
  webkit?: WebkitMessageHandlers;
  cordova_iab?: unknown;
}

/**
 * Configures the WebView for credential management in Android
 * This enables Google Password Manager to save and autofill passwords
 */
export const configureAndroidCredentialManager = (): void => {
  // Only run on Android platform
  if (Capacitor.getPlatform() !== 'android') {
    return;
  }

  // Get the WebView instance
  const extendedWindow = window as ExtendedWindow;
  const webView = extendedWindow.webkit?.messageHandlers?.cordova_iab
    ? extendedWindow.webkit.messageHandlers.cordova_iab
    : extendedWindow.cordova_iab;
  
  if (!webView) {
    console.warn('WebView not found for Android credential configuration');
    return;
  }

  // Ensure all forms have proper autocomplete attributes
  document.querySelectorAll('form').forEach(form => {
    if (!form.hasAttribute('autocomplete')) {
      form.setAttribute('autocomplete', 'on');
    }
  });

  // Log credential management is configured
  console.log('Android credential management configured');
}; 