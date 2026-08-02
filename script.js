const state = { pages: 6, selected: 1, zoom: 72, history: [], future: [], guides: true };
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const pageList = $('#pageList');
const thumbnails = $('#thumbnails');

function renderPages() {
  pageList.innerHTML = '';
  thumbnails.innerHTML = '';
  for (let i = 1; i <= state.pages; i += 1) {
    const item = document.createElement('div');
    item.className = `page-item ${state.selected === i ? 'active' : ''}`;
    item.dataset.page = i;
    item.innerHTML = `<small>${String(i).padStart(2, '0')}</small><div class="mini-page" aria-label="Page ${i}"></div>`;
    pageList.append(item);
  }
  for (let i = 1; i <= state.pages; i += 2) {
    const group = document.createElement('div');
    group.className = `thumb-group ${state.selected === i || state.selected === i + 1 ? 'active' : ''}`;
    group.innerHTML = `<button class="thumb" data-page="${i}" aria-label="Page ${i}"><span>${i}</span></button>${i + 1 <= state.pages ? `<button class="thumb light" data-page="${i + 1}" aria-label="Page ${i + 1}"><span>${i + 1}</span></button>` : ''}`;
    thumbnails.append(group);
  }
  $('#pageCount').textContent = String(state.pages).padStart(2, '0');
}

function snapshot() { state.history.push({ pages: state.pages, selected: state.selected }); state.future = []; }
function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1800); }
function selectPage(page) { state.selected = Number(page); $('#spreadLabel').textContent = state.selected <= 2 ? 'Cover & Contents' : `Pages ${Math.ceil(state.selected / 2) * 2 - 1}–${Math.ceil(state.selected / 2) * 2}`; renderPages(); }
function setZoom(value) { state.zoom = Math.min(120, Math.max(35, value)); $('#spread').style.transform = `scale(${state.zoom / 100})`; $('#zoomOutput').textContent = `${state.zoom}%`; }

document.addEventListener('click', (event) => {
  const page = event.target.closest('[data-page]');
  if (page && !page.classList.contains('paper')) selectPage(page.dataset.page);
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const actions = {
    addPage() { snapshot(); state.pages += 1; state.selected = state.pages; renderPages(); toast('New page added'); },
    undo() { const previous = state.history.pop(); if (!previous) return toast('Nothing to undo'); state.future.push({ pages: state.pages, selected: state.selected }); Object.assign(state, previous); renderPages(); toast('Change undone'); },
    redo() { const next = state.future.pop(); if (!next) return toast('Nothing to redo'); state.history.push({ pages: state.pages, selected: state.selected }); Object.assign(state, next); renderPages(); toast('Change restored'); },
    zoomIn() { setZoom(state.zoom + 8); }, zoomOut() { setZoom(state.zoom - 8); }, fit() { setZoom(innerWidth < 760 ? 54 : 72); },
    guides() { state.guides = !state.guides; $('#spread').classList.toggle('show-guides', state.guides); event.target.closest('button').classList.toggle('active', state.guides); },
    grid() { $('#canvas').style.backgroundImage = event.target.closest('button').classList.toggle('active') ? 'radial-gradient(#c4c4c0 .6px,transparent .6px)' : 'none'; },
    theme() { const root = document.documentElement; root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('monopress-theme', root.dataset.theme); },
    export() { $('#exportDialog').showModal(); },
    save() { localStorage.setItem('monopress-project', JSON.stringify({ pages: state.pages, title: 'The Field Journal', saved: new Date().toISOString() })); toast('Project saved on this device'); },
    new() { if (confirm('Create a new publication? Your saved project will remain on this device.')) { snapshot(); state.pages = 2; state.selected = 1; renderPages(); toast('New publication created'); } },
    open() { $('#fileInput').click(); }, preview() { document.body.classList.toggle('previewing'); toast('Preview mode toggled'); }, gridSettings() { toast('Grid: 6 columns · 4 mm gutter'); }
  };
  actions[action]?.();
});

$('#exportDialog').addEventListener('close', (event) => { if (event.target.returnValue === 'export') toast('Export prepared locally'); });
$('#fileInput').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file || file.size > 5_000_000 || file.type !== 'application/json') return toast('Choose a valid MonoPress JSON file');
  try { const data = JSON.parse(await file.text()); if (!Number.isInteger(data.pages) || data.pages < 1 || data.pages > 1000) throw new Error(); snapshot(); state.pages = data.pages; renderPages(); toast('Project opened safely'); } catch { toast('This project file is not valid'); }
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); $('[data-action="save"]').click(); }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); $(`[data-action="${event.shiftKey ? 'redo' : 'undo'}"]`).click(); }
  if (event.key === 'Escape' && $('#exportDialog').open) $('#exportDialog').close();
});
document.documentElement.dataset.theme = localStorage.getItem('monopress-theme') || 'light';
$('#spread').classList.add('show-guides');
renderPages();
