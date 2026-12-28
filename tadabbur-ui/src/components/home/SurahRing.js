import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { EASE_OUT, GirihRosette } from '../motion';

const SIZE = 600;
const CENTER = SIZE / 2;
const INNER = 168;
const LONGEST = 122;
const STEP = 360 / 114;

const isMakki = (surah) => surah.revelation_type?.toLowerCase().startsWith('mak');
const versesLabel = (n) => `${n} ${n >= 3 && n <= 10 ? 'آيات' : 'آية'}`;

/** All 114 surahs as rays around a circle: the longer the ray, the more verses. */
export default function SurahRing({ surahs }) {
  const navigate = useNavigate();
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const inView = useInView(ref, { amount: 0.3 });
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [touring, setTouring] = useState(true);

  // Moves from surah to surah by itself until the reader takes over
  useEffect(() => {
    if (!touring || !inView || reduced) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % surahs.length), 2200);
    return () => clearInterval(timer);
  }, [touring, inView, reduced, surahs.length]);

  const rays = useMemo(() => {
    const most = Math.sqrt(Math.max(...surahs.map((s) => s.verses)));
    return surahs.map((s) => (Math.sqrt(s.verses) / most) * LONGEST);
  }, [surahs]);

  const select = (i) => {
    setTouring(false);
    setIndex(i);
  };

  // The rays are thin, so the nearest one by angle is picked wherever the pointer is
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < (INNER / SIZE) * box.width * 0.9) return false;
    const angle = (Math.atan2(x, -y) * 180) / Math.PI + 360;
    select(Math.round(angle / STEP) % surahs.length);
    return true;
  };

  const surah = surahs[index];
  const makki = surahs.filter(isMakki).length;

  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
      <div className="relative w-full max-w-[560px] mx-auto aspect-square">
        <div className="absolute inset-[24%] flex items-center justify-center rosette-halo">
          <GirihRosette spin className="w-full text-gold-accent opacity-40" />
        </div>
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-hidden="true"
          onPointerMove={pick}
          onPointerDown={pick}
          onClick={(e) => e.nativeEvent.pointerType === 'mouse' && pick(e) && navigate(`/surahs/${surah.id}`)}
          className="absolute inset-0 w-full h-full cursor-pointer touch-pan-y"
        >
          {surahs.map((s, i) => (
            <g key={s.id} transform={`rotate(${i * STEP} ${CENTER} ${CENTER})`}>
              <rect
                x={CENTER - 4}
                y={CENTER - INNER - rays[i]}
                width={8}
                height={rays[i]}
                rx={4}
                className={`ring-ray ${seen ? 'is-grown' : ''} ${i === index ? 'fill-emerald-950 dark:fill-white' : isMakki(s) ? 'fill-gold-500' : 'fill-emerald-600'}`}
                style={{ transformOrigin: `${CENTER}px ${CENTER - INNER}px`, transitionDelay: seen ? `${i * 9}ms` : undefined }}
              />
            </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-lg font-bold text-gold-700 dark:text-gold-400 tabular-nums">{surah.id}</span>
          <motion.span
            key={surah.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="font-serif font-bold text-3xl md:text-5xl leading-normal text-emerald-900 dark:text-emerald-100"
          >
            {surah.name_ar}
          </motion.span>
        </div>
      </div>

      <div>
        <p className="text-lg leading-loose text-ink-light dark:text-sand-300">
          كل شعاع سورة، وطوله بعدد آياتها. مرّر عليه لتتعرّف على السورة، ثم افتحها.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 font-medium text-ink dark:text-sand-100">
          <li className="flex items-center gap-2.5"><span className="w-1.5 h-6 rounded-full bg-gold-500" />{makki} مكية</li>
          <li className="flex items-center gap-2.5"><span className="w-1.5 h-6 rounded-full bg-emerald-600" />{surahs.length - makki} مدنية</li>
        </ul>

        <div className="mt-8 min-h-[11.5rem]">
          <h3 className="!font-serif text-3xl font-bold leading-normal text-emerald-900 dark:text-emerald-100">سورة {surah.name_ar}</h3>
          <p className="mt-1 font-medium text-gold-700 dark:text-gold-400">
            {isMakki(surah) ? 'مكية' : 'مدنية'}، {versesLabel(surah.verses)}
          </p>
          <p className="mt-3 text-lg leading-loose text-ink dark:text-sand-100">{surah.theme_ar}</p>
        </div>

        <input
          type="range"
          min={1}
          max={surahs.length}
          value={index + 1}
          onChange={(e) => select(Number(e.target.value) - 1)}
          aria-label="اختر سورة"
          aria-valuetext={`سورة ${surah.name_ar}`}
          className="mt-4 w-full h-8 accent-emerald-700 dark:accent-emerald-500 cursor-pointer"
        />
        <Link to={`/surahs/${surah.id}`} onFocus={() => setTouring(false)} onPointerEnter={() => setTouring(false)} onPointerDown={() => setTouring(false)} className="btn-gold mt-5 px-8 py-3">
          افتح السورة
        </Link>
      </div>
    </div>
  );
}
