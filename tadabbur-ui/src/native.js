import { Capacitor, registerPlugin } from '@capacitor/core';

/** True inside the Android app, false on the website. */
export const isNative = Capacitor.isNativePlatform();

// Inside the app the page address is https://localhost, which means nothing to others
export const SITE_URL = isNative ? 'https://tadabbur-platform.vercel.app' : window.location.origin;

/** Public address of the current page, for sharing. */
export const pageUrl = () => SITE_URL + window.location.pathname + window.location.search;

const TadabburApp = registerPlugin('TadabburApp'); // android/.../TadabburAppPlugin.java

let theme = 'light';
let darkScreens = 0; // open screens that are dark in either theme

const updateBars = () => {
  if (isNative) TadabburApp.setTheme({ dark: theme === 'dark', darkBars: darkScreens > 0 }).catch(() => {});
};

/** Matches the phone's status and navigation bars to the theme. */
export function syncSystemBars(newTheme) {
  theme = newTheme;
  updateBars();
}

/** Light bar icons while a dark screen covers the page; returns the function that ends it. */
export function holdDarkBars() {
  darkScreens += 1;
  updateBars();
  return () => {
    darkScreens -= 1;
    updateBars();
  };
}

/** A short vibration: 'tap', 'success' or 'warning'. Follows the phone's own touch-feedback setting. */
export function haptic(type) {
  if (isNative) TadabburApp.haptic({ type }).catch(() => {});
}

/** Opens the phone's share sheet with an image. */
export async function shareImage(blob, text) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  await TadabburApp.shareImage({ image: dataUrl.split(',')[1], text });
}
