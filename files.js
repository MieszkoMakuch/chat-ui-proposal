const FILES = [['Survey results.xlsx', 48, 'Today', 'Attachment'], ['Course syllabus.docx', 32, 'Today', 'Attachment'], ['open_day_poster.svg', 6, 'Today', 'Image generation', 'files/open_day_poster.svg'], ['Course survey report.docx', 84, 'Yesterday', 'Code workspace'], ['rating_by_course.png', 26, 'Yesterday', 'Code workspace', 'files/charts/rating_by_course.png'], ['hours_by_course.png', 23, 'Yesterday', 'Code workspace', 'files/charts/hours_by_course.png'], ['Budget 2027.xlsx', 61, '18 December', 'Attachment'], ['Interview notes from the second round with the teachers of the evening courses.docx', 41, '16 December', 'Attachment'], ['Study rules.pdf', 1240, '12 December', 'Agents'], ['Reading list.pdf', 310, '9 December', 'Agents'], ['Old scans.pdf', 18400, '2 December', 'Attachment']].map(([n, kb, date, used, src], i) => ({ id: 'f' + i, n, kb, date, used, src, age: i }));
const TRASH = [];
const size = (kb) => (kb >= 1000 ? (kb / 1000).toFixed(1) + ' MB' : kb + ' KB');
const isImage = (f) => kind(f.n)[0] === 'image';
const SORTS = { 'Newest first': (a, b) => a.age - b.age, 'Oldest first': (a, b) => b.age - a.age, 'A to Z': (a, b) => a.n.localeCompare(b.n), 'Z to A': (a, b) => b.n.localeCompare(a.n), 'Largest first': (a, b) => b.kb - a.kb, 'Smallest first': (a, b) => a.kb - b.kb };
let fileNo = 0;
const newFile = (n, kb = 24) => ({ id: 'n' + ++fileNo, n, kb, date: 'Today', used: 'Attachment', age: -fileNo });

function fileList(el, st, opts = {}) {
  const shown = () => FILES.filter((f) => f.n.toLowerCase().includes(st.q.toLowerCase()) && (st.tab === 'All' || isImage(f) === (st.tab === 'Images')) && (!st.used || f.used === st.used)).sort(SORTS[st.sort]);
  const draw = () => {
    const box = qs('.flist', el), l = shown();
    box.className = `flist ${st.grid ? 'fgrid' : ''}`;
    box.innerHTML = l.map((f) => {
      const sel = st.sel.has(f.id), had = opts.has?.(f.n), up = f.up !== undefined;
      return `<div class="frow ${sel ? 'sel' : had ? 'had' : ''}" data-id="${f.id}"><button type="button" class="fmain" role="checkbox" aria-checked="${sel}" ${had || up || f.bad ? 'aria-disabled="true"' : ''} aria-label="${esc(f.n)}, ${size(f.kb)}${had ? ', already added' : ''}"><span class="fpic">${f.src ? `<img src="${f.src}" alt="">` : ic(kind(f.n)[0])}</span><span class="tx"><b title="${esc(f.n)}">${esc(f.n)}</b><small>${up ? `Uploading, ${f.up}%` : f.bad ? '<span class="bad">Not uploaded</span>' : had ? 'Already added' : `${f.date}, ${size(f.kb)}`}</small></span>${up ? `<span class="prog"><i style="width:${f.up}%"></i></span>` : ''}<span class="tick">${ic('check', 's')}</span></button>${f.bad ? '<button type="button" class="btn" data-a="again">Try again</button>' : ''}${opts.more ? `<button type="button" class="ib" data-a="more" aria-haspopup="menu" aria-label="Options: ${esc(f.n)}">${ic('ellipsis')}</button>` : ''}</div>`;
    }).join('') || (FILES.length ? '<div class="none mid"><p>No file matches.</p><button type="button" class="btn" data-a="clear">Clear search and filters</button></div>' : '<div class="none mid"><p>You have no files yet.</p><button type="button" class="btn" data-a="up">Add files from this device</button></div>');
    opts.changed?.();
  };
  const send = (f) => { f.up = 0; delete f.bad; const t = setInterval(() => { f.up += 20; if (f.up >= 100) { clearInterval(t); delete f.up; if (f.kb > 25000 && !f.tried) f.bad = f.tried = true; else if (opts.pick) st.sel.add(f.id); } if (el.isConnected) draw(); }, 200); };
  const upload = (l) => { l.forEach((x) => { const f = newFile(x.name, Math.max(1, Math.round(x.size / 1000))); FILES.unshift(f); send(f); }); draw(); };
  el.innerHTML = `<div class="ftools"><label class="find">${ic('search', 's')}<input placeholder="Search files" aria-label="Search files" value="${esc(st.q)}"></label><span class="tabs" role="group" aria-label="Kind">${['All', 'Images', 'Files'].map((t) => `<button type="button" data-tab="${t}" aria-pressed="${st.tab === t}">${t}</button>`).join('')}</span><span class="gap"></span>${opts.more ? `<button type="button" class="ib" data-a="sort" aria-haspopup="menu" aria-label="Sort and filter" title="Sort and filter">${ic('list-filter')}</button>` : ''}<button type="button" class="ib" data-a="grid" aria-pressed="${st.grid}" aria-label="Show as a grid" title="Show as a grid">${ic('layout-grid')}</button><button type="button" class="btn upl" data-a="up" aria-label="Upload files from this device">${ic('upload', 's')}<span>Upload</span></button></div><div class="flist"></div>`;
  el.ondragover = (e) => { e.preventDefault(); el.classList.add('over'); }; el.ondragleave = (e) => { if (!el.contains(e.relatedTarget)) el.classList.remove('over'); };
  el.ondrop = (e) => { e.preventDefault(); el.classList.remove('over'); upload([...e.dataTransfer.files]); };
  qs('input', el).oninput = (e) => { st.q = e.target.value; draw(); };
  el.onclick = (e) => {
    const t = e.target.closest('[data-tab]'), b = e.target.closest('[data-a]'), r = e.target.closest('.frow'), f = r && FILES.find((x) => x.id === r.dataset.id);
    if (t) { st.tab = t.dataset.tab; el.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-pressed', x === t)); return draw(); }
    if (b) return ({
      up: () => pickFiles(upload, true), again: () => { send(f); draw(); }, more: () => opts.more(b, f, draw),
      grid: () => { st.grid = !st.grid; b.setAttribute('aria-pressed', st.grid); draw(); }, clear: () => { Object.assign(st, { q: '', tab: 'All', used: null }); fileList(el, st, opts); qs('input', el).focus(); },
      sort: () => openMenu(b, [{ head: 'Sort' }, ...Object.keys(SORTS).map((n) => ({ n, one: st.sort === n, run: () => { st.sort = n; draw(); } })), 'hr', { head: 'Used for' }, ...['Anything', ...new Set(FILES.map((x) => x.used))].map((n) => ({ n, one: (st.used ?? 'Anything') === n, run: () => { st.used = n === 'Anything' ? null : n; draw(); } }))]),
    })[b.dataset.a]();
    if (!f || e.target.closest('[aria-disabled]')) return;
    st.sel.has(f.id) ? st.sel.delete(f.id) : st.sel.add(f.id); draw(); qs(`[data-id="${f.id}"] .fmain`, el).focus({ preventScroll: true });
  };
  el.onkeydown = (e) => { const a = [...el.querySelectorAll('.fmain')], i = a.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (i >= 0 && d) { e.preventDefault(); a[i + d]?.focus(); } };
  draw();
  return draw;
}
function yourFiles(box) {
  const st = { q: '', tab: 'All', grid: !isPhone(), sort: 'Newest first', sel: new Set() }, d = dialog('Your files', '<div class="fbox"></div>', '<span class="gap picked" role="status"></span><button class="btn go">Add</button>', 'pickf'), go = qs('.df .go', d); sheet(d);
  fileList(qs('.fbox', d), st, { pick: true, has: (n) => box.files().includes(n), changed: () => { const n = st.sel.size; go.disabled = !n; qs('.picked', d).innerHTML = n ? `${n} selected` : '<a class="btn plain" href="#files">View all files</a>'; } });
  go.onclick = () => { const n = FILES.filter((f) => st.sel.has(f.id)).map((f) => f.n); d.close(); box.add(n); };
  if (!isPhone()) qs('.find input', d).focus();
}
function toTrash(l, draw) {
  const at = l.map((f) => [FILES.indexOf(f), f]).sort((a, b) => a[0] - b[0]); l.forEach((f) => { FILES.splice(FILES.indexOf(f), 1); TRASH.unshift(f); }); draw();
  toast(l.length === 1 ? 'Moved to Trash' : `${l.length} files moved to Trash`, ['Undo', () => { at.forEach(([i, f]) => { TRASH.splice(TRASH.indexOf(f), 1); FILES.splice(i, 0, f); }); draw(); }]);
}
const fileSt = { q: '', tab: 'All', grid: false, sort: 'Newest first', used: null, sel: new Set() };
function filesPage(trash) {
  page(`<a href="#files" ${trash ? '' : 'aria-current="page"'}>Files</a><a href="#files/trash" ${trash ? 'aria-current="page"' : ''}>Trash</a>`, '', '<div class="fbox"></div><div class="selbar" hidden></div>');
  const el = qs('.fbox', main), bar = qs('.selbar', main);
  if (trash) {
    const draw = () => { el.innerHTML = `<div class="flist">${TRASH.map((f, i) => `<div class="frow" data-i="${i}"><span class="fmain"><span class="fpic">${f.src ? `<img src="${f.src}" alt="">` : ic(kind(f.n)[0])}</span><span class="tx"><b>${esc(f.n)}</b><small>Deletes 23 January, ${size(f.kb)}</small></span></span><button class="ib" aria-haspopup="menu" aria-label="Options: ${esc(f.n)}">${ic('ellipsis')}</button></div>`).join('') || '<div class="none mid"><p>Trash is empty.</p></div>'}</div>`; };
    el.onclick = (e) => { const b = e.target.closest('.ib'); if (!b) return; const f = TRASH[b.closest('.frow').dataset.i], out = () => { TRASH.splice(TRASH.indexOf(f), 1); draw(); }; openMenu(b, [{ n: 'Restore', i: 'archive-restore', run: () => { FILES.unshift(f); out(); toast('Restored'); } }, { n: 'Delete permanently', i: 'trash-2', run: () => confirm('Delete permanently?', `${esc(f.n)} cannot be restored.`, 'Delete', out) }]); };
    return draw();
  }
  const one = (b, f, draw) => openMenu(b, [
    { n: 'Preview', i: 'eye', run: () => dialog(f.n, f.src ? `<img class="full1" src="${f.src}" alt="${esc(f.n)}">` : '<p class="muted">This sample file has no preview.</p>', '<button class="btn" data-x>Close</button>') }, { n: 'Download', i: 'download', run: () => (f.src ? Object.assign(document.createElement('a'), { href: f.src, download: f.n }).click() : mock()) },
    { n: 'Details', i: 'info', run: () => dialog('Details', `<dl><dt>Name</dt><dd>${esc(f.n)}</dd><dt>Size</dt><dd>${size(f.kb)}</dd><dt>Storage</dt><dd>Server</dd><dt>Used for</dt><dd>${f.used}</dd></dl>`, '<button class="btn" data-x>Close</button>') }, 'hr', { n: 'Move to Trash', i: 'trash-2', run: () => { fileSt.sel.delete(f.id); toTrash([f], draw); } }]);
  const chosen1 = () => FILES.filter((f) => fileSt.sel.has(f.id));
  const draw = fileList(el, fileSt, { more: one, changed: () => { const n = chosen1().length; bar.hidden = !n; bar.innerHTML = `<span>${n} selected</span><span class="gap"></span><button class="btn plain" data-s="all">Select all</button><button class="btn plain" data-s="none">Clear</button><button class="btn" data-s="trash">${ic('trash-2', 's')}Move to Trash</button>`; } });
  bar.onclick = (e) => { const k = e.target.closest('[data-s]')?.dataset.s; if (!k) return; if (k === 'trash') { const l = chosen1(); fileSt.sel.clear(); return toTrash(l, draw); } if (k === 'all') FILES.forEach((f) => fileSt.sel.add(f.id)); else fileSt.sel.clear(); draw(); };
}
