import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';

export { default as GirihRosette } from './GirihRosette';

export const EASE_OUT = [0.22, 1, 0.36, 1];

export const SPRING = {
  gentle: { type: 'spring', stiffness: 130, damping: 20 }, // things scrolling into view
  snappy: { type: 'spring', stiffness: 380, damping: 32 }, // highlights that slide between tabs
  bouncy: { type: 'spring', stiffness: 500, damping: 14 }, // small answers to a tap
  sheet: { type: 'spring', stiffness: 320, damping: 27 },
};

/** Fades and lifts its content the first time it scrolls into view. */
export function Reveal({ as = 'div', delay = 0, y = 24, children, ...props }) {
  const Component = motion[as];
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ ...SPRING.gentle, delay }}
      {...props}
    >
      {children}
    </Component>
  );
}

/** Cards of a study page rise in as they are scrolled to, and leave quickly when filtered out. */
export const cardMotion = (i) => ({
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0, transition: { ...SPRING.gentle, delay: (i % 3) * 0.08 } },
  viewport: { once: true },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.2 } },
});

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

/**
 * A bar that grows from the right when its track scrolls into view.
 * The track is what gets observed: a bar at scaleX(0) has no area, so the
 * browser may never report it as visible.
 */
export function GrowBar({ className = '', barClassName = '', width = '100%', duration = 1.2, delay = 0 }) {
  return (
    <motion.div initial="hidden" whileInView="shown" viewport={{ once: true }} className={className}>
      <motion.div
        variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration, delay, ease: EASE_OUT } } }}
        style={{ width }}
        className={`h-full origin-right ${barClassName}`}
      />
    </motion.div>
  );
}
