export const MAX_PAGES = 1000;

export function normalizeProject(input) {
  if (!input || typeof input !== 'object') throw new TypeError('Project must be an object');
  const pages = Number(input.pages);
  if (!Number.isInteger(pages) || pages < 1 || pages > MAX_PAGES) throw new RangeError('Invalid page count');
  const content = {};
  if (input.content && typeof input.content === 'object' && !Array.isArray(input.content)) {
    Object.entries(input.content).slice(0, 5000).forEach(([key, value]) => { content[cleanText(key).slice(0, 100)] = cleanText(value); });
  }
  return {
    pages,
    title: cleanText(input.title || 'Untitled publication'),
    saved: typeof input.saved === 'string' ? input.saved : null,
    content
  };
}

export function cleanText(value) {
  return String(value).replace(/[<>]/g, '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 5000);
}

export function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, Number(value) || 0));
}

export function makeSnapshot(state) {
  return JSON.parse(JSON.stringify({ pages: state.pages, selected: state.selected, content: state.content || {} }));
}
