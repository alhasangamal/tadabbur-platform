import { haptic } from './native';

const PRESSABLE = 'button, [role="button"], [data-press]';
// A lightly bouncing spring, written as a CSS easing
const SPRING_EASING = 'linear(0, 0.32 9%, 0.78 20%, 1.06 32%, 1.11 40%, 1.05 55%, 0.99 70%, 0.99 80%, 1)';
const canSpring = typeof CSS !== 'undefined' && CSS.supports?.('transition-timing-function', 'linear(0, 1)');

/**
 * Every button gives under the finger and springs back, and in the app clicks with a
 * light vibration. data-haptic="success" or "none" on a button changes the vibration.
 */
export function startTouchFeedback() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let release = null;

  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.(PRESSABLE);
    release?.();
    if (e.pointerType !== 'touch' || !el || el.disabled || reduced.matches || !el.animate) return;
    const down = el.offsetWidth > 240 ? 0.98 : 0.94;
    const press = el.animate({ scale: [1, down] }, { duration: 110, easing: 'ease-out', fill: 'forwards' });
    release = () => {
      release = null;
      el.animate({ scale: [down, 1] }, { duration: 420, easing: canSpring ? SPRING_EASING : 'ease-out' });
      press.cancel();
    };
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((type) => document.addEventListener(type, () => release?.(), { passive: true }));

  document.addEventListener('click', (e) => {
    const el = e.target.closest?.(PRESSABLE);
    if (el && !el.disabled && el.dataset.haptic !== 'none') haptic(el.dataset.haptic || 'tap');
  }, true);
}
