import React from 'react';
import { motion } from 'framer-motion';

const C = 100;

// Closed {n/step} star polygon; when n and step share a factor it is several loops
const starPath = (n, step, radius) => {
  const point = (i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return `${(C + radius * Math.cos(a)).toFixed(2)} ${(C + radius * Math.sin(a)).toFixed(2)}`;
  };
  const seen = new Set();
  let d = '';
  for (let start = 0; start < n; start++) {
    if (seen.has(start)) continue;
    let i = start;
    d += `M${point(i)}`;
    do {
      seen.add(i);
      i = (i + step) % n;
      d += `L${point(i)}`;
    } while (i !== start);
    d += 'Z';
  }
  return d;
};

const LAYERS = [
  { d: starPath(16, 1, 97), width: 0.7 },
  { d: starPath(16, 6, 97), width: 0.45 },
  { d: starPath(8, 3, 72), width: 0.6 },
  { d: starPath(8, 2, 44), width: 0.7 },
  { d: starPath(8, 1, 30), width: 0.5 },
  { d: starPath(8, 3, 22), width: 0.5 },
];

/** Eight-fold geometric rosette that draws itself. Decorative only. */
export default function GirihRosette({ className = '', duration = 3.2, loop = false, spin = false }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`${spin ? 'girih-spin' : ''} ${className}`}
    >
      {LAYERS.map((layer, i) => (
        <motion.path
          key={i}
          d={layer.d}
          strokeWidth={layer.width}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: {
              duration,
              delay: i * 0.18,
              ease: [0.65, 0, 0.35, 1],
              ...(loop && { repeat: Infinity, repeatType: 'reverse', repeatDelay: 0.3 }),
            },
            opacity: { duration: 0.3, delay: i * 0.18 },
          }}
        />
      ))}
    </svg>
  );
}
