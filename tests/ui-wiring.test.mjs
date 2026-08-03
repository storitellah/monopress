import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const script = await readFile(new URL('../script.js', import.meta.url), 'utf8');
const catalog = JSON.parse(await readFile(new URL('../templates/catalog.json', import.meta.url), 'utf8'));

for (const panel of ['pages', 'templates', 'images', 'assets', 'shapes', 'saved']) {
  assert.match(html, new RegExp(`data-panel="${panel}"`), `${panel} tab must exist`);
  assert.match(html, new RegExp(`data-library-panel="${panel}"`), `${panel} panel must exist`);
}
for (const action of ['showTemplates', 'masterPages', 'uploadImage', 'saveLayout']) {
  assert.match(html, new RegExp(`data-action="${action}"`), `${action} button must exist`);
  assert.match(script, new RegExp(`${action}\\(\\)`), `${action} handler must exist`);
}
assert.equal(catalog.templates.length, 250);
assert.equal(new Set(catalog.templates.map(({ id }) => id)).size, 250);
console.log('ui-wiring: 22 assertions passed');
