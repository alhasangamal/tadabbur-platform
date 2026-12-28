// Quran data published with the site itself (public/data, written by
// tadabbur-data/Scripts/export_static.py), so no page waits for the API server.
const requests = new Map();

function load(name) {
  if (!requests.has(name)) {
    const request = fetch(`/data/${name}.json`).then((response) => {
      // The host answers a missing file with the HTML page
      if (!response.ok || !(response.headers.get('content-type') || '').includes('json')) {
        throw new Error(`Could not load ${name}`);
      }
      return response.json();
    });
    request.catch(() => requests.delete(name)); // let a retry ask again
    requests.set(name, request);
  }
  return requests.get(name);
}

export const loadSurahs = () => load('surahs');
export const loadGraph = () => load('graph');

/** The surah's topics, each with its verses as [{ ayah_key, text_uthmani }]. */
export async function loadTopics(surahId) {
  const { topics, verses } = await load(`surahs/${surahId}`);
  return topics.map((topic) => ({
    ...topic,
    verses: topic.verses.map((key) => ({ ayah_key: key, text_uthmani: verses[key] })),
  }));
}

/** Verses for keys such as "2:30,7:142", in the order given; unknown keys are skipped. */
export async function loadVerses(keys) {
  const wanted = keys.split(',').map((key) => key.trim()).filter((key) => /^\d+:\d+$/.test(key));
  const surahIds = [...new Set(wanted.map((key) => key.split(':')[0]))];
  const files = await Promise.all(surahIds.map((id) => load(`surahs/${id}`)));
  const verses = Object.assign({}, ...files.map((file) => file.verses));
  return wanted.filter((key) => verses[key]).map((key) => ({ ayah_key: key, text_uthmani: verses[key] }));
}

const idOf = (end) => (typeof end === 'object' ? end.id : end); // the graph view turns ids into nodes

/** Relations of one graph node, outgoing first. */
export function relationsOf(graph, id) {
  const labels = Object.fromEntries(graph.nodes.map((node) => [node.id, node.label]));
  const relations = graph.links
    .map((link) => ({ ...link, source: idOf(link.source), target: idOf(link.target) }))
    .filter((link) => link.source === id || link.target === id)
    .map((link) => ({
      source_slug: link.source,
      source_name_ar: labels[link.source],
      target_slug: link.target,
      target_name_ar: labels[link.target],
      relation_type: link.relation_type,
      // Without an Arabic label the graph repeats the type, which has its own translation
      relation_label_ar: link.label === link.relation_type ? '' : link.label,
      evidence_notes: link.evidence_notes,
    }));
  return [...relations.filter((r) => r.source_slug === id), ...relations.filter((r) => r.source_slug !== id)];
}
