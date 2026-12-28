import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useDragControls } from 'framer-motion';
import { SPRING } from '../motion';
import { haptic, holdDarkBars } from '../../native';

const PHONE = '(max-width: 767px)';

function useIsPhone() {
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setIsPhone(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return isPhone;
}

/**
 * A dialog: on phones it springs up from the bottom and is pulled down to close,
 * on larger screens it opens in the middle. Render it inside AnimatePresence and
 * pair it with useDialog, which handles Back and Escape.
 *
 * Parts marked overflow-y-auto scroll; everything else in the sheet can be dragged.
 */
export default function Sheet({ onClose, className = '', backdropClassName = 'bg-emerald-950/60 backdrop-blur-md', backdrop, zIndex = 100, label, children }) {
  const isPhone = useIsPhone();
  const drag = useDragControls();

  useEffect(() => {
    haptic('tap');
    return holdDarkBars();
  }, []);

  const startDrag = (e) => {
    if (isPhone && !e.target.closest('.overflow-y-auto, button, a, input')) drag.start(e);
  };

  const hidden = isPhone ? { y: '100%' } : { y: 50, scale: 0.9, opacity: 0 };

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      style={{ zIndex }}
      className="fixed inset-0 flex items-end justify-center overflow-hidden font-sans md:items-center md:p-8"
      dir="rtl"
    >
      <div className={`absolute inset-0 ${backdropClassName}`} onClick={onClose} />
      {backdrop}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        initial={hidden}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ ...hidden, transition: { duration: 0.2, ease: 'easeIn' } }}
        transition={SPRING.sheet}
        drag={isPhone ? 'y' : false}
        dragListener={false}
        dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 1 }}
        onPointerDown={startDrag}
        onDragEnd={(_, { offset, velocity }) => {
          if (offset.y > 120 || velocity.y > 500) onClose();
        }}
        className={`sheet relative flex w-full flex-col overflow-hidden ${className}`}
      >
        <div className="sheet-handle md:hidden" aria-hidden="true" />
        {children}
      </motion.div>
    </motion.div>,
    document.body
  );
}
