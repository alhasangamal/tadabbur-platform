import { matchesSurah, normalizeArabic } from './arabic';

export const itemLink = (path, title) => `${path}?q=${encodeURIComponent(title)}`;

/** Surahs, sections and study items that contain every word of the search. */
export function searchSite(query, { surahs, sections, items }) {
  const words = normalizeArabic(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hasWords = (text) => {
    const normalized = normalizeArabic(text);
    return words.every((word) => normalized.includes(word));
  };
  const names = Object.fromEntries(sections.map((s) => [s.path, s.name]));

  return [
    ...surahs.filter((s) => matchesSurah(s, query)).slice(0, 6).map((s) => ({
      kind: 'السور',
      title: `سورة ${s.name_ar}`,
      note: s.theme_ar,
      to: `/surahs/${s.id}`,
    })),
    ...sections.filter((s) => hasWords(s.name)).map((s) => ({ kind: 'الأقسام', title: s.name, to: s.path })),
    ...items.filter(([, title, surah = '']) => hasWords(`${title} ${surah}`)).slice(0, 25).map(([path, title, surah]) => ({
      kind: 'الموضوعات',
      title,
      note: [names[path], surah].filter(Boolean).join(' · '),
      to: itemLink(path, title),
    })),
  ];
}
