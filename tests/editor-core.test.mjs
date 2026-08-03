import assert from 'node:assert/strict';
import { clamp, cleanText, makeSnapshot, normalizeProject } from '../editor-core.js';

assert.equal(clamp(400, 35, 120), 120);
assert.equal(cleanText('<script>alert(1)</script>'), 'scriptalert(1)/script');
assert.deepEqual(normalizeProject({ pages: 6, title: '<Field>', content: { heading: 'Editable' } }), { pages: 6, title: 'Field', saved: null, content: { heading: 'Editable' } });
assert.equal(normalizeProject({ pages: 1, content: { heading: '<img onerror=alert(1)>' } }).content.heading, 'img onerror=alert(1)');
assert.throws(() => normalizeProject({ pages: 0 }), RangeError);
assert.throws(() => normalizeProject({ pages: 1001 }), RangeError);
const original = { pages: 2, selected: 1, content: { title: 'Before' } };
const copy = makeSnapshot(original); original.content.title = 'After';
assert.equal(copy.content.title, 'Before');
console.log('editor-core: 8 assertions passed');
