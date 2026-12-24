const main = qs('#main'), side = qs('#side'), root = document.documentElement;
const isRail = () => !isPhone() && (root.classList.contains('rail') || root.classList.contains('auto-rail'));
const burger = `<button class="ib mobile" data-do="menu" aria-label="Open menu">${ic('panel-left-open')}</button>`;
const closeMenus = () => document.dispatchEvent(new PointerEvent('pointerdown'));
let at = 'new', moreOpen = false;
const closed = {}, openP = {};
const MAIN = [['new', 'New chat', 'square-pen'], ['plugins', 'Plugins', 'plug'], ['agents', 'Agents', 'bot']];

const MORE = [['files', 'Files', 'files'], ['prompts', 'Prompts', 'book-open'], ['automations', 'Automations', 'workflow'], ['artifacts', 'Artifacts', 'shapes'], ['marketplace', 'Marketplace', 'store'], ['insights', 'Insights', 'chart-no-axes-column'], ['parameters', 'Parameters', 'sliders-horizontal']];
const more = () => MORE.filter(([id]) => id !== 'parameters' || /^(new|chat)/.test(at));

const topmost = () => [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
const announce = (t) => { (qs(':scope > .say', topmost()) ?? qs('#live')).textContent = t; };
function toast(text, action) {
  qs('#toast')?.remove();
  const el = Object.assign(document.createElement('div'), { id: 'toast', textContent: text });
  if (action) el.append(Object.assign(document.createElement('button'), { textContent: action[0], onclick: () => { el.remove(); action[1](); } }));
  setTimeout(() => { topmost().append(el); announce(text); });
  setTimeout(() => el.remove(), 5000);
}
const mock = () => toast('Not part of this mockup');

const tabset = (l, on) => `<span class="tabs" role="group" aria-label="Show">${l.map((t) => `<button type="button" data-tab="${t}" aria-pressed="${t === on}">${t}</button>`).join('')}</span>`;
const pressTab = (e) => { const t = e.target.closest('[data-tab]'); if (!t) return null; t.parentElement.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-pressed', x === t)); return t.dataset.tab; };

const here = (id) => (at === id || (id === 'plugins' && /^skills/.test(at)) || (/^(agents|plugins|files|skills|prompts|automations|artifacts|marketplace)$/.test(id) && at.startsWith(id + '/')) ? 'aria-current="page"' : '');
const navRow = ([id, n, i]) => (/^(search|parameters)$/.test(id) ? `<button class="row" data-do="${id}" title="${n}" aria-label="${n}">${ic(i)}<span class="trunc">${n}</span></button>` : `<a class="row" href="#${id}" title="${n}" aria-label="${n}" ${here(id)}>${ic(i)}<span class="trunc">${n}</span></a>`);
const head = (k, n, end = '') => `<div class="sh"><button data-do="section" data-k="${k}" aria-expanded="${!closed[k]}">${n}${ic('chevron-down', 's')}</button>${end}</div>`;
const rows = (own, kid) => rowsOf(CHATS.filter((c) => !c.archived && own(c)), kid);
const rowsOf = (l, kid) => l.map((c) => `<div class="hrow ${kid ? 'kid' : ''}"><a class="row" href="#chat/${c.id}" ${here('chat/' + c.id)}><span class="fade">${esc(c.n)}</span>${c.p && !kid ? `<span class="where">${esc(c.p.n)}</span>` : ''}${c.isNew ? '<span class="dot" title="New answer"></span>' : ''}</a><button class="hm" data-do="chat" data-id="${c.id}" aria-haspopup="menu" aria-label="Options: ${esc(c.n)}">${ic('ellipsis', 's')}</button></div>`).join('');
const project = ({ n }, k) => `<div class="hrow prow"><a class="row" href="#project/${k}" ${here('project/' + k)}>${ic('folders')}<span class="fade">${esc(n)}</span></a><button class="tw" data-do="folder" data-k="${k}" aria-expanded="${!!openP[k]}" aria-label="Chats: ${esc(n)}">${ic('chevron-right', 's')}</button></div>${openP[k] ? rows((c) => c.p === PROJECTS[k], true) || '<p class="nochat">No chats yet</p>' : ''}`;
function drawSide() {
  const top = qs('.hist')?.scrollTop ?? 0, rail = isRail(), open = moreOpen && !rail, inMore = !open && MORE.some(([id]) => here(id));
  const list = CHATS.filter((c) => !c.temp && !c.archived);
  side.innerHTML = `<div class="top"><img src="assets/logo.svg" alt=""><span class="trunc">LibreChat</span>${rail ? '' : `<button class="ib" data-do="search" aria-label="Search chats" title="Search chats">${ic('search')}</button>`}<button class="ib" data-do="fold" aria-label="${isPhone() ? 'Close menu' : rail ? 'Expand side bar' : 'Collapse side bar'}">${ic(rail ? 'panel-left-open' : 'panel-left-close')}</button></div>
    <nav class="nav" aria-label="Main">${(rail ? [MAIN[0], ['search', 'Search chats', 'search'], ...MAIN.slice(1), ['projects', 'Projects', 'folders']] : MAIN).map(navRow).join('')}<button class="row" data-do="more" title="More" aria-label="More" ${inMore ? 'aria-current="true"' : ''} ${rail ? 'aria-haspopup="menu"' : ''} aria-expanded="${open}">${ic('ellipsis')}<span class="trunc">More</span>${ic('chevron-right', 's end')}</button>${open ? `<div class="sub">${more().map(navRow).join('')}</div>` : ''}</nav>
    <div class="hist" tabindex="-1">${list.some((c) => c.pin) ? head('pin', 'Pinned') + (closed.pin ? '' : rows((c) => c.pin && !c.temp)) : ''}${head('p', 'Projects', `<button class="ib" data-do="newproject" aria-label="New project" title="New project">${ic('plus', 's')}</button>`)}${closed.p ? '' : PROJECTS.map(project).slice(0, 5).join('') + (PROJECTS.length > 5 ? `<a class="row" href="#projects">${ic('ellipsis')}<span class="fade">Show more</span></a>` : '')}${head('d', 'Demos')}${closed.d ? '' : rows((c) => c.demo && !c.pin && !c.p)}${head('c', 'Chats')}${closed.c ? '' : chatList()}</div>
    <div class="foot2"><button class="row" data-do="guide" title="What is new" aria-label="What is new">${ic('sparkles')}<span class="trunc">What is new</span></button><button class="row" data-do="account" aria-haspopup="menu" aria-label="Account" title="Account"><span class="ava">SA</span><span class="trunc">Sample account</span></button></div>`;
  qs('.hist').scrollTop = top;
}
function drawer(open) {
  if (open && moreOpen) { moreOpen = false; drawSide(); }
  qs('.scrim')?.remove(); root.classList.toggle('drawer', open); main.inert = open; side.inert = isPhone() && !open;
  if (open) { document.body.append(Object.assign(document.createElement('div'), { className: 'scrim', onclick: () => drawer(false) })); qs('[data-do=fold]').focus(); } else qs('[data-do=menu]')?.focus();
}

const page = (title, lead, body, end = '', back, pic = '') => { current = null; main.onclick = null; main.innerHTML = `<div class="bar thin">${burger}${back ? `<a class="btn plain back" href="#${back[0]}">${ic('arrow-left', 's')}${esc(back[1])}</a>` : ''}<span class="gap"></span></div><div class="page"><div class="in ${back ? 'deep' : ''}"><div class="head">${pic}<h1 class="${title.includes('<a') ? 'tabs2' : ''}">${title}</h1>${end}</div>${lead ? `<p class="lead">${lead}</p>` : ''}${body}</div></div>`; drawFolder(); };
function projectsPage() { page('Projects', 'Chats, files and instructions of one topic in one place.', `<ul class="grid">${PROJECTS.map((p, k) => `<li class="item"><span class="logo">${ic('folders')}</span><div class="tx"><a href="#project/${k}">${esc(p.n)}</a><p>${CHATS.filter((c) => c.p === p).length} chats, ${p.files.length} files</p></div></li>`).join('')}</ul>`, `<button class="btn" data-do="newproject">${ic('plus', 's')}New project</button>`); }
function projectPage(k) {
  const p = PROJECTS[k]; if (!p) return (location.hash = 'projects'); let shared = false;
  page(esc(p.n), esc(p.d ?? ''), `<div class="c"></div><div class="ftools">${tabset(['Your chats', 'Shared chats'], 'Your chats')}</div><div id="res"></div>`, `<button class="btn" data-pr="text" aria-label="Instructions">${ic('file-text', 's')}<span class="desk">Instructions</span></button><button class="btn" data-pr="files" aria-label="Files">${ic('paperclip', 's')}<span class="desk">Files</span></button><button class="ib" data-pr="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button>`, ['projects', 'Projects']);
  const draw = () => { const l = CHATS.filter((c) => c.p === p && !c.archived && !!c.shown === shared); qs('#res').innerHTML = l.map((c) => `<a class="mi" href="#chat/${c.id}">${ic('messages-square', 's')}<span class="tx">${esc(c.n)}</span></a>`).join('') || `<p class="muted">${shared ? 'No chat is shared with this project yet.' : 'Write the first message in this project.'}</p>`; };
  draw(); Composer(qs('.c', main), { placeholder: 'New chat in this project', onPlus: plus, onSend: (x, f, by) => newChat(x, f, by, { p }) });
  main.onclick = (e) => {
    const t = pressTab(e), b = e.target.closest('[data-pr]'); if (t) { shared = t === 'Shared chats'; return draw(); } if (!b) return;
    if (b.dataset.pr === 'text') formDialog('Instructions', [['ta', 'For every chat in this project', 'text', 'Tone, goals or background'], ['p', 'New messages use them. Older answers do not change.']], p, 'Save', () => toast('Saved'));
    if (b.dataset.pr === 'files') { const d = dialog('Files of the project', '<div class="form"></div>', '<button class="btn go" data-x>Done</button>'); let again; const add = (n) => { p.files.push(...n); again(); }; again = form(qs('.form', d), () => [...p.files.map((n, i) => ['btn', esc(n), 'Remove', () => { p.files.splice(i, 1); again(); }]), ['btn', '', 'Add from this device', () => pickFiles(add)], ['btn', '', 'Add from your files', () => yourFiles({ files: () => p.files, add })]], {}); }
    if (b.dataset.pr === 'more') openMenu(b, [{ n: 'Name and description', i: 'pencil', run: () => formDialog('Project', [['in', 'Name', 'n'], ['in', 'Description', 'd', 'Optional']], p, 'Save', () => void setTimeout(() => route(true))) }, { n: 'Share', i: 'share-2', run: () => share(p.n, p) }, 'hr', { n: 'Delete', i: 'trash-2', run: () => confirm(`Delete ${esc(p.n)}?`, 'Its chats stay in your list.', 'Delete', () => { CHATS.forEach((c) => c.p === p && delete c.p); PROJECTS.splice(PROJECTS.indexOf(p), 1); location.hash = 'projects'; }) }]);
  };
}

let shown, leave = null; 
function route(e) {
  const to = decodeURIComponent(location.hash.slice(1)) || 'new';
  if (!e && shown === to) return; 
  if (leave && shown !== to && leave.dirty()) { history.replaceState(null, '', '#' + shown); return leave.ask(() => { leave = null; location.hash = to; }); }
  leave = null; if (current?.demo && shown !== to) { stop(current); playing++; }
  closeMenus(); at = to;
  shown = at;
  const [id, arg, sub] = at.split('/');
  if (root.classList.contains('drawer')) drawer(false);
  document.querySelectorAll('dialog').forEach((d) => d.close());
  if (id === 'chat' && chat(arg)) { delete chat(arg).isNew; chatPage(chat(arg)); }
  else if (id === 'project') projectPage(+arg);
  else if (id === 'projects') projectsPage();
  else if (id === 'files') filesPage(arg === 'trash');
  else if (id === 'automations') autoPage(arg, sub);
  else if (id === 'insights') insightsPage();
  else if (id === 'skills') skillsPage(arg);
  else if (PAGES[id]) listPage(id, arg);
  else if (id === 'plugins') pluginsPage(arg, sub);
  else if (id === 'agents') agentsPage(arg);
  else { at = shown = 'new'; chatPage(null); }
  moreOpen = false; 
  drawSide(); qs('.hist [aria-current]')?.scrollIntoView({ block: 'nearest' });
  document.title = (qs('h1', main)?.textContent || 'New chat') + ' - design mockup for LibreChat';
  if (e && !main.contains(document.activeElement)) main.focus({ preventScroll: true });
}

const rename = (c) => formDialog('Rename chat', [['in', 'Name', 'n']], c, 'Save', (v) => { if (!v.n.trim()) return false; setTimeout(drawSide); });
const LINK = 'https://chat.example.org/share/';

const shareChat = (c) => formDialog('Share chat', [['sel', 'Where', 'how', ['With a link', 'In a project']],
  ['if', (v) => v.how === 'In a project', [['sel', 'Project', 'proj', PROJECTS.map((p) => p.n)], ['p', 'Members can read the chat as it is now. New messages stay private.']]],
  ['if', (v) => v.how !== 'In a project', [['sel', 'Who can open it', 'who', ['People here', 'Anyone with the link', 'Chosen people']], ['sw', 'Include files and pictures', 'files'], ['sw', 'Include pages made in the chat', 'pages'], ...(c.link ? [['html', field('Link', inp(LINK + c.id, 'readonly'))], ['btn', 'Newer messages are not in the link', 'Update', () => toast('Link updated')], ['btn', 'Code to scan', 'Show', () => dialog('Code to scan', '<p class="muted">The code for the link is shown here.</p>', '<button class="btn" data-x>Close</button>')], ['btn', 'The link', 'Delete', () => { delete c.link; closeAll(); toast('The link no longer works'); }]] : [])]]],
c.share ?? { files: true }, c.link ? 'Copy link' : 'Share', (v) => { c.share = { ...v }; if (v.how !== 'In a project') { c.link = true; return void toast('Link copied'); } c.shown = true; c.p ??= PROJECTS.find((p) => p.n === (v.proj ?? PROJECTS[0].n)); drawSide(); toast('Shared with the project'); });
const exportChat = (c) => formDialog('Export chat', [['in', 'File name', 'file'], ['sel', 'Type', 'type', ['Markdown', 'Text', 'JSON', 'CSV', 'Picture']], ['adv', 'More options', [['sw', 'Include all versions of answers', 'all'], ['sw', 'Include model settings', 'set'], ['sw', 'One file with everything nested', 'nest']]]], { file: c.n }, 'Export', (v) => { const text = c.msgs.map((m) => `${m.me ? 'You' : m.by}:\n${m.x ?? m.p ?? (m.html ?? '').replace(/<[^>]+>/g, ' ')}`).join('\n\n'), u = URL.createObjectURL(new Blob([text])); Object.assign(document.createElement('a'), { href: u, download: (v.file || 'chat') + '.md' }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000); });
const details = (c) => { const d = dialog('Details', `<dl><dt>Model</dt><dd>${esc(c.msgs.findLast((m) => !m.me)?.by ?? 'Claude Opus 5.6')}</dd><dt>Messages</dt><dd>${c.msgs.length}</dd><dt>Created</dt><dd>21 December 2026</dd><dt>ID</dt><dd>${c.id}</dd><dt>Used</dt><dd>${kTok(usedOf(c))} tokens</dd><dt>Free space</dt><dd>${100 - pctOf(c)}%</dd></dl><p class="muted">When a chat gets long, older messages can be replaced with a summary.</p>`, '<button class="btn" data-s>Summarise older messages</button><button class="btn go" data-x>Close</button>'); qs('[data-s]', d).onclick = () => { d.close(); toast('Older messages are summarised'); }; };
const takeOut = (c) => { const i = CHATS.indexOf(c); CHATS.splice(i, 1); if (current === c) location.hash = 'new'; else drawSide(); return () => { CHATS.splice(i, 0, c); drawSide(); }; };
const chatMenu = (c, open) => [
  ...(c.demo ? [{ n: 'Play again', i: 'play', run: () => (current === c ? play(c) : (location.hash = 'chat/' + c.id)) }, 'hr'] : []),
  { n: 'Share', i: 'share-2', run: () => shareChat(c) }, { n: 'Rename', i: 'pen', run: () => rename(c) }, { n: c.pin ? 'Unpin' : 'Pin', i: 'pin', run: () => { c.pin = !c.pin; drawSide(); } },
  bookmarkItem(c),
  { n: 'Move to project', i: 'folders', sub: () => PROJECTS.map((p) => ({ n: p.n, i: 'folders', one: c.p === p, run: () => { c.p = c.p === p ? undefined : p; drawSide(); } })) },
  { n: 'More', i: 'ellipsis', sub: () => [{ n: 'Duplicate', i: 'copy-plus', run: () => { const n = copyChat(c, c.n + ' (copy)'); CHATS.push(n); location.hash = 'chat/' + n.id; } }, { n: 'Export', i: 'download', run: () => exportChat(c) }, ...(open ? [] : [{ n: 'Mark as unread', i: 'mail', run: () => { c.isNew = true; drawSide(); } }]), { n: 'Compare with another model', i: 'columns-2', run: () => { if (current !== c) location.hash = 'chat/' + c.id; setTimeout(() => { const b = qs('[data-plus]'); openMenu(b, versus(b)); }, 120); } }, { n: 'Change the history (playground)', i: 'flask-conical', run: mock }, { n: 'Details', i: 'info', run: () => details(c) }] }, 'hr',
  { n: c.archived ? 'Unarchive' : 'Archive', i: c.archived ? 'archive-restore' : 'archive', run: () => { const flip = () => { c.archived = !c.archived; drawSide(); }; flip(); toast(c.archived ? 'Chat archived' : 'Chat is back in the list', ['Undo', flip]); } }, { n: 'Delete', i: 'trash', run: () => { const undo = takeOut(c); toast('Chat deleted', ['Undo', undo]); } }];
let params = {};
function parameters() {
  if (root.classList.contains('drawer')) drawer(false);
  formDialog('Parameters', [['p', 'Only for this chat.'], ['ta', 'Custom instructions', 'ins'], ...PARAMS, ['btn', 'Saved settings', 'Choose', (b) => openMenu(b, [{ n: 'Short answers', run: () => toast('“Short answers” is used') }, { n: 'Save these settings', i: 'plus', run: () => toast('Settings saved') }])], ['btn', 'All values', 'Reset', () => { params = {}; closeAll(); parameters(); }]], params, 'Save', () => toast('Saved for this chat'));
}

function inPlace(b, sel) {
  const y = b.getBoundingClientRect().top; drawSide(); const x = qs(sel), l = qs('.hist'), d = x.getBoundingClientRect().top - y;
  if (d > 0) l.insertAdjacentHTML('beforeend', `<div style="height:${d}px"></div>`); l.scrollTop += d; x.focus({ preventScroll: true });
}
const DO = {
  menu: () => drawer(true), mock, search, parameters, guide, share: () => shareChat(current),
  fold: () => { if (isPhone()) return drawer(false); const r = isRail(); root.classList.toggle('rail', !r); root.classList.remove('auto-rail'); drawSide(); qs('[data-do=fold]').focus(); },
  more: (b) => { if (isRail()) return openMenu(b, more().map(([id, n, i]) => ({ n, i, run: () => (id === 'parameters' ? parameters() : (location.hash = id)) }))); moreOpen = b.getAttribute('aria-expanded') !== 'true'; drawSide(); qs('[data-do=more]').focus(); },
  section: (b) => { const k = b.dataset.k; closed[k] = !closed[k]; inPlace(b, `[data-do=section][data-k="${k}"]`); },
  folder: (b) => { const k = b.dataset.k; openP[k] = !openP[k]; inPlace(b, `[data-do=folder][data-k="${k}"]`); },
  newproject: () => formDialog('New project', [['in', 'Name', 'n', 'Keep one topic in one place'], ['in', 'Description', 'd', 'Optional']], {}, 'Create', (v) => { if (!v.n?.trim()) return false; PROJECTS.push({ n: v.n.trim(), d: v.d, text: '', files: [] }); location.hash = 'project/' + (PROJECTS.length - 1); }),
  chat: (b) => openMenu(b, chatMenu(chat(b.dataset.id))), chatmenu: (b) => openMenu(b, chatMenu(current, true)),
  files: () => { current.f.open = !current.f.open; if (current.f.open && !isPhone()) current.f.cur ??= Object.keys(current.f.files).find((x) => x === DOCX || /html$/.test(x)) ?? null; drawFolder(true); drawBar(); qs('[data-do=files]').focus(); },
  temp: (b) => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); extra.temp = v; const h = qs('h2.hello'); if (h) h.textContent = v ? 'Temporary chat: it will not be saved' : 'How can I help you?'; },
  account: (b) => { openMenu(b, [{ n: 'Sample account', html: '<span>sample@example.com</span>', run: () => settings('Account') }, 'hr', { n: 'Usage', i: 'coins', val: '182K left', card: '<dl class="use"><dt>Used</dt><dd>318K tokens</dd><dt>Left</dt><dd>182K tokens</dd></dl><hr><p class="muted">New tokens arrive on 1 January.</p>' }, { n: 'My files', i: 'files', run: () => (location.hash = 'files') }, { n: 'Settings', i: 'settings', run: () => settings() },
    { n: 'Help', i: 'circle-question-mark', sub: () => [{ n: 'Help and questions', i: 'life-buoy', run: mock }, { n: 'Keyboard shortcuts', i: 'keyboard', run: () => dialog('Keyboard shortcuts', `<dl><dt>Search chats</dt><dd>⌘ K</dd><dt>Add files</dt><dd>${KEYS}</dd><dt>Prompts and skills</dt><dd>/</dd><dt>Agents and models</dt><dd>@</dd><dt>New line</dt><dd>Shift Enter</dd></dl>`, '<button class="btn" data-x>Close</button>') }, { n: 'Terms and privacy', i: 'scale', run: mock }, { n: 'About', i: 'info', run: () => dialog('About', '<p>Design mockup, not affiliated with the LibreChat project. Sample data.</p>', '<button class="btn" data-x>Close</button>') }] }, 'hr', { n: 'Log out', i: 'log-out', run: mock }]); qs('.float')?.classList.add('acc'); },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do](b);
  const a = e.target.closest('#side a, .bar a'); if (a && a.getAttribute('href') === location.hash) route(e);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && root.classList.contains('drawer')) drawer(false);
  if ((e.metaKey || e.ctrlKey) && /^[k/]$/i.test(e.key) && !qs('dialog')) { e.preventDefault(); search(); }
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'u' && qs('.comp') && !qs('dialog')) { e.preventDefault(); pickFiles(Composer.now.add); }
});
matchMedia('(max-width:767px)').addEventListener('change', () => { if (root.classList.contains('drawer')) drawer(false); side.inert = isPhone(); drawFolder(); });

let dragOver = 0;
const dropPlace = (v) => { let el = qs('.dropz'); if (!v) return el?.remove(); if (!el && qs('.comp', main) && !qs('dialog')) main.insertAdjacentHTML('beforeend', `<div class="dropz"><span>${ic('paperclip')}Drop files to add them to your message</span></div>`); };
main.addEventListener('dragenter', (e) => { if (!e.dataTransfer?.types.includes('Files')) return; dragOver++; dropPlace(true); });
main.addEventListener('dragover', (e) => qs('.dropz') && e.preventDefault());
main.addEventListener('dragleave', () => { if (--dragOver <= 0) { dragOver = 0; dropPlace(false); } });
main.addEventListener('drop', (e) => { dragOver = 0; if (!qs('.dropz')) return; e.preventDefault(); dropPlace(false); Composer.now.add([...e.dataTransfer.files].map((f) => f.name)); });
side.inert = isPhone(); 
addEventListener('hashchange', () => route(shown === (decodeURIComponent(location.hash.slice(1)) || 'new') ? undefined : true));
SET.theme = 'Dark';
Motion.icons();
route(true);
if (innerWidth >= 1400) guide(true);
