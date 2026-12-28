import { useEffect, useRef } from 'react';

const openDialogs = []; // innermost last
let ownBacks = 0; // history.back() calls made here, not by the reader
let nextId = 1;

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (ownBacks) ownBacks -= 1;
    else openDialogs[openDialogs.length - 1]?.close();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') openDialogs[openDialogs.length - 1]?.close();
  });
}

/**
 * Makes an open dialog behave as readers expect: Escape and the phone's back
 * button close it, and the page behind it stays still.
 */
export default function useDialog(isOpen, onClose) {
  const latestClose = useRef(onClose);
  useEffect(() => {
    latestClose.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return undefined;
    const id = nextId++;
    const dialog = { close: () => latestClose.current() };
    openDialogs.push(dialog);
    document.documentElement.style.overflow = 'hidden';
    const timer = setTimeout(() => window.history.pushState({ ...window.history.state, dialog: id }, ''));

    return () => {
      clearTimeout(timer);
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      if (!openDialogs.length) document.documentElement.style.overflow = '';
      // Closed without going back: drop our entry. After following a link it is no longer the current one.
      if (window.history.state?.dialog === id) {
        ownBacks += 1;
        window.history.back();
      }
    };
  }, [isOpen]);
}
