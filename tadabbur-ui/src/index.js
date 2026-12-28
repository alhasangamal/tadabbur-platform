import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { isNative } from './native';
import { startTouchFeedback } from './touchFeedback';

startTouchFeedback();

// Each page sets its own description; this one is for readers without JavaScript
document.querySelector('meta[name="description"]')?.remove();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The app already has every file on the phone
if (!isNative && process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(reg => {
        reg.update(); // Force check for update
        console.log('Service Worker registered', reg);
        // Add listener for updates
        reg.onupdatefound = () => {
          const installingWorker = reg.installing;
          if (installingWorker) {
            installingWorker.onstatechange = () => {
              if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('New content is available; please refresh.');
              }
            };
          }
        };
      })
      .catch(err => console.log('Service Worker registration failed', err));
  });
}
