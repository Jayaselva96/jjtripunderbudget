import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import { isNativePlatform } from './utils/native';

// Register Service Worker for PWA/web offline mode (skip inside Capacitor WebView)
if ('serviceWorker' in navigator && !isNativePlatform() && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration skipped or unavailable
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
