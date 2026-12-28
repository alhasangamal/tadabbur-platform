import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { holdDarkBars } from '../../native';
import { GirihRosette, WordReveal, EASE_OUT } from '../motion';

const AUDIO_URL = `${process.env.PUBLIC_URL}/assets/audio/sad_29_massad.mp3`;
const VERSE = 'كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِّيَدَّبَّرُوا آيَاتِهِ وَلِيَتَذَكَّرَ أُولُو الْأَلْبَابِ';

const SplashScreen = ({ onComplete }) => {
  const [phase, setPhase] = useState('initial'); // 'initial', 'playing', 'fading'
  const audioRef = useRef(null);
  const timeoutRef = useRef(null);

  const exitSplash = useCallback(() => {
    clearTimeout(timeoutRef.current);
    audioRef.current?.pause();
    setPhase('fading');
  }, []);

  const handleEnter = () => {
    setPhase('playing');
    const audio = new Audio(AUDIO_URL);
    audioRef.current = audio;
    audio.volume = 0.8;
    audio.onended = exitSplash;
    timeoutRef.current = setTimeout(exitSplash, 25000); // in case the audio never ends
    audio.play().catch((e) => {
      console.error('Audio play failed:', e);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(exitSplash, 4000);
    });
  };

  useEffect(() => holdDarkBars(), []);

  useEffect(() => () => {
    clearTimeout(timeoutRef.current);
    audioRef.current?.pause();
  }, []);

  return (
    <motion.div
      dir="rtl"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#03201a] ${phase === 'fading' ? 'pointer-events-none' : ''}`}
      animate={{ opacity: phase === 'fading' ? 0 : 1 }}
      transition={{ duration: 0.8 }}
      onAnimationComplete={() => phase === 'fading' && onComplete()}
    >
      <div className="absolute inset-0 girih-pattern text-gold-accent opacity-[0.07]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,95,70,0.55),transparent_65%)]" />
      <div className="absolute inset-0 flex items-center justify-center rosette-halo">
        <GirihRosette spin className="shrink-0 w-[min(135vw,860px)] text-gold-accent opacity-30" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl px-6">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.5, ease: EASE_OUT }}
          className="!font-serif text-5xl md:text-7xl font-bold text-white leading-normal"
        >
          منصة <span className="text-gold-400">تدبر</span> القرآن
        </motion.h1>

        {phase === 'initial' ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1, ease: EASE_OUT }}
            className="mt-10 flex flex-col items-center gap-5"
          >
            <button
              onClick={handleEnter}
              className="btn-gold font-serif text-xl px-9 py-3.5"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيم
            </button>
            <button onClick={exitSplash} className="text-emerald-100/80 hover:text-white text-sm underline-offset-4 hover:underline px-3 py-2">
              الدخول بدون تلاوة
            </button>
          </motion.div>
        ) : (
          <>
            <p className="mt-10 font-serif text-emerald-50 text-3xl md:text-4xl leading-[2.1]">
              <WordReveal text={VERSE} stagger={0.45} delay={0.3} />
            </p>
            <button onClick={exitSplash} className="mt-10 text-emerald-100/80 hover:text-white text-sm underline-offset-4 hover:underline px-3 py-2">
              تخطي
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default SplashScreen;
