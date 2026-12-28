import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import { useBookmarks } from '../../context/BookmarkContext';

export default function BookmarkButton({ item, type, className = '', showLabel = false }) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const active = isBookmarked(item);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleBookmark(item, type);
      }}
      className={`${showLabel ? 'inline-flex items-center gap-2 px-8 py-3 font-bold' : 'p-2'} rounded-full transition-all duration-300 ${active ? 'bg-gold-100 text-gold-600 dark:bg-gold-900/30 dark:text-gold-400' : 'bg-sand-50/50 text-gray-400 hover:bg-gold-50 hover:text-gold-500 dark:bg-gray-800/50 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gold-400'} ${className}`}
      data-haptic={active ? 'tap' : 'success'}
      aria-pressed={active}
      aria-label={active ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
      title={active ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
    >
      <motion.span className="block" initial={false} animate={active ? { scale: [1, 1.5, 0.9, 1], rotate: [0, -12, 6, 0] } : { scale: 1, rotate: 0 }} transition={{ duration: 0.5 }}>
        <Bookmark className={`w-5 h-5 ${active ? 'fill-current' : ''}`} />
      </motion.span>
      {showLabel && (active ? 'محفوظ' : 'حفظ في المحفوظات')}
    </button>
  );
}
