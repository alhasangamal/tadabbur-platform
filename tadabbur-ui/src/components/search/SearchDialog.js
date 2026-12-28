import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { useQuranData } from '../../context/QuranDataContext';
import { SECTIONS, SECTION_GROUPS } from '../../navigation';
import { searchSite } from '../../utils/siteSearch';
import useDialog from '../../hooks/useDialog';
import items from '../../data/search_index.json';
import { SPRING } from '../motion';

export default function SearchDialog({ onClose }) {
  const { surahsList } = useQuranData();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const deferredQuery = useDeferredValue(query);

  useDialog(true, onClose);

  const results = useMemo(
    () => searchSite(deferredQuery, { surahs: surahsList, sections: SECTIONS, items }),
    [deferredQuery, surahsList]
  );

  useEffect(() => setActive(0), [deferredQuery]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const open = (to) => {
    // Replaces the history entry the dialog added, so Back returns to the page before it
    navigate(to, { replace: true });
    onClose();
  };

  const onKeyDown = (e) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open(results[active].to);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[110] flex justify-center items-start md:pt-[10vh] md:px-6 bg-emerald-950/60 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="البحث في المنصة"
        dir="rtl"
        initial={{ y: -24, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: -16, scale: 0.98 }}
        transition={SPRING.sheet}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col w-full h-full pt-[var(--safe-top)] pb-[var(--safe-bottom)] md:p-0 md:h-auto md:max-h-[75vh] md:max-w-2xl overflow-hidden md:rounded-3xl bg-white dark:bg-ink shadow-2xl"
      >
        <div className="flex items-center gap-3 px-5 border-b border-sand-200 dark:border-white/10">
          <Search className="w-5 h-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results.length ? `search-result-${active}` : undefined}
            aria-label="البحث في المنصة"
            enterKeyHint="go"
            placeholder="ابحث عن سورة أو قصة أو دعاء..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            className="flex-1 min-w-0 py-5 text-lg bg-transparent text-ink dark:text-sand-50 placeholder:text-gray-500 dark:placeholder:text-gray-400 !outline-none"
          />
          <button onClick={onClose} aria-label="إغلاق البحث" className="p-2 -ml-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-sand-100 dark:hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-3">
          {!deferredQuery.trim() ? (
            <div className="p-2 grid gap-6 sm:grid-cols-2">
              {SECTION_GROUPS.map((group) => (
                <div key={group.title}>
                  <h2 className="!font-sans text-sm font-bold text-gold-700 dark:text-gold-400 mb-1">{group.title}</h2>
                  {group.links.map((link) => (
                    <button key={link.path} onClick={() => open(link.path)} className="flex w-full items-center gap-3 py-2.5 text-right font-medium text-ink dark:text-sand-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                      <link.icon className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      {link.name}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <p className="py-14 px-6 text-center text-ink-light dark:text-sand-300">
              لا توجد نتائج لـ «{deferredQuery.trim()}». جرّب كلمة واحدة أو اسم سورة.
            </p>
          ) : (
            <ul id="search-results" role="listbox" ref={listRef} aria-label="نتائج البحث">
              {results.map((result, i) => (
                <React.Fragment key={`${result.to}-${i}`}>
                  {result.kind !== results[i - 1]?.kind && (
                    <li role="presentation" className="px-3 pt-3 pb-1 text-sm font-bold text-gold-700 dark:text-gold-400">{result.kind}</li>
                  )}
                  <li
                    id={`search-result-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => i !== active && setActive(i)}
                    onClick={() => open(result.to)}
                    className={`flex items-center gap-4 px-3 py-3 rounded-xl cursor-pointer ${i === active ? 'bg-emerald-50 dark:bg-emerald-900/40' : ''}`}
                  >
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold text-ink dark:text-sand-50">{result.title}</span>
                      {result.note && <span className="block truncate text-sm text-ink-light dark:text-sand-300">{result.note}</span>}
                    </span>
                    <ArrowLeft className={`w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400 transition ${i === active ? 'opacity-100' : 'opacity-0 translate-x-2'}`} />
                  </li>
                </React.Fragment>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
