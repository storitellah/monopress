import { clamp, makeSnapshot, normalizeProject } from './editor-core.js';

const state = { pages: 6, selected: 1, zoom: 72, history: [], future: [], guides: true, content: {}, activeElement: null };
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const pageList = $('#pageList');
const thumbnails = $('#thumbnails');
let templateCatalog = [];

function renderPages() {
  pageList.replaceChildren(); thumbnails.replaceChildren();
  for (let i = 1; i <= state.pages; i += 1) {
    const item = document.createElement('button'); item.className = `page-item ${state.selected === i ? 'active' : ''}`; item.dataset.page = i;
    item.innerHTML = `<small>${String(i).padStart(2, '0')}</small><span class="mini-page" aria-label="Page ${i}"></span>`; pageList.append(item);
  }
  for (let i = 1; i <= state.pages; i += 2) {
    const group = document.createElement('div'); group.className = `thumb-group ${state.selected === i || state.selected === i + 1 ? 'active' : ''}`;
    group.innerHTML = `<button class="thumb" data-page="${i}" aria-label="Page ${i}"><span>${i}</span></button>${i + 1 <= state.pages ? `<button class="thumb light" data-page="${i + 1}" aria-label="Page ${i + 1}"><span>${i + 1}</span></button>` : ''}`; thumbnails.append(group);
  }
  $('#pageCount').textContent = String(state.pages).padStart(2, '0');
}

function snapshot() { state.history.push(makeSnapshot(state)); state.future = []; }
function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1800); }
function selectPage(page) { state.selected = Number(page); $('#spreadLabel').textContent = state.selected <= 2 ? 'Cover & Contents' : `Pages ${Math.ceil(state.selected / 2) * 2 - 1}–${Math.ceil(state.selected / 2) * 2}`; renderPages(); }
function setZoom(value) { state.zoom = clamp(value, 35, 120); $('#spread').style.transform = `scale(${state.zoom / 100})`; $('#zoomOutput').textContent = `${state.zoom}%`; }
function restore(data) { Object.assign(state, data); renderPages(); }

function makeEditable() {
  const selectors = '.paper h1,.paper header span,.paper footer span,.paper footer b,.cover-title,.vertical-note,.issue,.feature-art>span,.feature-art p,.content-grid li span,.content-grid li b,.selected-caption span,.selected-caption strong';
  $$(selectors).forEach((element, index) => {
    element.contentEditable = 'true'; element.spellcheck = true; element.dataset.editableId = `element-${index}`; element.tabIndex = 0;
    const saved = state.content[element.dataset.editableId]; if (saved) element.textContent = saved;
  });
}

function chooseElement(element) {
  $$('.editor-selected').forEach((node) => node.classList.remove('editor-selected'));
  state.activeElement = element; element.classList.add('editor-selected');
  const style = getComputedStyle(element); $('#fontSize').value = Math.round(parseFloat(style.fontSize)); $('#lineHeight').value = Math.round(parseFloat(style.lineHeight)) || '';
  $('#letterSpacing').value = parseFloat(style.letterSpacing) || 0; $('#elementOpacity').value = Math.round(parseFloat(style.opacity) * 100); $('#opacityValue').value = `${$('#elementOpacity').value}%`;
}

function updateActive(property, value) { if (!state.activeElement) return toast('Select editable content first'); snapshot(); state.activeElement.style[property] = value; }

function showLibraryPanel(name) {
  $$('.rail-tabs button').forEach((button) => button.classList.toggle('active', button.dataset.panel === name));
  $$('[data-library-panel]').forEach((panel) => { panel.hidden = panel.dataset.libraryPanel !== name; });
  if (name === 'templates') loadTemplates();
}

async function loadTemplates() {
  if (!templateCatalog.length) {
    try {
      const response = await fetch('./templates/catalog.json');
      if (!response.ok) throw new Error('Template request failed');
      templateCatalog = (await response.json()).templates || [];
      const categories = [...new Set(templateCatalog.map((template) => template.category))];
      $('#templateCategory').insertAdjacentHTML('beforeend', categories.map((category) => `<option>${category}</option>`).join(''));
    } catch { return toast('Template library could not be loaded'); }
  }
  renderTemplates();
}

function renderTemplates() {
  const query = $('#templateSearch').value.trim().toLowerCase(); const category = $('#templateCategory').value;
  const matches = templateCatalog.filter((template) => (!category || template.category === category) && (!query || `${template.title} ${template.category}`.toLowerCase().includes(query))).slice(0, 40);
  $('#templateList').innerHTML = matches.map((template) => `<button class="template-card" data-template="${template.id}"><span class="template-preview"><i></i><i></i><i></i></span><b>${template.title}</b><small>${template.category} · ${template.grid}</small></button>`).join('') || '<p class="panel-help">No matching templates.</p>';
}

function insertElement(type) {
  const page = $('.paper[data-page="1"]');
  if (type === 'image') return $('#imageInput').click();
  snapshot(); const element = document.createElement('div'); const id = `custom-${Date.now()}`;
  element.className = `canvas-object object-${type}`; element.dataset.editableId = id; element.contentEditable = type !== 'rule'; element.tabIndex = 0;
  const labels = { text: 'Type your text', quote: '“A considered pull quote belongs here.”', caption: 'CAPTION — Add context here', fact: '01\nKey fact or finding', rule: '' };
  element.innerText = labels[type] ?? 'Editable content'; page.append(element); state.content[id] = element.innerText; chooseElement(element); toast(`${type[0].toUpperCase() + type.slice(1)} inserted`);
}

function insertShape(type) {
  snapshot(); const shape = document.createElement('div'); shape.className = `canvas-object canvas-shape shape-${type}`; shape.tabIndex = 0; shape.setAttribute('role', 'img'); shape.setAttribute('aria-label', `${type} shape`); $('.paper[data-page="1"]').append(shape); chooseElement(shape); toast(`${type} inserted`);
}

function applyTemplate(id) {
  const template = templateCatalog.find((item) => item.id === id); if (!template) return;
  snapshot(); $('.cover-title').innerText = template.title.toUpperCase(); state.content[$('.cover-title').dataset.editableId] = $('.cover-title').innerText;
  $('.cover-page').dataset.grid = template.grid; toast(`${template.title} applied — all content remains editable`); showLibraryPanel('pages');
}

document.addEventListener('focusin', (event) => { const editable = event.target.closest('[data-editable-id]'); if (editable) chooseElement(editable); });
document.addEventListener('input', (event) => {
  const editable = event.target.closest('[data-editable-id]'); if (editable) { state.content[editable.dataset.editableId] = editable.innerText; return; }
  const controls = { fontSize: ['fontSize', `${event.target.value}px`], lineHeight: ['lineHeight', `${event.target.value}px`], letterSpacing: ['letterSpacing', `${event.target.value}px`], fontFamily: ['fontFamily', event.target.value], fontWeight: ['fontWeight', event.target.value], elementOpacity: ['opacity', event.target.value / 100], elementColor: ['color', event.target.value], positionX: ['left', `${event.target.value}px`], positionY: ['top', `${event.target.value}px`], elementWidth: ['width', `${event.target.value}px`], elementHeight: ['height', `${event.target.value}px`] };
  const setting = controls[event.target.id]; if (setting) { updateActive(...setting); if (event.target.id === 'elementOpacity') $('#opacityValue').value = `${event.target.value}%`; if (event.target.id === 'elementColor') $('#colorValue').textContent = event.target.value.toUpperCase(); }
});

document.addEventListener('click', (event) => {
  const sectionTitle = event.target.closest('.section-title'); if (sectionTitle) { const section = sectionTitle.closest('section'); section.classList.toggle('section-collapsed'); sectionTitle.setAttribute('aria-expanded', String(!section.classList.contains('section-collapsed'))); }
  const inspectorTab = event.target.closest('.inspector-tabs button'); if (inspectorTab) { $$('.inspector-tabs button').forEach((button) => button.classList.toggle('active', button === inspectorTab)); if (inspectorTab.textContent.trim() === 'Prototype') toast('Prototype links are available in preview mode'); }
  if (event.target.closest('.timeline .collapse')) document.querySelector('.timeline').classList.toggle('timeline-collapsed');
  const panelButton = event.target.closest('[data-panel]'); if (panelButton) showLibraryPanel(panelButton.dataset.panel);
  const template = event.target.closest('[data-template]'); if (template) applyTemplate(template.dataset.template);
  const insert = event.target.closest('[data-insert]'); if (insert) insertElement(insert.dataset.insert);
  const shape = event.target.closest('[data-shape]'); if (shape) insertShape(shape.dataset.shape);
  const master = event.target.closest('[data-master]'); if (master) { $('.layers li:last-child b').textContent = master.dataset.master === 'none' ? 'No master' : `Master — ${master.dataset.master}`; toast(`${master.querySelector('b').textContent} applied`); }
  const page = event.target.closest('[data-page]'); if (page && !page.classList.contains('paper')) selectPage(page.dataset.page);
  const align = event.target.closest('[data-align]'); if (align) updateActive('textAlign', align.dataset.align);
  const action = event.target.closest('[data-action]')?.dataset.action; if (!action) return;
  const actions = {
    addPage() { snapshot(); state.pages += 1; state.selected = state.pages; renderPages(); toast('New editable page added'); },
    undo() { const previous = state.history.pop(); if (!previous) return toast('Nothing to undo'); state.future.push(makeSnapshot(state)); restore(previous); toast('Change undone'); },
    redo() { const next = state.future.pop(); if (!next) return toast('Nothing to redo'); state.history.push(makeSnapshot(state)); restore(next); toast('Change restored'); },
    zoomIn() { setZoom(state.zoom + 8); }, zoomOut() { setZoom(state.zoom - 8); }, fit() { setZoom(innerWidth < 760 ? 54 : 72); },
    guides() { state.guides = !state.guides; $('#spread').classList.toggle('show-guides', state.guides); event.target.closest('button').classList.toggle('active', state.guides); },
    grid() { $('#canvas').classList.toggle('grid-hidden'); event.target.closest('button').classList.toggle('active'); },
    theme() { const root = document.documentElement; root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('monopress-theme', root.dataset.theme); },
    export() { $('#exportDialog').showModal(); },
    save() { const project = normalizeProject({ pages: state.pages, title: 'The Field Journal', saved: new Date().toISOString(), content: state.content }); localStorage.setItem('monopress-project', JSON.stringify(project)); toast('All editable content saved locally'); },
    new() { if (confirm('Create a new publication?')) { snapshot(); state.pages = 2; state.selected = 1; state.content = {}; makeEditable(); renderPages(); } },
    open() { $('#fileInput').click(); }, preview() { document.body.classList.toggle('previewing'); toast('Preview mode toggled'); }, gridSettings() { toast('Grid: 6 columns · 4 mm gutter'); },
    showTemplates() { showLibraryPanel('templates'); }, masterPages() { $('#masterDialog').showModal(); }, uploadImage() { $('#imageInput').click(); }, newMaster() { toast('New editable master created'); },
    saveLayout() { const saved = JSON.parse(localStorage.getItem('monopress-layouts') || '[]'); saved.push({ name: `Field Journal spread ${saved.length + 1}`, saved: new Date().toISOString() }); localStorage.setItem('monopress-layouts', JSON.stringify(saved)); $('#savedLayouts').innerHTML = saved.map((layout) => `<button class="saved-card">${layout.name}<small>Saved locally</small></button>`).join(''); toast('Spread saved to your library'); }
  }; actions[action]?.();
});

$('#fileInput').addEventListener('change', async (event) => { const file = event.target.files[0]; if (!file || file.size > 5_000_000 || file.type !== 'application/json') return toast('Choose a valid MonoPress JSON file'); try { snapshot(); const project = normalizeProject(JSON.parse(await file.text())); Object.assign(state, project); makeEditable(); renderPages(); toast('Editable project opened'); } catch { toast('This project file is not valid'); } });
$('#imageInput').addEventListener('change', (event) => { const file = event.target.files[0]; if (!file || file.size > 12_000_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return toast('Choose a JPG, PNG, or WebP under 12 MB'); const image = document.createElement('img'); image.className = 'canvas-object canvas-image'; image.alt = file.name.replace(/\.[^.]+$/, ''); image.src = URL.createObjectURL(file); image.onload = () => URL.revokeObjectURL(image.src); $('.paper[data-page="1"]').append(image); chooseElement(image); toast('Image placed on the page'); event.target.value = ''; });
$('#templateSearch').addEventListener('input', renderTemplates); $('#templateCategory').addEventListener('change', renderTemplates);
$('#exportDialog').addEventListener('close', (event) => { if (event.target.returnValue === 'export') toast('Export prepared locally'); });
document.addEventListener('keydown', (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); $('[data-action="save"]').click(); } if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); $(`[data-action="${event.shiftKey ? 'redo' : 'undo'}"]`).click(); } });
document.documentElement.dataset.theme = localStorage.getItem('monopress-theme') || 'light'; $('#spread').classList.add('show-guides'); makeEditable(); renderPages();
