import fs from 'fs';
import path from 'path';
import { loadTopics, loadVerses, relationsOf } from './siteData';

const read = (url) => fs.readFileSync(path.join(process.cwd(), 'public', url), 'utf8');
const reply = (type, body) => ({ ok: true, headers: { get: () => type }, json: async () => JSON.parse(body) });

beforeEach(() => {
  global.fetch = jest.fn(async (url) => reply('application/json', read(url)));
});

test('every surah has its topics, and every topic its verses', async () => {
  for (let id = 1; id <= 114; id++) {
    const topics = await loadTopics(id);
    expect(topics.length).toBeGreaterThan(0);
    topics.forEach((topic) => {
      expect(topic.verses.length).toBeGreaterThan(0);
      topic.verses.forEach((verse) => expect(verse.text_uthmani).toBeTruthy());
    });
  }
});

test('verses keep the order asked for and skip unknown keys', async () => {
  const verses = await loadVerses('7:142, 2:30,2:999,');
  expect(verses.map((v) => v.ayah_key)).toEqual(['7:142', '2:30']);
});

test('a missing file is an error, and a retry asks again', async () => {
  global.fetch = jest.fn(async () => reply('text/html', '{}'));
  await expect(loadTopics(999)).rejects.toThrow();
  await expect(loadTopics(999)).rejects.toThrow();
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('relations list outgoing links first, with node objects or ids', () => {
  const graph = {
    nodes: [{ id: 'a', label: 'أ' }, { id: 'b', label: 'ب' }],
    links: [
      { source: { id: 'b' }, target: { id: 'a' }, label: 'أخو', relation_type: 'X' },
      { source: 'a', target: 'b', label: 'BROTHER', relation_type: 'BROTHER' },
    ],
  };
  const relations = relationsOf(graph, 'a');
  expect(relations.map((r) => r.source_slug)).toEqual(['a', 'b']);
  expect(relations[0]).toMatchObject({ target_name_ar: 'ب', relation_label_ar: '' });
});
