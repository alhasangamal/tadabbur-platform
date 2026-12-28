import React, { createContext, useContext, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { haptic } from '../native';

const BookmarkContext = createContext();

const STORAGE_KEY = 'tadabbur_bookmarks';

const bookmarkId = (item) =>
  item.title || item.ayah_text || item.hukm || item.legislation || JSON.stringify(item).substring(0, 50);

export const BookmarkProvider = ({ children }) => {
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load bookmarks', e);
      return [];
    }
  });

  const latest = useRef(bookmarks);

  /** Shows the change at once; puts things back if the phone could not store it. */
  const update = (next) => {
    const previous = latest.current;
    latest.current = next;
    setBookmarks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch (e) {
      console.error('Failed to save bookmarks', e);
      latest.current = previous;
      setBookmarks(previous);
      haptic('warning');
      toast.error('تعذر الحفظ: مساحة التخزين ممتلئة');
      return false;
    }
  };

  const offerUndo = (message, restore) => toast((t) => (
    <span className="flex items-center gap-4">
      {message}
      <button
        onClick={() => { restore(); toast.dismiss(t.id); }}
        className="font-bold text-emerald-700 dark:text-emerald-400"
      >
        تراجع
      </button>
    </span>
  ), { id: 'bookmark-undo', duration: 5000 });

  const toggleBookmark = (item, type) => {
    const id = bookmarkId(item);
    const current = latest.current;
    const index = current.findIndex((b) => b.id === id);
    if (index < 0) {
      update([{ id, type, item, timestamp: Date.now() }, ...current]);
      return;
    }
    const removed = current[index];
    if (!update(current.filter((b) => b.id !== id))) return;
    offerUndo('أُزيل من المحفوظات', () => {
      const now = latest.current;
      if (!now.some((b) => b.id === id)) update([...now.slice(0, index), removed, ...now.slice(index)]);
    });
  };

  const isBookmarked = (item) => !!item && bookmarks.some((b) => b.id === bookmarkId(item));

  const clearBookmarks = () => {
    const removed = latest.current;
    if (!update([])) return;
    offerUndo('مُسحت كل المحفوظات', () => {
      const now = latest.current;
      update([...now, ...removed.filter((b) => !now.some((n) => n.id === b.id))]);
    });
  };

  return (
    <BookmarkContext.Provider value={{ bookmarks, toggleBookmark, isBookmarked, clearBookmarks }}>
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarks = () => useContext(BookmarkContext);
