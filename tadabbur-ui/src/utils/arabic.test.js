import { matchesSurah } from './arabic';

const surahs = [
  { id: 1, name_ar: 'الفاتحة', name_en: 'Al-Fatihah' },
  { id: 11, name_ar: 'هود', name_en: 'Hud' },
  { id: 14, name_ar: 'ابراهيم', name_en: 'Ibrahim' },
  { id: 82, name_ar: 'الإنفطار', name_en: 'Al-Infitar' },
];
const find = (search) => surahs.filter((s) => matchesSurah(s, search)).map((s) => s.id);

test('a number finds only that surah, in either digit style', () => {
  expect(find('1')).toEqual([1]);
  expect(find('١١')).toEqual([11]);
  expect(find('999')).toEqual([]);
});

test('names match whatever the hamza, diacritics or case', () => {
  expect(find('إبراهيم')).toEqual([14]);
  expect(find('الانفطار')).toEqual([82]);
  expect(find('سورة الفاتحه')).toEqual([1]);
  expect(find('hud')).toEqual([11]);
});

test('an empty search keeps everything', () => {
  expect(find('  ')).toHaveLength(4);
});
