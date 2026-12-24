const TAGS = ['Teaching', 'Grants', 'Lab', 'Reports'];

const INFO = { 'Travel budget': [1, ['Grants']], 'Grading criteria': [2, ['Teaching']], 'Lab rules': [4, ['Lab']], 'Seminar invitation': [5], 'Reading list': [9, ['Teaching']], 'Meeting notes': [12, ['Reports']], 'Lecture slides': [2, ['Teaching']], 'Oral exam questions': [9, ['Teaching']], 'Method section': [12, ['Grants']] };
CHATS.forEach((c) => { [c.day, c.tags = []] = INFO[c.n] ?? [0]; });
CHATS.push({ id: 'old1', n: 'Budget for the summer school', day: 210, tags: ['Grants'], archived: true, msgs: [{ me: 1, x: 'Which costs belong in the budget of a summer school?' }, done({ p: 'Rooms, meals, travel of the speakers and printed materials. Add ten percent for changes.' }, 'Claude Opus 5.6')] });
const list = { sort: 'Last used', inProjects: false };

const SORT = { 'Last used': (a, b) => a.day - b.day, Created: (a, b) => (a.made ?? a.day) - (b.made ?? b.day), Title: (a, b) => a.n.localeCompare(b.n) };

const chatList = () => rowsOf(CHATS.filter((c) => !c.temp && !c.archived && !c.pin && !c.demo && (!c.p || list.inProjects)).sort((x, y) => SORT[list.sort](x, y) || 0));

const WHEN = { 'Any time': 1e9, Today: 1, 'Last 7 days': 7, 'Last 30 days': 30, 'Last year': 365 };
const plain = (m) => (m.x ?? m.p ?? m.html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const reg = (q) => new RegExp('(' + q.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(...)s$/i, '$1s?')).join('|') + ')', 'gi');
const lit = (t, q) => (q ? t.split(reg(q)).map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join('') : esc(t));

function cut(t, q) { const i = t.search(reg(q)), a = i < 60 ? 0 : t.lastIndexOf(' ', i - 40) + 1; return (a ? '… ' : '') + lit(t.slice(a, a + 150), q) + (t.length > a + 150 ? ' …' : ''); }
const age = (d) => (d < 1 ? 'Today' : d < 2 ? 'Yesterday' : d < 7 ? 'Last 7 days' : d < 30 ? 'Last 30 days' : 'Older');
const NONE = () => ({ tags: [], when: 'Any time', files: false, shared: false, archived: false });
function search() {
  if (qs('dialog.sd')) return; if (root.classList.contains('drawer')) drawer(false);
  const back = document.activeElement, d = document.createElement('dialog'), f = NONE();
  let q = '', at = 0, hits = [];
  d.className = 'sd'; d.setAttribute('aria-label', 'Search chats');
  d.innerHTML = `<div class="sf">${ic('search')}<button class="tok" data-clear hidden></button><input inputmode="search" placeholder="Search chats" aria-label="Search chats" role="combobox" aria-expanded="true" aria-controls="hits" aria-autocomplete="list" autocomplete="off"><button class="ib" data-x aria-label="Close">${ic('x')}</button></div><div class="flt" role="group" aria-label="Bookmarks and filters"></div><div class="res" id="hits" role="listbox" aria-label="Chats"></div>`;
  document.body.append(d); d.showModal();
  const $ = (s) => qs(s, d), input = $('input'), filters = document.createElement('button');
  filters.className = 'ft'; filters.dataset.filters = ''; filters.setAttribute('aria-haspopup', 'menu'); filters.setAttribute('aria-label', 'Filters'); filters.innerHTML = ic('sliders-horizontal', 's') + '<span>Filters</span>';
  const chosen = () => [...f.tags, f.when === 'Any time' ? '' : f.when, f.files && 'With files', f.shared && 'Shared', f.archived && 'Archived'].filter(Boolean), clean = () => !chosen().length;
  
  function bars() {
    const t = $('.tok'), row = $('.flt'), l = chosen();
    t.hidden = !l.length; t.innerHTML = `<span class="trunc">${esc(l.join(', '))}</span>${ic('x', 's')}`; t.setAttribute('aria-label', 'Clear: ' + l.join(', '));
    row.hidden = !TAGS.length;
    row.innerHTML = TAGS.slice(0, 4).map((n) => `<button class="ft" aria-pressed="${f.tags.includes(n)}" data-tag="${esc(n)}">${esc(n)}</button>`).join('') + '<button class="ft" data-more aria-haspopup="menu">More</button><span class="gap"></span>';
    if (TAGS.length && !isPhone()) row.append(filters); else $('[data-x]').before(filters); 
  }
  function draw() {
    hits = [];
    for (const c of CHATS) {
      if (c.temp || !!c.archived !== f.archived || (f.tags.length && !c.tags.some((t) => f.tags.includes(t))) || (c.day ?? 0) >= WHEN[f.when] || (f.files && !c.f && !c.msgs.some((m) => m.files?.length || m.img)) || (f.shared && !c.link && !c.shown)) continue;
      if (!q.trim()) { hits.push({ c }); continue; }
      const found = c.msgs.map((m, i) => i).filter((i) => reg(q).test(plain(c.msgs[i])));
      if (found.length || reg(q).test(c.n)) hits.push({ c, i: found[0], more: found.length - 1 });
    }
    hits.sort((a, b) => SORT[list.sort](a.c, b.c) || 0); at = 0;
    let last = '';
    $('.res').innerHTML = hits.map(({ c, i, more }, k) => {
      const g = list.sort === 'Title' ? '' : age(c.day ?? 0), h = g !== last ? `<h3 role="presentation">${g}</h3>` : ''; last = g;
      return `${h}<a class="hit1" role="option" tabindex="-1" id="hit${k}" data-hit="${k}" href="#chat/${c.id}"><span class="tx"><span class="t">${lit(c.n, q)}</span>${i == null ? '' : `<span class="s">${c.msgs[i].me ? 'You: ' : ''}${cut(plain(c.msgs[i]), q)}</span>`}</span>${more > 0 ? `<span class="w">+${more}</span>` : c.p ? `<span class="w">${esc(c.p.n)}</span>` : ''}</a>`;
    }).join('') || `<p class="none">${q.trim() ? `Nothing found for “${esc(q.trim())}”.` : 'No chats with these filters.'}${clean() ? '' : ' <button class="btn" data-clear>Clear filters</button>'}</p>`;
    qs('#live').textContent = `${hits.length} chats`; move(0);
  }
  function move(n) {
    if (!hits.length) return input?.removeAttribute('aria-activedescendant');
    at = (n + hits.length) % hits.length;
    d.querySelectorAll('.hit1').forEach((e, i) => { e.classList.toggle('on', i === at && !isPhone()); e.setAttribute('aria-selected', i === at); });
    input?.setAttribute('aria-activedescendant', 'hit' + at); if (n) $('#hit' + at).scrollIntoView({ block: 'nearest' }); if (!at) $('.res').scrollTop = 0;
  }
  
  function go(k) { const { c, i } = hits[k]; d.dataset.go = 1; d.close(); if (location.hash === '#chat/' + c.id) route(true); else location.hash = 'chat/' + c.id; setTimeout(() => { route(); const m = i == null ? null : qs(`.log [data-i="${i}"]`); if (m) { m.scrollIntoView({ block: 'center' }); m.classList.add('flash'); m.tabIndex = -1; m.focus({ preventScroll: true }); } }, 60); }
  const again = (sel) => { bars(); draw(); (qs(sel, d) ?? input ?? $('[data-x]')).focus(); };
  const set = (x) => { Object.assign(f, x); bars(); draw(); }, tag = (n) => (f.tags.includes(n) ? f.tags.filter((t) => t !== n) : [...f.tags, n]);
  const edit = () => editBookmarks(() => { f.tags = f.tags.filter((t) => TAGS.includes(t)); again('[data-more]'); });
  d.onclick = (e) => {
    if (e.target === d || e.target.closest('[data-x]')) return d.close();
    const h = e.target.closest('[data-hit]'); if (h) { e.preventDefault(); return go(+h.dataset.hit); }
    const b = e.target.closest('button'), s = b?.dataset; if (!b) return;
    if (s.tag) { set({ tags: tag(s.tag) }); return (input ?? $(`[data-tag="${s.tag}"]`)).focus(); }
    if ('clear' in s) { set(NONE()); return (input ?? $('[data-x]')).focus(); }
    if ('more' in s) return openMenu(b, [...TAGS.slice(4).map((n) => ({ n, i: 'bookmark', on: f.tags.includes(n), run: () => set({ tags: tag(n) }) })), ...(TAGS.length > 4 ? ['hr'] : []), { n: 'Edit bookmarks', i: 'pencil', run: edit }]);
    if ('filters' in s) return openMenu(b, [
      { n: 'Date', i: 'calendar', val: f.when, sub: () => Object.keys(WHEN).map((n) => ({ n, one: f.when === n, run: () => set({ when: n }) })) },
      { n: 'With files', i: 'paperclip', on: f.files, run: (v) => set({ files: v }) }, { n: 'Shared', i: 'share-2', on: f.shared, run: (v) => set({ shared: v }) }, { n: 'Archived', i: 'archive', on: f.archived, run: (v) => set({ archived: v }) }, 'hr',
      { n: 'Sort', i: 'arrow-up-down', val: list.sort, sub: () => Object.keys(SORT).map((n) => ({ n, one: list.sort === n, run: () => { list.sort = n; draw(); drawSide(); } })) },
      { n: 'Project chats in the side bar', i: 'folders', on: list.inProjects, run: (v) => { list.inProjects = v; drawSide(); } }]);
  };
  d.onkeydown = (e) => {
    if (e.target.closest('.menu')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return d.close(); }
    if (!/^(ArrowDown|ArrowUp|Enter)$/.test(e.key) || (e.key === 'Enter' && e.target.closest('button'))) return;
    e.preventDefault(); if (e.key === 'Enter') return hits.length && go(at);
    move(at + (e.key === 'ArrowDown' ? 1 : -1)); input?.focus();
  };
  let t; if (input) input.oninput = () => { clearTimeout(t); t = setTimeout(() => { q = input.value; draw(); }, 120); };
  d.onclose = () => { d.remove(); if (!d.dataset.go && back?.isConnected) back.focus(); };
  bars(); draw(); input.focus();
}

function newBookmark(c) {
  const d = dialog('New bookmark', field('Name', inp('', 'maxlength="128"')), '<button class="btn" data-x>Cancel</button><button class="btn go">Add</button>'), i = qs('input', d);
  const ok = () => { const n = i.value.trim(); if (!n) return i.focus(); if (!TAGS.includes(n)) TAGS.push(n); if (c && !c.tags.includes(n)) c.tags.push(n); d.close(); drawSide(); toast(c ? `Added to ${n}` : 'Bookmark added'); };
  i.focus(); qs('.go', d).onclick = ok; i.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
}
const bookmarkItem = (c) => ({ n: 'Bookmarks', i: 'bookmark', val: c.tags.length || '', sub: () => [...TAGS.map((t) => ({ n: t, on: c.tags.includes(t), run: (v) => { c.tags = v ? [...c.tags, t] : c.tags.filter((x) => x !== t); drawSide(); } })), ...(TAGS.length ? ['hr'] : []), { n: 'New bookmark', i: 'plus', run: () => newBookmark(c) }] });

function editBookmarks(done) {
  const d = dialog('Edit bookmarks', '<ul class="ebs"></ul><div class="addb"><input class="inp" placeholder="New bookmark" aria-label="New bookmark" maxlength="128"><button class="btn" data-add>Add</button></div>'), ul = qs('.ebs', d);
  let edit = -1;
  const count = (t) => CHATS.filter((c) => c.tags.includes(t)).length;
  const draw = (focus) => {
    ul.innerHTML = TAGS.map((t, i) => (i === edit ? `<li class="eb"><input class="inp" value="${esc(t)}" aria-label="Name" maxlength="128"><button class="btn" data-a="ok" data-i="${i}">Save</button></li>` : `<li class="eb"><span class="n trunc">${esc(t)}</span><span class="val">${count(t)}</span>${[['up', 'arrow-up', 'Move up', !i], ['down', 'arrow-up', 'Move down', i === TAGS.length - 1], ['edit', 'pencil', 'Rename'], ['del', 'trash-2', 'Delete']].map(([a, icon, n, dis]) => `<button class="ib" data-a="${a}" data-i="${i}" aria-label="${n}: ${esc(t)}" title="${n}" ${dis ? 'disabled' : ''} ${a === 'down' ? 'style="rotate:180deg"' : ''}>${ic(icon, 's')}</button>`).join('')}</li>`)).join('') || '<p class="muted">Bookmarks are labels that group your chats.</p>';
    if (focus) qs(focus, d)?.focus();
  };
  const save = () => { const i = edit, n = qs('.inp', ul).value.trim(), old = TAGS[i]; if (n && !TAGS.some((t, k) => t === n && k !== i)) { TAGS[i] = n; CHATS.forEach((c) => (c.tags = c.tags.map((t) => (t === old ? n : t)))); } edit = -1; draw(`[data-a=edit][data-i="${i}"]`); drawSide(); };
  ul.onclick = (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return; const i = +b.dataset.i, a = b.dataset.a;
    if (a === 'ok') return save();
    if (a === 'edit') { edit = i; draw('.eb .inp'); return qs('.eb .inp', d).select(); }
    if (a === 'del') { 
      const li = b.closest('li'); li.innerHTML = `<span class="n">Delete “${esc(TAGS[i])}”? Its ${count(TAGS[i])} chats stay.</span><button class="btn plain" data-no>Cancel</button><button class="btn" data-yes style="color:var(--bad)">Delete</button>`; qs('[data-no]', li).focus();
      qs('[data-no]', li).onclick = (x) => { x.stopPropagation(); draw(`[data-a=del][data-i="${i}"]`); }; qs('[data-yes]', li).onclick = (x) => { x.stopPropagation(); const [t] = TAGS.splice(i, 1); CHATS.forEach((c) => (c.tags = c.tags.filter((y) => y !== t))); draw('.addb .inp'); drawSide(); }; return;
    }
    const k = a === 'up' ? i - 1 : i + 1; [TAGS[i], TAGS[k]] = [TAGS[k], TAGS[i]]; draw(`[data-a=${a}][data-i="${k}"]:not(:disabled)`); if (!ul.contains(document.activeElement)) qs(`[data-a=edit][data-i="${k}"]`, ul).focus(); drawSide();
  };
  ul.onkeydown = (e) => { if (edit < 0) return; if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const i = edit; edit = -1; draw(`[data-a=edit][data-i="${i}"]`); } };
  const add = () => { const x = qs('.addb .inp', d), n = x.value.trim(); if (n && !TAGS.includes(n)) TAGS.push(n); x.value = ''; x.focus(); draw(); drawSide(); };
  qs('[data-add]', d).onclick = add; qs('.addb .inp', d).onkeydown = (e) => { if (e.key === 'Enter') add(); };
  d.addEventListener('close', () => done?.()); draw();
}
