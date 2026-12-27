/** Search over the index that `/search.json` serves. Runs in the browser. */
export interface SearchItem {
  path: string;
  title: string;
  description: string;
  tags: string[];
  date: string;
  text: string;
}

const normalize = (text: string) => text.normalize('NFC').toLowerCase();

export const splitTerms = (query: string) => normalize(query).split(/\s+/).filter(Boolean);

/**
 * Posts that contain every term, best match first. Terms match inside words,
 * because Korean attaches particles to them ("카프카를").
 */
export function search(items: SearchItem[], terms: string[]): SearchItem[] {
  if (terms.length === 0) return [];
  return items
    .map((item) => {
      const fields: [string, number][] = [
        [item.title, 8], [item.tags.join(' '), 4], [item.description, 2], [item.text, 1],
      ];
      const texts = fields.map(([text, weight]) => [normalize(text), weight] as const);
      const scores = terms.map((term) =>
        texts.reduce((sum, [text, weight]) => sum + (text.includes(term) ? weight : 0), 0));
      return { item, score: scores.includes(0) ? 0 : scores.reduce((a, b) => a + b, 0) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

/** The description, or the part of the text around the first match when the description has none. */
export function snippet({ description, text }: SearchItem, terms: string[]): string {
  const has = (value: string) => terms.some((term) => normalize(value).includes(term));
  if (has(description) || !has(text)) return description;
  const at = Math.min(...terms.map((term) => normalize(text).indexOf(term)).filter((i) => i >= 0));
  const start = Math.max(0, at - 50);
  return `${start > 0 ? '…' : ''}${text.slice(start, at + 110)}…`;
}
