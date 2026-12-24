const kind = (p) => ({ html: ['code', 'Page'], csv: ['table-2', 'Spreadsheet'], xlsx: ['table-2', 'Spreadsheet'], png: ['image', 'Picture'], jpg: ['image', 'Picture'], svg: ['image', 'Picture'], py: ['file-code', 'Python script'], docx: ['file-text', 'Word document'], pdf: ['file-text', 'PDF'] })[p.split('.').pop().toLowerCase()] ?? ['file-text', 'File'];
const base = (p) => p.split('/').pop();
const newFolder = () => ({ files: {}, own: new Set(), shut: new Set(), open: false, cur: null, picked: false, big: false, busy: '', v: 1 });

const shownFile = () => (current?.f?.open ? current.f.cur : null);
const textOf = (p) => (p.endsWith('.html') ? FILE_TEXT.page : p.endsWith('.csv') ? FILE_TEXT.csv[p]?.map((r) => r.join(',')).join('\n') : FILE_TEXT.py[p]);
const csvTable = (p) => { const [h, ...r] = FILE_TEXT.csv[p]; return `<table><tr>${h.map((c) => `<th>${c}</th>`).join('')}</tr>${r.map((x) => `<tr>${x.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`; };

const docPages = (p, v) => (/Course survey report\.(docx|pdf)$/.test(p) ? [1, 2, 3, 4].map((n) => `files/outputs/${v === 2 ? '' : 'v1/'}pages/page-${n}.png`) : null);
function preview(f, p) {
  if (docPages(p)) return '';
  const k = p.split('.').pop();
  if (f.own.has(p)) return '<p class="muted">Added by you. The agent can use it from the next message on.</p>';
  if (k === 'html') return f.code ? `<pre>${esc(FILE_TEXT.page)}</pre>` : `<iframe class="pv" src="files/${p}" sandbox="allow-scripts" title="${base(p)}"></iframe>`;
  if (k === 'png') return `<img src="files/${p}" alt="${base(p)}">`;
  if (p === 'course_plan.docx') return `<div class="doc"><h3>Course plan</h3><p>Three courses run in the autumn term. Programming needs the largest room.</p>${csvTable('course_plan.csv')}</div>`;
  if (k === 'docx') return `<div class="doc"><h3>Autumn course survey</h3><p>${FILE_TEXT.doc[f.v === 2 ? 1 : 0]}</p><img src="files/charts/rating_by_course.png" alt="Rating by course"><img src="files/charts/hours_by_course.png" alt="Hours by course"><h4>For discussion on Monday</h4><ul>${FILE_TEXT.points.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
  if (k === 'csv') return csvTable(p);
  return `<pre>${esc(FILE_TEXT.py[p])}</pre>`;
}
function drawFolder(slide) {
  const f = current?.f, focus = document.activeElement?.closest?.('.folder') && document.activeElement.dataset.k;
  qs('.folder')?.remove();
  document.documentElement.classList.toggle('auto-rail', !!f?.open && innerWidth < 1600);
  drawSide();
  if (!f?.open) return;
  if (innerWidth < 1700) qs('.guide')?.remove();
  const dirs = {}, root = [];
  for (const p of Object.keys(f.files).sort()) { const [d, n] = p.split('/'); n ? (dirs[d] ??= []).push(p) : root.push(p); }
  const order = ['outputs', ...Object.keys(dirs).filter((d) => d !== 'outputs')].filter((d) => dirs[d]);
  const row = (p, kid) => `<button class="row ${kid ? 'kid' : ''}" data-k="p:${esc(p)}" ${p === f.cur ? 'aria-current="true"' : ''}>${ic(kind(p)[0])}<span class="trunc">${esc(base(p))}</span></button>`;
  const end = (c) => `<button class="ib big ${c}" data-k="big" aria-label="${f.big ? 'Make smaller' : 'Make larger'}">${ic(f.big ? 'minimize-2' : 'maximize-2')}</button><button class="ib ${c}" data-k="close" aria-label="Close files">${ic('x')}</button>`;
  const all = Object.keys(f.files), flat = all.length < 4 && !all.some((p) => p.includes('/')); if (flat) f.cur ??= all.at(-1);
  const cur = f.cur, doc = cur && docPages(cur, f.v), solo = !flat && f.solo && doc, near = solo ? all.filter((p) => p.split('/')[0] === cur.split('/')[0]) : all, at1 = near.indexOf(cur), pos = (flat || solo) && near.length > 1 ? `<button class="ib" data-k="go:-1" aria-label="Previous file" ${at1 ? '' : 'disabled'}>${ic('chevron-left', 's')}</button><span>${solo || doc ? '' : `${at1 + 1} of ${near.length}`}</span><button class="ib" data-k="go:1" aria-label="Next file" ${at1 < near.length - 1 ? '' : 'disabled'}>${ic('chevron-right', 's')}</button>` : '';
  const el = document.createElement('aside');
  el.className = `folder ${f.big ? 'full' : ''} ${slide ? 'anim' : ''} ${cur && (f.picked || flat) ? 'one' : ''} ${flat || solo ? 'flat' : ''} ${solo ? 'solo' : ''}`; el.setAttribute('aria-label', 'Files of this chat');
  el.innerHTML = `${flat || solo ? '' : `<div class="fh"><h2>Files</h2><span class="trunc muted">${esc(f.busy)}</span><button class="ib" data-k="add" aria-label="Add files">${ic('plus')}</button>${end('')}</div>`}
    <div class="fb">${flat || solo ? '' : `<div class="tree">${order.map((d) => `<button class="row dir" data-k="d:${d}" aria-expanded="${!f.shut.has(d)}">${ic('chevron-down', 's')}${ic('folder')}<span class="trunc">${d}</span></button>${f.shut.has(d) ? '' : dirs[d].map((p) => row(p, 1)).join('')}`).join('')}${root.map((p) => row(p)).join('')}</div>`}
    ${cur ? `<section class="view" aria-label="${esc(base(cur))}"><div class="vh"><button class="ib back1" data-k="${flat ? 'close' : 'back'}" aria-label="${flat ? 'Back to chat' : 'Back to files'}">${ic('chevron-left')}</button><h2 class="trunc">${esc(base(cur))}</h2><span class="k">${kind(cur)[1]}</span><span class="gap"></span>${cur.endsWith('.html') ? `<span class="tabs" role="group" aria-label="Show"><button data-k="page" aria-pressed="${!f.code}">Preview</button><button data-k="code" aria-pressed="${!!f.code}">Code</button></span>` : ''}<span class="pos">${pos}</span>${f.own.has(cur) ? '' : `<a class="ib" href="files/${cur.endsWith('docx') && f.v !== 2 ? cur.replace('outputs/', 'outputs/v1/') : cur}" download aria-label="Download ${esc(base(cur))}">${ic('download')}</a>`}<button class="ib" data-k="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button>${end('only')}</div><div class="vb" tabindex="0" role="region" aria-label="Preview">${preview(f, cur)}</div>${pos ? `<div class="pos low">${pos}</div>` : ''}</section>` : '<section class="view empty muted">Choose a file to see it here.</section>'}</div>`;
  main.after(el);
  if (doc) { const at = f.dv?.p === cur ? f.dv : { page: f.page ?? 1 }; f.page = null; const b = qs('.vb', el); b.classList.add('isdoc'); b.removeAttribute('tabindex'); docView(b, { name: base(cur), pages: doc, ...at, onChange: (x) => { f.dv = { p: cur, ...x }; } }); }
  const addAll = (n) => { n.forEach((x) => { f.files[x] = 1; f.own.add(x); }); drawFolder(); };
  if (focus) (el.querySelector(`[data-k="${CSS.escape(focus)}"]`) || qs('.tree .row', el) || qs('.ib', el)).focus({ preventScroll: true });
  el.onclick = (e) => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const [k, v] = b.dataset.k.split(/:(.*)/s);
    if (k === 'p') Object.assign(f, { cur: v, picked: true, solo: !!docPages(v) });
    if (k === 'd') f.shut.has(v) ? f.shut.delete(v) : f.shut.add(v);
    if (k === 'back') Object.assign(f, { cur: null, picked: false, solo: false });
    if (k === 'big') f.big = !f.big;
    if (k === 'code' || k === 'page') f.code = k === 'code';
    if (k === 'go') Object.assign(f, { cur: near[at1 + +v], picked: true, code: false });
    if (k === 'more') return openMenu(b, [...(!f.own.has(cur) && textOf(cur) ? [{ n: 'Copy', i: 'copy', run: () => { navigator.clipboard?.writeText(textOf(cur)).catch(() => {}); toast('Copied'); } }] : []), ...(cur.endsWith('.html') ? [{ n: 'Reload', i: 'refresh-cw', run: () => drawFolder() }, { n: 'Share', i: 'share-2', run: () => share(base(cur), (f.sharing ??= {})) }] : []), { n: 'Add files', i: 'paperclip', run: () => pickFiles(addAll) }]);
    if (k === 'add') return pickFiles(addAll);
    if (k === 'close') { Object.assign(f, { open: false, big: false }); drawFolder(); drawBar(); drawLog(current); return qs('[data-do=files]')?.focus(); }
    drawFolder(); drawLog(current);
    if (k === 'p' && isPhone()) qs('.back1').focus();
    if (k === 'back') qs('.tree .row').focus();
  };
}

function showFile(p, still, page) {
  Object.assign(current.f, { open: true, solo: !!p, page, dv: null, cur: p || (isPhone() ? null : DOCX in current.f.files ? DOCX : Object.keys(current.f.files)[0]), picked: !!p });
  drawFolder(true); drawBar(); drawLog(current); if (!still) qs(p && isPhone() ? '.back1' : '.folder .row, .folder .ib:not(.back1)')?.focus({ preventScroll: true });
}

function pickFiles(done, full) { const i = Object.assign(document.createElement('input'), { type: 'file', multiple: true }); i.onchange = () => done(full ? [...i.files] : [...i.files].map((x) => x.name)); i.click(); }
