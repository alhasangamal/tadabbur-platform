// Lets readers type names without exact hamzas or diacritics: "الانفطار" finds "الإنفطار"
export const normalizeArabic = (text = '') =>
  text
    .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .trim()
    .toLowerCase();

/** Matches a surah by exact number, or by part of its Arabic or English name. */
export const matchesSurah = (surah, search) => {
  const query = normalizeArabic(search).replace(/^سوره\s+/, '');
  if (!query) return true;
  if (/^\d+$/.test(query)) return surah.id === Number(query);
  return [surah.name_ar, surah.name_en].some((name) => normalizeArabic(name || '').includes(query));
};
