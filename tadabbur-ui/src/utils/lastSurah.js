const KEY = 'tadabbur_last_surah';

/** The surah this reader opened last: { id, name, reading }, or null. */
export const getLastSurah = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
};

export const saveLastSurah = (surah) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(surah));
  } catch {
    // Storage is full or blocked: the reader only loses the shortcut
  }
};

export const surahLink = (id, reading) => `/surahs/${id}${reading ? '?read=1' : ''}`;
