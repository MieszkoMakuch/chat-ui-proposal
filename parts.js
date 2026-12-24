const field = (label, input, help = '') => `<label class="field"><span>${label}</span>${input}${help ? `<small>${help}</small>` : ''}</label>`;
const inp = (v = '', x = '') => `<input class="inp" value="${esc(v)}" ${x}>`;
let rowId = 0;
function formHtml(defs, v, path = '') {
  return defs.map((f, i) => {
    const [t, label, key, a, b] = f, id = `${path}${i}`, hint = (h) => (h ? `<small>${h}</small>` : '');
    if (t === 'h') return `<h3>${label}</h3>`;
    if (t === 'p') return `<p class="muted">${label}</p>`;
    if (t === 'sw') return `<button type="button" class="sw" role="switch" data-f="${id}" aria-checked="${!!v[key]}"><span>${label}${hint(a)}</span><span class="switch"></span></button>`;
    if (t === 'sel') return `<div class="set"><span>${label}${hint(b)}</span><button type="button" class="btn plain" data-f="${id}" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}: ${esc(v[key] ?? a[0])}">${esc(v[key] ?? a[0])}${ic('chevron-down', 's')}</button></div>`;
    if (t === 'btn') { const n = 'r' + ++rowId; return `<div class="set"><span id="${n}">${label}${hint(typeof b === 'function' ? esc(b()) : b)}</span><button type="button" class="btn" data-f="${id}" id="${n}b" aria-labelledby="${n}b ${n}" ${f[5] ? `aria-haspopup="${f[5]}"` : ''}>${key}</button></div>`; }
    if (t === 'in') return field(label, inp(v[key] ?? '', `data-f="${id}" placeholder="${a ?? ''}" ${/secret|key$/i.test(key) ? 'type="password" autocomplete="off"' : ''}`), b);
    if (t === 'ta') return field(label, `<textarea class="inp" rows="4" data-f="${id}" placeholder="${a ?? ''}">${esc(v[key] ?? '')}</textarea>`, b);
    if (t === 'adv') return `<details class="adv" data-adv="${id}"><summary>${label}${ic('chevron-right', 's')}</summary>${formHtml(key, v, id + '.')}</details>`;
    if (t === 'if') return label(v) ? formHtml(key, v, id + '.') : '';
    return label; 
  }).join('');
}
const fieldAt = (defs, id) => id.split('.').reduce((l, k, i, all) => (i < all.length - 1 ? l[k][2] : l[k]), defs);

function form(el, defs, v, changed = () => {}) {
  const all = () => (typeof defs === 'function' ? defs() : defs);
  const draw = (id) => {
    const open = [...el.querySelectorAll('details[open]')].map((d) => d.dataset.adv);
    el.innerHTML = formHtml(all(), v);
    open.forEach((k) => qs(`[data-adv="${k}"]`, el)?.setAttribute('open', ''));
    if (typeof id === 'string') qs(`[data-f="${id}"]`, el)?.focus();
  };
  el.onclick = (e) => {
    const b = e.target.closest('button[data-f]'); if (!b) return;
    const id = b.dataset.f, [t, , key, a] = fieldAt(all(), id);
    if (t === 'sw') { v[key] = !v[key]; draw(id); changed(key); }
    if (t === 'btn') a(b, () => draw(id));
    if (t === 'sel') choice(b, { title: fieldAt(all(), id)[1], options: a, value: v[key] ?? a[0], done: (n) => { v[key] = n; draw(id); changed(key); } });
  };
  el.oninput = (e) => { if (e.target.dataset.f && /INPUT|TEXTAREA/.test(e.target.tagName)) { const k = fieldAt(all(), e.target.dataset.f)[2]; v[k] = e.target.value; changed(k); } };
  draw();
  return draw;
}

function formDialog(title, defs, v = {}, main = 'Save', done = () => {}, cls = '') {
  const live = main ? structuredClone(v) : v, d = dialog(title, '<div class="form"></div>', main ? `<button class="btn" data-x>Cancel</button><button class="btn go">${main}</button>` : '<button class="btn" data-x>Done</button>', cls);
  form(qs('.form', d), defs, live);
  if (main) qs('.df .go', d).onclick = () => { if (done(live, d) === false) return; Object.assign(v, live); d.close(); };
  d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && main) { e.preventDefault(); qs('.df .go', d).click(); } });
  (qs('.form input, .form textarea', d) ?? qs('.form button', d) ?? qs('.dh .ib', d)).focus();
  return d;
}

function dialog(title, body, foot = '', cls = '') {
  const back = document.activeElement, sel = back?.dataset?.do ? `[data-do="${back.dataset.do}"]` : null, d = document.createElement('dialog');
  d.setAttribute('aria-label', title); d.className = cls;
  d.innerHTML = `<div class="dh"><h2>${esc(title)}</h2><button type="button" class="ib" data-x aria-label="Close">${ic('x')}</button></div><div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ''}`;
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) d.close(); });
  d.addEventListener('close', () => { const t = qs('#toast', d); d.remove(); if (t) topmost().append(t); (back?.isConnected ? back : sel && qs(sel))?.focus?.({ preventScroll: true }); });
  d.insertAdjacentHTML('beforeend', '<div class="say sr" role="status"></div>');
  document.body.append(d); d.showModal();
  
  queueMicrotask(() => { if (!qs('.form', d) || !d.isConnected || d.matches('.sett')) return; const y = Math.round(Math.min(d.offsetTop, innerHeight * .12)); Object.assign(d.style, { marginTop: y + 'px', marginBottom: 'auto', maxHeight: innerHeight - 2 * y + 'px' }); });
  return d;
}
function confirm(title, text, yes, run) {
  const d = dialog(title, `<p>${text}</p>`, `<button class="btn" data-x>Cancel</button><button class="btn go ${/^(Delete|Remove)/.test(yes) ? 'red' : ''}">${yes}</button>`);
  qs('.df .btn', d).focus(); qs('.df .go', d).onclick = () => { d.close(); run(); };
}

function share(name, o, extra = []) {
  o.shared ??= [];
  const d = dialog('Share ' + name, '<div class="shr"></div><div class="form"></div>', `<button class="btn" data-c>${ic('link', 's')}Copy link</button><button class="btn go" data-x>Done</button>`), box = qs('.shr', d);
  const ln = (a, n, end) => `<div class="ln">${a}<span class="gap">${esc(n)}</span>${end}</div>`, role = (k, r) => `<button class="btn plain" data-role="${k}" aria-haspopup="menu" aria-label="Role: ${r}">${r}${ic('chevron-down', 's')}</button>`;
  const draw = () => { box.innerHTML = `<label class="find">${ic('search', 's')}<input placeholder="Add a person or a group" aria-label="Add a person or a group"></label>${ln('<span class="ava">SA</span>', 'Sample account', '<span class="muted end1">Owner</span>')}${o.shared.map(([n, r], i) => ln(`<span class="ava">${esc(n[0])}</span>`, n, role(i, r))).join('')}${ln(`<span class="ava">${ic('users', 's')}</span>`, 'Everyone here', role('all', o.all ?? 'No access'))}`; };
  draw(); form(qs('.form', d), extra, o); qs('input', d).focus();
  box.onkeydown = (e) => { if (e.key === 'Enter' && e.target.value?.trim()) { e.preventDefault(); o.shared.push([e.target.value.trim(), 'Viewer']); draw(); qs('input', d).focus(); } };
  d.addEventListener('click', (e) => {
    if (e.target.closest('[data-c]')) toast('Link copied');
    const b = e.target.closest('[data-role]'); if (!b) return; const k = b.dataset.role;
    openMenu(b, k === 'all' ? ['No access', 'Viewer', 'Editor'].map((n) => ({ n, one: (o.all ?? 'No access') === n, run: () => { o.all = n; draw(); } })) : [...['Viewer', 'Editor', 'Owner'].map((n) => ({ n, one: o.shared[k][1] === n, run: () => { o.shared[k][1] = n; draw(); } })), 'hr', { n: 'Remove', i: 'x', run: () => { o.shared.splice(k, 1); draw(); } }]);
  });
}

const RIGHTS = {};
const rights = (what, more = []) => formDialog(`Who may use ${what}`, [['p', 'Only administrators see this.'], ['sel', 'Role', 'role', ['USER', 'ADMIN']], ['sw', 'Use', 'use'], ['sw', 'Create', 'create'], ['sw', 'Share with people', 'share'], ['sw', 'Share with everyone', 'all'], ...more], (RIGHTS[what] ??= { use: true, create: true }));

function sheet(d) {
  const h = qs('.dh', d); let y = null;
  h.onpointerdown = (e) => { if (isPhone() && !e.target.closest('button')) { y = e.clientY; h.setPointerCapture(e.pointerId); } };
  h.onpointermove = (e) => { if (y !== null) d.style.transform = `translateY(${Math.max(0, e.clientY - y)}px)`; };
  h.onpointerup = h.onpointercancel = (e) => { if (y === null) return; const far = e.clientY - y > 100; y = null; if (far) return d.close(); d.animate([{ transform: d.style.transform }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.22,1,.36,1)' }); d.style.transform = ''; };
}
