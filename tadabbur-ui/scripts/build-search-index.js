// Collects the title of every study item into one small file for the site search.
// Runs before each build; run it by hand after changing src/data: npm run search-index
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '../src/data');
const SOURCES = [
  ['ahkam', '/ahkam', 'short_text', 'surah_name'],
  ['nasikh', '/nasikh', 'title', 'surah_name'],
  ['tashriaat', '/tashriaat', 'title', 'surah_name'],
  ['amthal', '/amthal', 'short_text', 'surah_name'],
  ['mutash', '/mutash', 'title'],
  ['contrasts', '/contrasts', 'title'],
  ['stories', '/stories', 'اسم_صاحب_القصة'],
  ['characters', '/characters', 'الاسم_عربي'],
  ['dialogues', '/dialogues', 'الحوار', 'السورة'],
  ['cosmic', '/cosmic', 'الآية', 'السورة'],
  ['aqsam', '/aqsam', 'القسم', 'السورة'],
  ['arqam', '/arqam', 'الرقم', 'السورة'],
  ['asbab', '/asbab', 'العنوان', 'السورة'],
  ['duas', '/duas', 'الدعاء', 'السورة'],
  ['asma', '/asma', 'الاسم_عربي'],
];

const index = SOURCES.flatMap(([file, to, title, surah]) =>
  JSON.parse(fs.readFileSync(path.join(DATA, `${file}_data.json`), 'utf8')).map((item) => {
    if (!item[title]) throw new Error(`${file}_data.json: an item has no "${title}"`);
    return [to, item[title], ...(surah && item[surah] ? [item[surah]] : [])];
  })
);

fs.writeFileSync(path.join(DATA, 'search_index.json'), `[\n${index.map((row) => JSON.stringify(row)).join(',\n')}\n]\n`);
console.log(`Search index: ${index.length} items`);
