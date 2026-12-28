import { searchSite } from './siteSearch';
import { SECTIONS } from '../navigation';
import items from '../data/search_index.json';

const surahs = [
  { id: 2, name_ar: 'البقرة', name_en: 'Al-Baqarah', theme_ar: 'الاستخلاف' },
  { id: 12, name_ar: 'يوسف', name_en: 'Yusuf', theme_ar: 'الصبر' },
];
const search = (query) => searchSite(query, { surahs, sections: SECTIONS, items });

test('a name finds its surah first, then the matching topics', () => {
  const results = search('يوسف');
  expect(results[0].to).toBe('/surahs/12');
  expect(results.some((r) => r.to.startsWith('/characters?q='))).toBe(true);
});

test('a number opens that surah', () => {
  expect(search('٢')[0].to).toBe('/surahs/2');
});

test('words match in any order and spelling', () => {
  expect(search('الادعيه')[0].to).toBe('/duas');
  expect(search('القبلة تحويل').some((r) => r.to.startsWith('/asbab'))).toBe(true);
});

test('nothing typed or nothing found gives no results', () => {
  expect(search('  ')).toEqual([]);
  expect(search('ككككك')).toEqual([]);
});

test('every indexed item belongs to a known section', () => {
  const paths = new Set(SECTIONS.map((s) => s.path));
  expect(items.filter(([path]) => !paths.has(path))).toEqual([]);
});
