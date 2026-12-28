import React from 'react';
import { CountUp, Reveal } from '../motion';

/** One compact row of figures, so the content itself starts on the first screen of a phone. */
export default function PageStats({ stats }) {
  return (
    <dl className="grid grid-cols-3 divide-x divide-x-reverse divide-gold-accent/30 max-w-3xl mx-auto">
      {stats.map((stat, i) => (
        <Reveal key={stat.label} delay={i * 0.08} className="flex flex-col-reverse items-center px-2 text-center">
          <dt className="text-sm text-ink-light dark:text-sand-300">{stat.label}</dt>
          <dd className="text-4xl md:text-5xl leading-tight font-serif font-bold text-gradient-gold">
            <CountUp value={stat.value} />
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
