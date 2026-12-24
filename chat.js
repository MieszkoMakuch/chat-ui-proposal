let seq = 0, current = null;
const rule = (q, a) => (a ? { html: a.startsWith('<') ? a : `<p>${a}</p>` } : RULES.find(([re]) => re.test(q))[1]);
const done = (spec, by) => ({ by, ...spec });
const CHATS = [...DEMOS.map((d) => ({ ...d, demo: d, day: 0, tags: [], on: d.on && new Set(d.on), msgs: [{ me: 1, x: d.q, files: d.files }] })), ...SAMPLE_CHATS.map(([n, q, a, p]) => ({ id: 'c' + ++seq, n, p: PROJECTS[p], day: 0, tags: [], msgs: [{ me: 1, x: q }, done(rule(q, a), 'Claude Opus 5.6')] }))];
const chat = (id) => CHATS.find((c) => c.id === id);
const quiet = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, quiet() ? 0 : ms));
const redraw = (c) => { drawLog(c); if (current === c) { chatPage.box?.busy(!!c.live); drawQueue(c); drawMeter(c); } };

const grew = (c) => current === c && chatPage.eye.grew();
const part = (m, cls, html = '') => { const e = Object.assign(document.createElement('div'), { className: cls, innerHTML: html }); m.el.append(e); return e; };
const activity = (c, m) => (m.act ??= Motion.activity(m.el, { grew: () => grew(c) }));

async function act(c, m, s, ms, on) {
  const id = ++seq, a = activity(c, m); m.now = id; a.step({ id, ...s }); await wait(ms); if (!on()) return false;
  a.done(id); m.now = null; return true;
}

function rest(m) { if (m.now) m.act.drop(m.now); m.act?.finish(); m.act = m.now = null; }
async function write(c, m, html, on, to = part(m, 'now')) {
  if (quiet()) to.innerHTML = html; else { m.pen = Motion.write(to, html, { grew: () => grew(c) }); await m.pen.done; m.pen = null; }
  grew(c); return on();
}
const NO = '<p>All right, I did nothing. Tell me if you want to change it.</p>';
const says = (m) => (m.denied ? NO : m.part ? `<p>Done for ${m.part[0]}. I skipped the other${m.part[1] > 1 ? ' ' + m.part[1] : ' one'}, as you asked.</p>` : m.html ?? `<p>${m.p}</p>`);
const asking = (m, calls = m.ask.calls) => ({ ...(({ doing, did }) => ({ doing, done: did }))(Approve.say(m.ask, calls)), icon: `assets/marks/${m.ask.mark}.svg`, args: calls.map((x) => JSON.stringify(x.args, null, 2)).join('\n') });

async function answer(c, by, sib) {
  const spec = rule(c.msgs.at(-1).x), m = { by, ...structuredClone(spec), el: document.createElement('div'), live: true }, run = (c.run = (c.run ?? 0) + 1), on = () => c.run === run;
  if (sib) { m.sib = sib; sib.push(m); if (m.p2 && sib.length % 2 === 0) m.p = m.p2; }
  if (c.vs) { m.duo = [by, c.vs].map((n, i) => ({ by: n, html: i ? `<p>${spec.vs ?? spec.p2 ?? 'This is a sample answer of the second model.'}</p>` : spec.html ?? `<p>${spec.p}</p>` })); m.p = m.duo.map((d) => `${d.by}: ${d.html.replace(/<[^>]+>/g, '')}`).join('\n\n'); m.html = undefined; }
  c.msgs.push(m); c.live = m; redraw(c);
  if (m.duo) return both(c, m, on);
  if (m.steps) {
    c.f ??= newFolder(); if (m.steps[0].say) { activity(c, m).thinking(); await wait(500); if (!on()) return; }
    for (const s of m.steps) {
      if (s.say) { rest(m); if (!(await write(c, m, `<p>${s.say}</p>`, on))) return; }
      c.f.busy = s.run; if (current === c && c.f.open) drawFolder();
      if (!(await act(c, m, { doing: s.run, done: s.did, icon: 'terminal' }, 950, on))) return;
      if (!s.files) continue;
      const first = !Object.keys(c.f.files).length && !isPhone();
      s.files.forEach((p) => (c.f.files[p] = 1));
      if (s.files.includes(DOCX) && m.v) c.f.v = m.v;
      if (first) c.f.open = true;
      if (!c.f.picked) c.f.cur = isPhone() ? null : s.files.at(-1);
      if (current === c) { drawFolder(first); drawBar(); }
    }
    c.f.busy = '';
  } else if (m.img) {
    const ready = act(c, m, { doing: 'Creating image', done: 'Created image', icon: 'image' }, 4500, on), box = part(m, 'pic', '<canvas class="dots" role="img" aria-label="The image is being created"></canvas>');
    grew(c); if (box.isConnected) m.reveal = dots(box.firstChild); if (!(await ready)) return;
    m.shown = true; if (box.isConnected && m.reveal) await m.reveal(m.img); if (box.isConnected || on()) showPicture(m); if (!on()) return;
  } else if (m.web) { if (!(await act(c, m, { doing: 'Searching the web', done: 'Searched the web', icon: 'globe' }, 1700, on))) return; const box = m.act.box; rest(m); box.outerHTML = Cite.searchRow(); }
  else if (m.ask) {
    activity(c, m).thinking(); await wait(500); if (!on()) return; rest(m);
    if (m.ask.say && !(await write(c, m, `<p>${m.ask.say}</p>`, on))) return;
    if (!c.allow) { rest(m); m.waiting = true; m.live = false; c.live = null; redraw(c); return void (qs('#live').textContent = 'The answer waits for your permission'); }
    if (!(await act(c, m, asking(m), 900, on))) return;
  } else {
    activity(c, m).thinking();
    if (m.think) { const t = part(m, 'muted'); if (!(await write(c, m, `<p>${m.think}</p>`, on, t))) return; await wait(300); if (!on()) return; t.outerHTML = thoughts(m); } else { await wait(500); if (!on()) return; }
  }
  await tell(c, m, on);
}

const showPicture = (m) => { const box = m.el && qs('.pic', m.el); if (box?.querySelector('.dots')) { box.innerHTML = picture(m); box.firstChild.classList.add('fresh'); } };

const duo = (m, full) => `<div class="duo">${m.duo.map((d, k) => `<section aria-label="${esc(d.by)}"><div class="from">${brand(d.by)}${esc(d.by)}</div><div class="now">${full ? d.html : ''}</div><button class="btn plain" data-m="pick" data-k="${k}" ${full ? '' : 'hidden'}>${ic('git-branch-plus', 's')}Go on with this answer</button></section>`).join('')}</div>`;
async function both(c, m, on) {
  m.el.innerHTML = duo(m); const w = [...m.el.querySelectorAll('.now')];
  if (quiet()) w.forEach((x, k) => (x.innerHTML = m.duo[k].html));
  else {
    const l = w.map((x) => Motion.activity(x, { grew: () => grew(c) })); l.forEach((a) => a.thinking()); await wait(500); l.forEach((a) => a.finish()); if (!on()) return;
    const pens = w.map((x, k) => Motion.write(x, m.duo[k].html, { grew: () => grew(c) })); m.pen = { stop: () => pens.forEach((p) => p.stop()) }; await Promise.all(pens.map((p) => p.done)); m.pen = null;
  }
  if (!on()) return; m.el.querySelectorAll('[data-m=pick]').forEach((b) => (b.hidden = false)); finish(c, m);
}
async function tell(c, m, on) { rest(m); if (await write(c, m, says(m), on)) finish(c, m); }

function resume(c, m) { Object.assign(m, { waiting: false, cut: false, live: true }); m.el ??= Object.assign(document.createElement('div'), { innerHTML: m.ask ? `<p>${m.ask.say}</p>` : '' }); c.live = m; const run = (c.run = (c.run ?? 0) + 1); redraw(c); return () => c.run === run; }
function finish(c, m) {
  m.live = false; c.live = null; c.used = Math.min(199, usedOf(c) + (m.size ?? 1.2)); redraw(c); if (current === c && c.f?.open) drawFolder();
  if (current === c) offer(c);
  qs('#live').textContent = 'The answer is ready';
  if (current !== c) { c.isNew = true; drawSide(); }
  const next = c.queue?.shift(); if (next) send(c, next.x, next.files, m.by);
}

function stop(c, cut) {
  c.run = (c.run ?? 0) + 1; const m = c.live; c.live = null; if (c.f) c.f.busy = '';
  if (!m) return; m.live = false; m.pen?.stop(); rest(m);
  if (!cut) return void (m.el = null);
  m.cut = true; if (m.shown) showPicture(m); else qs('.pic', m.el)?.remove(); m.said = [...m.el.querySelectorAll('.now')].map((x) => x.innerHTML).join('');
}

function version(c, i, step) {
  const m = c.msgs[i], to = m.sib[m.sib.indexOf(m) + step]; if (!to) return;
  stop(c); m.tail = c.msgs.splice(i + 1); c.msgs[i] = to; c.msgs.push(...(to.tail ?? [])); redraw(c);
}
function replace(c, i) { stop(c); const old = c.msgs[i]; old.tail = c.msgs.splice(i).slice(1); return (old.sib ??= [old]); }

const act1 = (d, i, n, x = '') => `<button class="ib" data-m="${d}" aria-label="${n}" title="${n}" ${x}>${ic(i, 's')}</button>`;
const tile = (f, end = '') => `<span class="chip"><span class="fpic">${ic(kind(f)[0])}</span><span class="tx"><b class="trunc">${esc(f)}</b><small>${kind(f)[1]}</small></span>${end}</span>`;
const versions = (m) => { const n = m.sib?.length, k = n && m.sib.indexOf(m); return n > 1 ? `<span class="vers"><button class="ib" data-m="prev" aria-label="Previous version" ${k ? '' : 'disabled'}>${ic('chevron-left', 's')}</button>${k + 1}/${n}<button class="ib" data-m="next" aria-label="Next version" ${k < n - 1 ? '' : 'disabled'}>${ic('chevron-right', 's')}</button></span>` : ''; };
const steered = (x) => `<p class="steer">${ic('zap', 's')}${esc(x)}</p>`;
const fold = (icon, title, body) => `<details class="step"><summary>${ic(icon)}${title}${ic('chevron-right', 's')}</summary>${body}</details>`;
function mine(m, i) {
  if (m.edit) return `<form class="msg edit" data-i="${i}"><textarea aria-label="Edit your message">${esc(m.x)}</textarea><div><button type="button" class="btn" data-m="cancel">Cancel</button><button type="button" class="btn" data-m="keep">Save</button><button class="btn go">Send</button></div></form>`;
  return `<div class="msg me ${m.sib?.length > 1 ? 'hasv' : ''}" data-i="${i}">${m.files?.length ? `<div class="chips">${m.files.map((f) => (current?.f?.files[f] ? tile(f).replace('<span class="chip"', `<button class="chip" data-m="show" data-p="${esc(f)}" ${f === shownFile() ? 'aria-current="true"' : ''}`).replace(/<\/span>$/, '</button>') : tile(f))).join('')}</div>` : ''}<p>${esc(m.x)}</p><div class="acts">${versions(m)}${act1('copy', 'copy', 'Copy')}${act1('edit', 'lc-edit', 'Edit message')}</div></div>`;
}
const picture = (m) => `<figure class="made"><button data-m="zoom" aria-label="Open the picture"><img src="${m.img}" alt="Poster: Open day, 14 May"></button><span><a class="ib" href="${m.img}" download aria-label="Download the picture" title="Download">${ic('arrow-down-to-line', 's')}</a><button class="ib" data-m="zoom" aria-label="Full screen" title="Full screen">${ic('maximize-2', 's')}</button></span></figure>`;
const thoughts = (m) => fold('lightbulb', 'Thoughts', `<p class="muted">${m.think}</p>`);

function theirs(m, i, last) {
  let work = m.think ? thoughts(m) : '', group = [];
  const settle = () => { if (group.length) work += fold('terminal', group.length === 1 ? group[0] : `Used ${group.length} tools`, `<ul>${group.map((x) => `<li>${x}</li>`).join('')}</ul>`); group = []; };
  (m.steps ?? []).forEach((s) => { if (s.say) { settle(); work += `<p>${s.say}</p>`; } group.push(s.did); }); settle();
  if (m.steer) work += steered(m.steer);
  if (m.web) work += Cite.searchRow();
  if (m.ask && !m.denied) work += `<p>${m.ask.say}</p><div class="step used">${ic(m.ask.mark)}${m.did ?? Approve.say(m.ask, m.ask.calls).did}</div>`;
  const body = m.el ? '' : m.duo ? duo(m, true) : m.cut ? m.said : m.waiting ? `<p>${m.ask.say}</p>` : work + (m.img ? picture(m) : '') + `<div class="now">${says(m)}</div>`;
  const gives = m.give && !m.live && !m.cut ? [m.give].flat() : [], href = (p) => 'files/' + (m.v === 2 ? p : p.replace('outputs/', 'outputs/v1/')), open = (p) => `data-m="show" data-p="${p}" ${p === shownFile() ? 'aria-current="true"' : ''}`;
  const files = gives.map((p) => (docPages(p, m.v) ? docCard({ name: base(p), kind: kind(p)[1], pages: docPages(p, m.v), href: href(p), open: open(p) }) : `<div class="fcard"><button ${open(p)}>${ic(kind(p)[0])}<span class="tx"><b>${base(p)}</b><small>${m.kind ?? kind(p)[1]}</small></span></button><a class="ib" href="${href(p)}" download aria-label="Download ${base(p)}">${ic('download')}</a></div>`)).join('') + (gives.length && !m.kind ? `<button class="all" data-m="show" data-p="">${ic('folder', 's')}All files (${Object.keys(current.f.files).length})${ic('chevron-right', 's')}</button>` : '');
  const acts = m.live || m.waiting ? '' : `<div class="acts">${versions(m)}${m.cut ? '<button class="btn" data-m="go">Continue</button>' : ''}${act1('read', 'lc-volume', 'Read aloud')}${act1('copy', 'copy', 'Copy')}${act1('rate', m.rate || 'thumbs', m.rate ? `Remove rating: ${m.rate === 'thumbs-up' ? 'good' : 'bad'} response` : 'Rate this response', m.rate ? 'aria-pressed="true"' : 'aria-haspopup="menu"')}${last ? act1('again', 'lc-regenerate', 'Regenerate') : ''}${act1('more', 'ellipsis', 'More', 'aria-haspopup="menu"')}</div>`;
  return `<div class="msg ai" data-i="${i}">${m.duo ? '' : `<div class="from">${brand(m.by)}${esc(m.by)}</div>`}<div class="lv">${body}</div><div class="end">${m.waiting ? askCard(m) : ''}${m.cut ? '<p class="muted">You stopped this answer.</p>' : ''}${files}${acts}${m.rate && m.open && !m.live ? opinion(m) : ''}</div></div>`;
}

const askCard = () => '<div class="apr"></div>';
const mountAsk = (c, m, n) => { const b = qs('.apr', n); if (b) Approve.mount(b, { by: 'Claude', ...m.ask, ui: (m.ui ??= { on: m.ask.calls.map(() => true), open: new Set(), edit: null, reply: null }) }, (list) => decide(c, m, list)); };

async function decide(c, m, list) {
  const yes = list.filter((x) => /approve|edit/.test(x.decision)); m.ui = null; if (list.some((x) => x.scope)) c.allow = true;
  m.denied = !yes.length; m.part = yes.length && yes.length < list.length ? [yes.length, list.length - yes.length] : null; if (yes.length) m.did = Approve.say(m.ask, yes.map((x) => x.call)).did;
  c.decided?.(!!yes.length); const on = resume(c, m); if (!yes.length) return tell(c, m, on); if (await act(c, m, asking(m, yes.map((x) => x.call)), 1100, on)) tell(c, m, on);
}

function drawLog(c) {
  const log = current === c && qs('.log'); if (!log) return;
  const near = log.scrollHeight - log.scrollTop - log.clientHeight < 200;
  c.msgs.forEach((m, i) => {
    const html = m.note ? noteRow(m) : m.me ? mine(m, i) : theirs(m, i, i === c.msgs.length - 1), old = log.children[i], same = old?.m === m; if (same && old.html === html) return;
    const t = document.createElement('template'); t.innerHTML = html; const n = document.importNode(t.content.firstChild, true); if (m.waiting) mountAsk(c, m, n);
    if (same && m.el?.parentElement === qs('.lv', old)) { old.dataset.i = i; old.html = html; return qs('.end', old).replaceWith(qs('.end', n)); }
    Object.assign(n, { m, html }); if (m.el) qs('.lv', n).append(m.el);
    if (old) old.replaceWith(n); else log.append(n);
    const cv = qs('.dots', n); if (cv && cv.isConnected) m.reveal = dots(cv);
    const ta = qs('.edit textarea', n); if (ta) ta.style.height = ta.scrollHeight + 'px';
  });
  while (log.children.length > c.msgs.length) log.lastChild.remove();
  if (near || c.live) grew(c);
}
function copyChat(c, n, to = c.msgs.length) { return { id: 'c' + ++seq, n, p: c.p, day: 0, tags: [...c.tags], agent: c.agent, on: c.on && new Set(c.on), used: c.used, msgs: c.msgs.slice(0, to).map((m) => ({ ...m, sib: undefined, el: undefined, live: false })), f: c.f && { ...c.f, files: { ...c.f.files }, open: false } }; }
function branch(c, i) { const n = (c.made = copyChat(c, c.demo ? 'Student project, second idea' : c.n, i + 1)); CHATS.splice(CHATS.findLastIndex((x) => x.demo) + 1, 0, n); location.hash = 'chat/' + n.id; toast('This is a new chat with everything up to that answer.', ['Go back', () => (location.hash = 'chat/' + c.id)]); }

const REASONS = { 'thumbs-up': ['Accurate and Reliable', 'Creative Solution', 'Clear and Well-Written', 'Attention to Detail'], 'thumbs-down': ["Didn't match my request", 'Inaccurate or incorrect answer', 'Poor style or tone', 'Expected an image', 'Refused without reason', 'Lacked useful information', 'Other issue'] };
const opinion = (m) => { const q = m.rate === 'thumbs-up' ? 'What did you like?' : 'What went wrong?'; return `<div class="opin ${m.open === true ? 'm-new' : ''}" role="group" aria-label="${q}"><div class="oh"><b>${q}</b><button class="ib" data-m="oskip" aria-label="Close">${ic('x', 's')}</button></div><div class="ors" role="group" aria-label="Reason">${REASONS[m.rate].map((r) => `<button class="sg" data-m="reason" data-r="${esc(r)}" aria-pressed="${m.why.tag === r}">${r}</button>`).join('')}</div>${m.why.tag ? `<div class="odet"><textarea class="inp" rows="1" maxlength="500" aria-label="Add details" placeholder="Add details">${esc(m.why.text ?? '')}</textarea><button class="btn go" data-m="osend">Send</button></div>` : ''}</div>`; };
const dropRating = (m) => { if (!m.why?.tag) delete m.rate; m.open = false; };
function messageClick(e, c) {
  const b = e.target.closest('[data-m]'); if (!b) return;
  const i = +b.closest('.msg').dataset.i, m = c.msgs[i], focus = (k) => qs(`[data-i="${i}"] [data-m=${k}]`)?.focus();
  ({
    copy: () => { navigator.clipboard?.writeText(m.me ? m.x : b.closest('.msg').innerText).catch(() => {}); Motion.swap(b, 'copy', 'check'); qs('#live').textContent = 'Copied'; },
    code: () => { navigator.clipboard?.writeText(qs('pre', b.closest('.code')).textContent).catch(() => {}); Motion.swap(b, 'copy', 'check'); qs('#live').textContent = 'Copied'; },
    read: mock, prev: () => { version(c, i, -1); focus('prev'); }, next: () => { version(c, i, 1); focus('next'); },
    edit: () => { c.msgs.forEach((x) => delete x.edit); m.edit = 1; redraw(c); const t = qs('.edit textarea'); t.focus(); t.setSelectionRange(1e6, 1e6); },
    cancel: () => { delete m.edit; redraw(c); focus('edit'); }, keep: () => { m.x = qs('.edit textarea').value.trim() || m.x; delete m.edit; redraw(c); focus('edit'); },
    pick: () => { const d = m.duo[b.dataset.k], n = copyChat(c, c.n, i); n.msgs.push(done({ html: d.html }, d.by)); CHATS.splice(CHATS.findLastIndex((x) => x.demo) + 1, 0, n); location.hash = 'chat/' + n.id; toast(`A new chat with the answer of ${d.by}`, ['Go back', () => (location.hash = 'chat/' + c.id)]); },
    show: () => showFile(b.dataset.p), go: () => { const on = resume(c, m); if (m.el.lastChild?.className === 'now') m.el.lastChild.remove(); tell(c, m, on); },
    zoom: () => dialog('Open day poster', `<img class="full1" src="${m.img}" alt="Poster: Open day, 14 May">`, `<a class="btn" href="${m.img}" download>${ic('download', 's')}Download</a>`, 'big1'),
    
    rate: () => { if (m.rate) { delete m.rate; delete m.open; redraw(c); focus('rate'); return void (qs('#live').textContent = 'Rating removed'); } openMenu(b, [['Good response', 'thumbs-up'], ['Bad response', 'thumbs-down']].map(([n, icon]) => ({ n, i: icon, run: () => { Object.assign(m, { rate: icon, why: {}, open: true }); redraw(c); qs('.opin')?.scrollIntoView({ block: 'nearest' }); focus('reason'); }}))); },
    reason: () => { m.open = 1; m.why.text = qs('.opin textarea')?.value; m.why.tag = b.dataset.r; qs('#live').textContent = 'Rating saved'; const i = REASONS[m.rate].indexOf(b.dataset.r); redraw(c); document.querySelectorAll('[data-m=reason]')[i].focus(); },
    oskip: () => { dropRating(m); redraw(c); focus('rate'); }, osend: () => { m.why.text = qs('.opin textarea').value.trim(); m.open = false; redraw(c); focus('rate'); toast('Thank you'); },
    again: () => { const s = replace(c, i); answer(c, m.by, s); },
    more: () => openMenu(b, [{ n: 'Branch in new chat', i: 'git-fork', run: () => branch(c, i) }, { n: 'Usage', i: 'coins', val: kTok(usedOf(c)) + ' tokens', card: usageCard(c) }, 'hr', { n: 'Delete message', i: 'trash-2', run: () => { stop(c); const [gone] = c.msgs.splice(i, 1); redraw(c); toast('Message deleted', ['Undo', () => { c.msgs.splice(i, 0, gone); redraw(c); }]); } }]),
  })[b.dataset.m]();
}
function send(c, x, files, by) {
  stop(c); c.msgs.push({ me: 1, x, files }); if (files?.length && c.f) files.forEach((f) => { c.f.files[f] = 1; c.f.own.add(f); });
  redraw(c); if (current === c) chatPage.eye.back(); answer(c, by);
}

function drawQueue(c) {
  const el = qs('.queue'); if (!el) return; const q = c.queue ?? [];
  el.innerHTML = q.map((x, i) => `<div data-q="${i}">${ic('clock', 's')}<span class="trunc">${esc(x.x)}</span><button class="btn plain" data-a="now">Send now</button><button class="ib" data-a="edit" aria-label="Edit">${ic('pencil', 's')}</button><button class="ib" data-a="rm" aria-label="Remove">${ic('x', 's')}</button></div>`).join('');
  el.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const [x] = q.splice(b.closest('[data-q]').dataset.q, 1), by = c.live?.by ?? 'Claude Opus 5.6'; drawQueue(c); if (b.dataset.a === 'now') send(c, x.x, x.files, by); if (b.dataset.a === 'edit') chatPage.box.set(x.x); };
}

const KEYS = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘⇧U' : 'Ctrl+Shift+U';
const extra = { project: null, skill: null, vs: null };

const versus = (b) => Object.values(MODELS).map((x) => ({ n: x.n, one: extra.vs === x.n, run: () => { extra.vs = extra.vs === x.n ? null : x.n; if (current) current.vs = extra.vs; tags(b); } }));
const usable = () => PLUGINS.filter((p) => p.state === 'on');
const TOOLS = [['Web Search', 'globe', 'Find current information'], ['Run Code', 'terminal', 'Work with data and files'], ['File Search', 'file-search', 'Look into long documents'], ['Memory', 'brain', 'Use what it knows about you'], ['Artifacts', 'shapes', 'Make pages and documents']];

const switches = () => [...TOOLS.map(([n, i, d]) => ({ n, i, d })), ...usable().map((p) => ({ n: p.n, i: p.mark || 'plug', d: p.d, plugin: 1 }))];
const lastOn = new Set(PLUGINS.filter((p) => p.state === 'on' && p.chat !== false).map((p) => p.n));
const onSet = () => (current ? (current.on ??= new Set(lastOn)) : lastOn), isOn = (n) => onSet().has(n);

const plus = (b, box, at) => {
  const hint = (x) => (isPhone() ? '' : x), all = switches(), row = (x) => ({ n: x.n, i: x.i, hint: hint(x.d), sw: 1, on: isOn(x.n), run: (v) => { onSet()[v ? 'add' : 'delete'](x.n); tools(b); } });
  openMenu(b, [
    { n: 'Add photos and files', i: 'paperclip', hint: hint('or drop them here'), val: hint(KEYS), run: () => pickFiles(box.add) },
    { n: 'Your files', i: 'folder-open', hint: hint('Files you added before'), run: () => yourFiles(box) },
    ...(box.agent() ? [] : [{ head: 'Tools' }, ...all.filter((x) => !x.plugin).map(row), { head: 'Plugins', end: 'View all', run: () => (location.hash = 'plugins') }, ...all.filter((x) => x.plugin).map(row)]), 'hr',
    ...(box.agent() ? [] : [{ n: 'Second model', i: 'columns-2', hint: hint('Two answers side by side'), sub: () => versus(b) }]),
    { n: 'Project', i: 'folders', hint: hint('Keep this chat in a project'), sub: () => PROJECTS.map((p) => ({ n: p.n, i: 'folders', one: extra.project === p, run: () => { extra.project = extra.project === p ? null : p; tags(b); } })) },
  ], true, at);
};

function tools(b, agent = !!Composer.now?.agent()) {
  const bar = b.closest('.cbar'), box = qs('.tools', bar), name = qs('.pick .trunc', bar), all = agent ? [] : switches().filter((x) => isOn(x.n));
  const l = all.length > 6 ? [...all.slice(0, 5), { n: '+' + (all.length - 5) }] : all, still = quiet() || !box.dataset.drawn; box.dataset.drawn = 1;
  const old = [...box.children].filter((x) => !x.inert), pop = (x, back) => x.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.22,1,.36,1)', direction: back ? 'reverse' : 'normal', fill: back ? 'forwards' : 'none' });
  for (const x of l) if (!old.some((o) => o.dataset.o === x.n)) { const e = Object.assign(document.createElement('span'), { className: 'tool', title: x.n, innerHTML: x.i ? ic(x.i, 's') : x.n }); e.dataset.o = x.n; box.append(e); if (!still) pop(e); }
  for (const o of old) if (!l.some((x) => x.n === o.dataset.o)) { if (still) o.remove(); else { o.inert = true; pop(o, true).onfinish = () => { o.remove(); box.hidden = !box.children.length; }; } }
  l.forEach((x, i) => { const o = [...box.children].find((o) => o.dataset.o === x.n && !o.inert); o.style.order = i; o.classList.toggle('last', i === l.length - 1); });
  box.hidden = !box.children.length; box.setAttribute('aria-label', `${all.length} ${all.length === 1 ? 'tool' : 'tools'} on: ${all.map((x) => x.n).join(', ')}`);
  const cut = () => name.scrollWidth > name.clientWidth;
  bar.classList.remove('short', 'nolevel', 'stack'); for (const k of ['short', 'nolevel', 'stack']) if (cut()) bar.classList.add(k);
  box.onclick = (e) => plus(b, Composer.now, e.target.closest('.tool')?.dataset.o);
}

function tags(b) {
  const el = qs('.tags', b.closest('.cbar')), t = (k, i, n, text) => `<button type="button" class="tag" data-t="${k}" aria-label="Turn off: ${esc(n)}" title="Turn off: ${esc(n)}">${ic(i, 's')}${text ? `<span class="trunc">${esc(n)}</span>` : ''}</button>`;
  tools(b); el.innerHTML = (extra.vs ? t('vs', 'columns-2', extra.vs, 1) : '') + (extra.skill ? t('skill', 'blocks', extra.skill, 1) : '') + (extra.project ? t('project', 'folders', extra.project.n, 1) : '');
  el.onclick = (e) => { const x = e.target.closest('[data-t]'); if (x) { extra[x.dataset.t] = null; if (x.dataset.t === 'vs' && current) current.vs = null; tags(b); b.focus(); } };
}

const slash = () => [...PROMPTS.map((p) => ({ n: p.n, i: 'book-open', hint: '/' + p.cmd, d: p.d, run: (box) => usePrompt(p, box) })), ...SKILLS.filter((s) => s.on !== false).map((s) => ({ n: s.n, i: 'blocks', hint: 'Skill', d: s.d, run: (box) => { extra.skill = s.n; box.set(''); tags(qs('[data-plus]')); } }))];
const atList = () => [...AGENTS.map((a) => ({ n: a.n, i: 'bot', hint: 'Agent', d: a.desc, run: (box) => box.use(a) })), ...Object.entries(MODELS).map(([k, m]) => ({ n: m.n, icon: brand(m.n), hint: 'Model', d: m.d, run: (box) => box.use(null, k) }))];
function usePrompt(p, box) {
  const names = [...new Set([...p.x.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))], put = (v) => box.set(p.x.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] || k));
  if (!names.length) return put({});
  formDialog(p.n, names.map((k) => ['in', k[0].toUpperCase() + k.slice(1), k]), {}, 'Use', (v) => void setTimeout(() => put(v)));
}

function offer(c) { const i = c && !c.live && c.msgs.length > 1 ? SURVEY.indexOf(c.msgs.findLast((m) => m.me).x) : -1; if (i >= 0 && SURVEY[i + 1]) chatPage.box.offer(SURVEY[i + 1]); }

let agent = null; 
const face = (a, c = '') => `<span class="face ${c}">${a.pic ? `<img src="${a.pic}" alt="">` : a.n?.trim() ? esc([...a.n.trim()][0].toUpperCase()) : ic('plus')}</span>`;
function drawBar() {
  const c = current, f = c?.f && Object.keys(c.f.files).length;
  qs('.bar').innerHTML = `${burger}<h1 class="sr">${c ? esc(c.n) : 'New chat'}</h1><span class="gap"></span>${c ? `${f ? `<button class="ib" data-do="files" aria-pressed="${c.f.open}" aria-label="Files of this chat" title="Files of this chat">${ic('folder')}</button>` : ''}<a class="ib mobile" href="#new" aria-label="New chat">${ic('square-pen')}</a><button class="ib desk" data-do="share" aria-label="Share" title="Share">${ic('share-2')}</button><button class="ib" data-do="chatmenu" aria-haspopup="menu" aria-label="Chat options">${ic('ellipsis')}</button>` : `<button class="ib" data-do="temp" aria-pressed="${!!extra.temp}" aria-label="Temporary chat" title="Temporary chat">${ic('hat-glasses')}</button>`}`;
}
const title = (x) => (x.length > 34 ? x.slice(0, 32).trim() + '…' : x);
function newChat(x, files, by, more = {}) {
  const n = { id: 'c' + ++seq, n: title(x), msgs: [], day: 0, tags: [], ...more }; if (extra.temp) n.temp = 1; n.vs = extra.vs; n.on = new Set(lastOn);
  CHATS.splice(CHATS.findLastIndex((x) => x.demo) + 1, 0, n); Object.assign(extra, { project: null, skill: null, temp: false }); agent = null; location.hash = 'chat/' + n.id; route(); send(n, x, files, by);
}
function chatPage(c) {
  current = c; c?.msgs.forEach((m) => m.open && dropRating(m));
  const a = c?.agent ?? (c ? null : agent);
  main.onclick = null;
  main.innerHTML = `<div class="bar"></div><div class="chat ${c ? '' : 'land'}">${c ? `<div class="log" tabindex="0" role="region" aria-label="Conversation"></div><button class="ib down1" aria-label="Go to the end" hidden>${ic('chevron-down')}</button>` : a ? `<div class="hello">${face(a, 'xl')}<h2>${esc(a.n)}</h2>${a.desc ? `<p class="muted">${esc(a.desc)}</p>` : ''}${a.starters?.length ? `<div class="sts">${a.starters.map((x) => `<button class="btn" data-say="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}</div>` : '<h2 class="hello">How can I help you?</h2>'}<div class="cwrap"><div class="queue"></div><div class="c"></div><p class="foot">AI can make mistakes. Check important information.</p></div></div>`;
  Object.assign(extra, { temp: false, skill: null, vs: c?.vs ?? null, ...(c && { project: null }) });
  drawBar();
  if (c?.demo) queueMicrotask(() => play(c));
  const go = (x, files, by, how) => {
    if (!c) return newChat(x, files, by, { agent: a ?? undefined, p: extra.project ?? undefined });
    if (c.live && how === 'steer') { c.live.steer = x; part(c.live, '', steered(x)); return grew(c); }
    if (c.live && how !== 'now') { (c.queue ??= []).push({ x, files }); return drawQueue(c); }
    send(c, x, files, by);
  };
  const box = (chatPage.box = Composer(qs('.c'), { agent: a, onSend: go, onPlus: plus, onStop: () => { stop(c, true); redraw(c); box.text.focus(); } }));
  tags(qs('[data-plus]')); if (!c?.demo) offer(c);
  if (c) {
    const log = qs('.log'), end = qs('.down1'); chatPage.eye = Motion.follow(log); redraw(c); log.scrollTop = 1e6; log.onclick = (e) => messageClick(e, c);
    log.onscroll = () => { end.hidden = log.scrollHeight - log.scrollTop - log.clientHeight < 160; }; end.onclick = () => { chatPage.eye.back(); box.text.focus(); };
    log.onsubmit = (e) => { e.preventDefault(); const i = +e.target.dataset.i, x = qs('textarea', e.target).value.trim(); if (!x) return; const old = c.msgs[i], by = c.msgs[i + 1]?.by ?? 'Claude Opus 5.6'; delete old.edit; const s = replace(c, i), m = { me: 1, x, files: old.files, sib: s }; s.push(m); c.msgs.push(m); answer(c, by); };
    log.onkeydown = (e) => { if (e.key === 'Escape' && e.target.closest('.opin')) return qs('[data-m=oskip]', log).click(); if (!e.target.closest('.edit')) return; if (e.key === 'Escape') qs('[data-m=cancel]', log).click(); if (e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'TEXTAREA') { e.preventDefault(); e.target.form.requestSubmit(); } };
  } else {
    main.querySelectorAll('[data-say]').forEach((b) => (b.onclick = () => go(b.dataset.say, [], a.n)));
    if (!isPhone()) box.text.focus();
  }
  drawFolder();
}
