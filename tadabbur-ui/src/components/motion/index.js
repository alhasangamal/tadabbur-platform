import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';

export { default as GirihRosette } from './GirihRosette';

export const EASE_OUT = [0.22, 1, 0.36, 1];

/** Fades and lifts its content the first time it scrolls into view. */
export function Reveal({ as = 'div', delay = 0, y = 24, children, ...props }) {
  const Component = motion[as];
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
      {...props}
    >
      {children}
    </Component>
  );
}

/** Reveals text word by word. Never splits inside a word: Arabic letters must stay joined. */
export function WordReveal({ text, delay = 0, stagger = 0.12 }) {
  const words = text.split(' ');
  return words.map((word, i) => (
    <React.Fragment key={i}>
      <motion.span
        className="inline-block"
        initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, delay: delay + i * stagger, ease: EASE_OUT }}
      >
        {word}
      </motion.span>
      {i < words.length - 1 && ' '}
    </React.Fragment>
  ));
}

const format = (n) => Math.round(n).toLocaleString('en-US');

/** Counts up to `value` once visible. */
export function CountUp({ value, duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!inView || reduced) return undefined;
    const controls = animate(0, value, {
      duration,
      ease: EASE_OUT,
      onUpdate: (n) => { if (ref.current) ref.current.textContent = format(n); },
    });
    return () => {
      controls.stop();
    };
  }, [inView, reduced, value, duration]);

  return <span ref={ref} className="tabular-nums">{format(value)}</span>;
}
