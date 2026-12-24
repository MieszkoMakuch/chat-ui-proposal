const COMMON = [['web', 'Search the web', 'Web Search', 'globe'], ['code', 'Work with data and code', 'Run Code', 'terminal'], ['art', 'Create charts and pages', 'Artifacts', 'shapes'], ['img', 'Create images', 'OpenAI Image Tools', 'image']];
const BUILT = [['ask', 'Ask questions', 'Asks you before it goes on', 'message-circle'], ['mem', 'Memory', 'Remembers facts between chats', 'brain'], ['lib', 'Artifact library', 'Keeps pages with their versions', 'shapes'], ['build', 'Agent builder', 'Creates and changes agents', 'bot'], ['room', 'Room booking', 'Your own connection to a web service', 'plug']];
const EXAMPLES = [['graduation-cap', 'Course planner', 'Prepares a syllabus and finds what is missing', 'You help teachers prepare a course syllabus.\nFirst ask about the number of hours and the form of assessment.\nThen suggest topics week by week and check that every learning outcome is covered.'], ['file-text', 'Meeting notes', 'Turns notes into decisions and tasks', 'You turn rough meeting notes into a short summary.\nList the decisions first, then the tasks with a person and a date.\nIf a person or a date is missing, ask about it.'], ['languages', 'Plain language editor', 'Rewrites difficult texts so that everyone understands', 'You rewrite official and scientific texts in plain language.\nUse short sentences and everyday words. Keep all facts and numbers.']];
const blank = () => ({ id: null, n: '', desc: '', ins: '', prompt: null, st: { model: 'opus', lv: {} }, model: 'Claude Opus 5.6', files: [], tools: [], starters: [], autos: [], chans: [], subs: [], hand: [], teams: [], set: {}, opt: {}, v: 1, mine: 1 });
const AGENTS = [{ ...blank(), id: 'syllabus', n: 'Syllabus assistant', desc: 'Helps to write and check a syllabus', ins: EXAMPLES[0][3], files: [{ n: 'Syllabus template.docx', ok: true }], tools: ['web', 'code', 'drive'], starters: ['Write a syllabus for Statistics', 'Check my learning outcomes'], v: 2, old: [1] }, { ...blank(), id: 'minutes', n: EXAMPLES[1][1], desc: EXAMPLES[1][2], ins: EXAMPLES[1][3], pub: true }, { ...blank(), id: 'plain', n: EXAMPLES[2][1], desc: 'Rewrites difficult texts in plain words', ins: EXAMPLES[2][3] }, { ...blank(), id: 'abstracts', n: 'Abstract translator', desc: 'Translates abstracts and keeps the terms of your field', mine: 0, by: 'Language centre', model: 'Claude Sonnet 5.6', st: { model: 'sonnet', lv: {} }, tools: ['web'] },
  ...[['research', 'Research assistant', 'Searches the web and reads papers', ['web']], ['planner', 'Planner', 'Works with your calendar', ['calendar']], ['survey', 'Survey analyst', 'Counts answers and sums up comments', ['code', 'drive', 'slack']], ['helper', 'Code helper', 'Reads issues and pull requests', ['github']]].map(([id, n, desc, tools]) => ({ ...blank(), id, n, desc, tools, mine: 0, by: 'Research office' }))];
const afind = (id) => AGENTS.find((a) => a.id === id);
let draft = blank();
const toolOf = (k) => { const b = [...COMMON, ...BUILT].find((x) => x[0] === k), p = pfind(k); return b ? { n: b[1], d: b[2], i: b[3] } : p ? { n: p.n, d: p.d, i: p.mark || 'plug', p } : { n: k, d: '', i: 'plug' }; };
const startChat = (a) => { agent = a; if (at === 'new') return route(true); location.hash = 'new'; };

function agentsPage(arg) {
  if (arg === 'new') return agentPage(draft);
  const a = arg && afind(arg); if (a) return a.mine ? agentPage(a) : agentView(a); if (arg) return (location.hash = 'agents');
  let q = ''; const parts = partsOf(AGENTS);
  page('Agents', '', '<div id="res"></div>', `<label class="find">${ic('search', 's')}<input placeholder="Search agents" aria-label="Search agents"></label><button class="ib" data-ag="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button><a class="btn go" href="#agents/new" aria-label="New agent">${ic('plus', 's')}<span class="desk">New agent</span></a>`);
  const draw = () => { qs('#res').innerHTML = twoParts(AGENTS.filter((x) => (x.n + x.desc).toLowerCase().includes(q)), parts, (x) => `<li class="item" data-id="${x.id}">${face(x)}<div class="tx"><span class="nm1"><a href="#agents/${x.id}">${esc(x.n)}</a>${sharedMark(x)}</span><p>${esc(x.desc)}</p>${x.mine ? '' : `<p class="meta">by ${esc(x.by)}</p>`}</div><button class="ib" data-ag="item" aria-haspopup="menu" aria-label="Options: ${esc(x.n)}">${ic(x.pin ? 'pin' : 'ellipsis')}</button></li>`, 'No agent matches.'); };
  draw(); qs('.find input').oninput = (e) => { q = e.target.value.toLowerCase(); draw(); };
  main.onclick = (e) => {
    const b = e.target.closest('[data-ag]'); if (!b) return;
    if (b.dataset.ag === 'more') return openMenu(b, [{ n: 'Who may create agents', i: 'lock', run: () => rights('agents', [['sw', 'Use agents from other programs (API)', 'api']]) }]);
    const x = afind(b.closest('[data-id]').dataset.id); openMenu(b, [{ n: 'Start a chat', i: 'square-pen', run: () => startChat(x) }, { n: x.pin ? 'Unpin' : 'Pin', i: 'pin', run: () => { x.pin = !x.pin; draw(); } }, ...(x.mine ? agentMenu(x, draw) : [])]);
  };
}
function agentView(a) {
  page(esc(a.n), esc(a.desc), `<h2 class="sec">About</h2><dl><dt>Made by</dt><dd>${a.by}</dd><dt>Model</dt><dd>${a.model}</dd><dt>Tools</dt><dd>${a.tools.map((k) => toolOf(k).n).join(', ')}</dd></dl>`, '<button class="btn go" data-start>Start a chat</button>', ['agents', 'Agents'], face(a));
  qs('[data-start]').onclick = () => startChat(a);
}
const agentMenu = (a, listed) => [
  { n: 'Share', i: 'share-2', run: () => (a.desc ? share(a.n, a, [['sw', 'They may see how the agent is used', 'insights']]) : formDialog('What does it help with?', [['in', 'Description', 'desc', 'People see it before they start a chat']], a, 'Continue', () => void setTimeout(() => share(a.n, a), 50))) },
  { n: 'Duplicate', i: 'copy-plus', run: () => { const x = { ...structuredClone(a), id: 'a' + Date.now(), n: a.n + ' (copy)', v: 1, old: [] }; AGENTS.unshift(x); location.hash = 'agents/' + x.id; toast('Agent duplicated'); } },
  { n: 'Publish in the Marketplace', i: 'store', run: () => formDialog('Publish in the Marketplace', [['ta', 'Description', 'desc'], ['sel', 'Who can find it', 'aud', ['Everyone here', 'Chosen groups']], ['sw', 'Include the instructions', 'withIns', 'People can read how it was made'], ['p', 'A moderator checks it before it is visible.']], a.pub ?? { desc: a.desc }, 'Send', (v) => { a.pub = { ...v }; toast('Sent to the moderators'); }) },
  { n: 'Use through the API', i: 'key-round', run: () => dialog('Use through the API', `<p>Another program can talk to this agent. It needs a key and the ID of the agent.</p>${field('Agent ID', inp('agent_' + a.id, 'readonly'))}`, '<button class="btn" data-x>Close</button>') }, { n: 'Copy the agent ID', i: 'code', run: () => toast('Copied') }, 'hr',
  { n: 'Delete', i: 'trash-2', run: () => confirm(`Delete ${esc(a.n)}?`, 'You cannot undo this.', 'Delete', () => { AGENTS.splice(AGENTS.indexOf(a), 1); leave = null; if (listed) listed(); else location.hash = 'agents'; toast('Agent deleted'); }) }];

function agentPage(a) {
  current = null;
  const copy = (x) => ({ ...structuredClone(x), old: undefined, shared: undefined }), w = a.id ? copy(a) : a, state = () => JSON.stringify({ ...w, v: 0 });
  let saved = a.id ? state() : JSON.stringify({ ...blank(), v: 0 }), busy = false;
  const dirty = () => state() !== saved;
  main.innerHTML = `<div class="bar">${burger}<a class="btn plain back" href="#agents">${ic('arrow-left', 's')}Agents</a><span class="gap"></span><span class="acts2"></span></div><div class="page"><h1 class="sr">${esc(w.n || 'New agent')}</h1><div class="ab"><div class="ab1"><div class="abn"><button class="faceb" aria-label="Add a picture" aria-haspopup="menu"></button><input class="abname" placeholder="Untitled agent" aria-label="Name" maxlength="256" autocomplete="off" value="${esc(w.n)}"></div><p class="err" role="alert" hidden></p><h2><label for="task">What should it do?</label></h2><div class="task"></div></div><aside class="ab2" aria-label="Files, tools and model"></aside></div></div>`;
  drawFolder();
  const right = qs('.ab2'), task = qs('.task'), name = qs('.abname'), err = qs('.ab .err');
  const top = () => {
    qs('.faceb').innerHTML = face(w, 'big2'); const d = dirty();
    qs('.acts2').innerHTML = (w.id ? `<button class="ib" data-b="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button><button class="btn ${d ? 'plain' : ''}" data-b="try">Try it</button>` : '') + (!w.id || d ? `<button class="btn go" data-b="save" ${busy ? 'disabled' : ''}>${busy ? (w.id ? 'Saving…' : 'Creating…') : w.id ? 'Save' : 'Create'}</button>` : '');
  };
  const li = (icon, n, attr, extra = '') => `<div class="ali">${icon}<span class="trunc gap">${esc(n)}</span>${extra}<button class="ib" ${attr} aria-haspopup="menu" aria-label="Options: ${esc(n)}">${ic('ellipsis', 's')}</button></div>`;
  const drawTask = () => { task.innerHTML = w.prompt ? `<div class="ali">${ic('book-open')}<span class="gap">Saved prompt: ${esc(w.prompt)}</span><button class="btn" data-b="unlink">Write here instead</button></div>` : `<textarea id="task" placeholder="Describe the task in your own words">${esc(w.ins)}</textarea><div class="exs" role="group" aria-label="Examples" ${w.ins.trim() ? 'hidden' : ''}>${EXAMPLES.map(([i, n, d], k) => `<button data-ex="${k}">${ic(i)}<b>${n}</b><span class="trunc">${d}</span></button>`).join('')}</div>`; };
  const says = { st: () => (w.starters.length ? `${w.starters.length} added` : ''), sk: () => skillsOf(w), au: () => autosOf(w), ad: () => '' };
  const draw = () => {
    right.innerHTML = `<section id="afiles"><h2>Files</h2>${w.files.map((f, i) => li(ic(f.bad ? 'triangle-alert' : kind(f.n)[0]), f.n, `data-file="${i}"`, f.bad ? `<button class="btn" data-again>Try again</button>` : f.up ? '<i class="spin"></i>' : !w.id ? '<span class="muted">Uploads on Create</span>' : '')).join('')}<button class="${w.files.length ? 'ali addb' : 'dz'}" data-b="file" aria-haspopup="menu">${ic(w.files.length ? 'plus' : 'paperclip')}<span>${w.files.length || isPhone() ? 'Add files' : 'Drop files here or choose them'}</span></button></section>
      <section><h2>Tools</h2>${COMMON.map(([k, n, d, i]) => { const on = w.tools.includes(k); return `<div class="tgw ${SETUP[k] ? 'has' : ''}"><button class="sw" role="switch" data-tg="${k}" aria-checked="${on}">${ic(i)}<span>${n}<small>${d}</small></span><span class="switch"></span></button>${SETUP[k] ? `<button class="ib" data-setup="${k}" aria-label="Settings: ${n}" ${on ? '' : 'hidden'}>${ic('sliders-horizontal', 's')}</button>` : ''}</div>`; }).join('')}${w.tools.filter((k) => !COMMON.some((c) => c[0] === k)).map((k) => { const t = toolOf(k); return li(ic(t.i), t.n, `data-tool="${k}"`, t.p && t.p.state !== 'on' ? `<button class="btn" data-sign="${k}">Sign in</button>` : ''); }).join('')}<button class="ali addb" data-b="tool">${ic('plus')}<span>Add plugin</span></button></section>
      <section class="amod"><h2>Model</h2><button class="btn plain mpick" aria-haspopup="dialog"></button><div class="menu mbox" role="dialog" aria-label="Model and thinking" hidden></div></section>
      <section>${[['st', 'Conversation starters', 'messages-square'], ['sk', 'Skills', 'blocks'], ['au', 'Automations', 'workflow'], ['ad', 'Advanced', 'sliders-horizontal']].map(([k, n, i]) => `<button class="ali addb" data-rare="${k}">${ic(i)}<span class="gap">${n}</span><span class="muted">${says[k]()}</span>${ic('chevron-right', 's')}</button>`).join('')}</section>`;
    const p = qs('.mpick'), mm = ModelMenu(p, qs('.mbox'), w.st, () => { lab(); top(); }, (b) => { const r = p.getBoundingClientRect(); b.classList.toggle('up', innerHeight - r.bottom < 380 && r.top > innerHeight - r.bottom); }), lab = () => { w.model = mm.name(); p.innerHTML = `${brand(w.model)}<span>${w.model}</span>${mm.level() ? `<span class="muted">${mm.level()}</span>` : ''}${ic('chevron-down', 's')}`; p.setAttribute('aria-label', `Model: ${w.model}${mm.level() ? ', thinking: ' + mm.level() : ''}`); };
    lab(); top();
  };
  const redrawAt = (sel) => { if (!main.contains(right)) return; draw(); if (sel) qs(sel)?.focus(); };
  const upload = async (again) => { const l = w.files.filter((f) => !f.ok && (again || !f.bad)); if (!l.length) return false; l.forEach((f) => { f.up = true; delete f.bad; }); redrawAt(); await wait(1000); l.forEach((f) => { delete f.up; if (/^Old scans/.test(f.n) && !again) f.bad = true; else f.ok = true; }); return l.some((f) => f.bad); };
  const addFiles = (l) => { w.files.push(...l.map((n) => ({ n }))); redrawAt(); };
  const save = async (then) => {
    if (busy) return; if (!w.ins.trim() && !w.prompt) { err.hidden = false; err.textContent = 'Say what it should do.'; const t = qs('#task'); t.setAttribute('aria-invalid', true); return t.focus(); } if (!w.n.trim()) { err.hidden = false; err.textContent = w.id ? 'Give the agent a name.' : 'Give it a name, then create it.'; name.setAttribute('aria-invalid', true); return name.focus(); }
    const first = !w.id; busy = true; top(); if (first) w.id = 'a' + Date.now(); const bad = await upload(); busy = false;
    if (first) { draft = blank(); AGENTS.unshift(copy(w)); } else { const i = AGENTS.findIndex((x) => x.id === w.id), o = AGENTS[i]; w.v = o.v + 1; AGENTS[i] = { ...copy(w), shared: o.shared, all: o.all, old: [...(o.old ?? []), o.v] }; }
    saved = state(); a = afind(w.id); if (then) return then();
    if (main.contains(right)) { if (first) { history.replaceState(null, '', '#agents/' + w.id); at = shown = 'agents/' + w.id; } draw(); }
    toast(bad ? 'Saved, but one file was not uploaded.' : first ? 'Agent created' : 'Saved');
  };
  leave = { dirty, ask: (go) => { const d = dialog(w.id ? 'Save your changes?' : 'Keep this agent?', `<p>${w.id ? 'Your changes will be lost if you do not save.' : 'The agent and its files will be lost if you do not create it.'}</p>`, `<button class="btn plain" data-n>Do not save</button><button class="btn go">${w.id ? 'Save' : 'Create'}</button>`); qs('.go', d).focus(); qs('.go', d).onclick = () => { d.close(); save(go); }; qs('[data-n]', d).onclick = () => { d.close(); if (!w.id) draft = blank(); saved = state(); go(); }; } };
  name.oninput = () => { w.n = name.value; err.hidden = true; name.removeAttribute('aria-invalid'); top(); }; name.onkeydown = (e) => { if (e.key === 'Enter') qs('#task')?.focus(); };
  task.oninput = (e) => { w.ins = e.target.value; err.hidden = true; e.target.removeAttribute('aria-invalid'); qs('.exs').hidden = !!w.ins.trim(); top(); };
  const box = qs('.ab'); box.ondragover = (e) => { e.preventDefault(); right.classList.add('drop'); }; box.ondragleave = () => right.classList.remove('drop'); box.ondrop = (e) => { e.preventDefault(); right.classList.remove('drop'); addFiles([...e.dataTransfer.files].map((f) => f.name)); };
  main.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, toggle = (k) => { w.tools = w.tools.includes(k) ? w.tools.filter((x) => x !== k) : [...w.tools, k]; };
    if (d.ex) { w.ins = EXAMPLES[d.ex][3]; drawTask(); top(); return qs('#task').focus(); }
    if (d.tg) { toggle(d.tg); return redrawAt(`[data-tg=${d.tg}]`); }
    if (d.setup) return toolDialog(w, d.setup, () => redrawAt(`[data-setup=${d.setup}]`));
    if (d.sign) return (location.hash = 'plugins/' + d.sign);
    if (d.rare === 'sk' || d.rare === 'au') return (d.rare === 'sk' ? agentSkills : agentAutos)(w, () => redrawAt(`[data-rare=${d.rare}]`));
    if (d.rare) return rare(w, a, d.rare, () => { if (!main.contains(right)) return; drawTask(); redrawAt(`[data-rare=${d.rare}]`); });
    if ('again' in d) return upload(true).then(() => { redrawAt(); toast('File uploaded'); });
    if (d.file) { const f = w.files[d.file], O = ['Automatic', 'Search it', 'Read it in full', 'Use it in code'], now = /xlsx|csv/.test(f.n) && w.tools.includes('code') ? 'used in code, because it is a table' : /docx|txt/.test(f.n) ? 'read in full, because it is short' : 'searched, because it is long'; return openMenu(b, [{ head: 'How the agent uses it' }, ...((f.use ?? O[0]) === O[0] ? [{ p: 'Now: ' + now }] : []), ...O.map((n) => ({ n, one: (f.use ?? O[0]) === n, run: () => { f.use = n; top(); } })), 'hr', { n: 'Remove', i: 'x', run: () => { w.files.splice(d.file, 1); redrawAt('[data-b=file]'); } }]); }
    if (d.tool) return openMenu(b, [{ n: 'Set up', i: 'sliders-horizontal', run: () => toolDialog(w, d.tool, () => redrawAt()) }, { n: 'Remove', i: 'x', run: () => { toggle(d.tool); redrawAt('[data-b=tool]'); } }]);
    if (b.classList.contains('faceb')) return openMenu(b, [{ n: 'Upload a picture', i: 'image', run: () => pickFiles(([f]) => { const r = new FileReader(); r.onload = () => { w.pic = r.result; top(); }; r.readAsDataURL(f); }, true) }, ...(w.pic ? [{ n: 'Remove the picture', i: 'x', run: () => { delete w.pic; top(); } }] : [])]);
    ({
      file: () => openMenu(b, [{ n: 'From this device', i: 'paperclip', run: () => pickFiles(addFiles) }, { n: 'Your files', i: 'folder-open', run: () => yourFiles({ files: () => w.files.map((f) => f.n), add: addFiles }) }]),
      tool: () => toolPicker(w, () => redrawAt('[data-b=tool]')), save: () => save(), unlink: () => { w.prompt = null; drawTask(); top(); },
      try: () => { const go = () => { leave = null; startChat(afind(w.id)); }; dirty() ? save(go) : go(); }, more: () => openMenu(b, agentMenu(a)),
    })[d.b]?.();
  };
  drawTask(); draw(); if (a.id) { saved = state(); top(); } else if (!isPhone()) qs('#task')?.focus();
}
const APPROVE = ['As set by the administrator', 'Always ask', 'Ask once per chat', 'Ask once, then always allow', 'Always allow'];

const SETUP = {
  web: [['p', 'Results come from the search service of this server.'], ['in', 'Your own search key', 'searchkey', '', 'Only when the administrator did not add one.']],
  code: [['sw', 'Keep files between chats', 'keep', 'Works when the administrator has turned it on'], ['if', (v) => v.keep, [['sel', 'Who has a separate folder', 'codeWho', ['Each person', 'Each person, only for this agent', 'Each chat']], ['sel', 'Instructions found in a repository', 'repo', ['Repository first', 'Agent first', 'Off']], ['in', 'Name in Git commits', 'git'], ['in', 'E-mail in Git commits', 'gitmail']]], ['sw', 'Let long tasks run in the background', 'back']],
  art: [['sel', 'Instructions for pages', 'mode', ['Normal', 'shadcn/ui', 'Custom']]],
  mem: [['sel', 'Where memories are kept', 'where', ['Shared memory', 'This agent only']]],
};
function toolDialog(w, k, after) {
  const t = toolOf(k), v = (w.opt[k] ??= {}), fn = t.p ? t.p.tools.map((x) => x.n) : k === 'room' ? ['Find a room', 'Book a room'] : [];
  fn.forEach((n) => (v['fn ' + n] ??= true));
  const d = formDialog(t.n, SETUP[k] ?? [['p', t.d], ...(fn.length ? [...fn.map((n) => ['sw', n, 'fn ' + n]), ['sel', 'Before it acts', 'ask', APPROVE], ['adv', 'More options', [['sw', 'Load its tools only when needed', 'late'], ['sw', 'Let code call its tools', 'code'], ['sw', 'Let it work in the background', 'back'], ['sw', 'Say what each step is for', 'why'], ['btn', 'Permissions you gave', 'Forget', () => toast('It will ask you again')]]]] : [])], v, '');
  d.addEventListener('close', after);
}
function toolPicker(w, after) {
  const d = dialog('Add plugin', `<label class="find">${ic('search', 's')}<input placeholder="Search" aria-label="Search plugins and tools"></label><div class="res"></div>`, '<button class="btn go" data-x>Done</button>'), q = qs('input', d);
  const all = [...PLUGINS.map((p) => ['Plugins', p.id]), ...BUILT.map((b) => [b[0] === 'room' ? 'Actions' : 'Built in', b[0]])];
  const draw = () => {
    const s = q.value.toLowerCase(); let last = '';
    qs('.res', d).innerHTML = (all.filter(([, k]) => { const t = toolOf(k); return (t.n + t.d).toLowerCase().includes(s); }).map(([g, k]) => { const t = toolOf(k), h = g !== last ? `<h3>${(last = g)}</h3>` : ''; return `${h}<button class="mi mdl" role="checkbox" data-k="${k}" aria-checked="${w.tools.includes(k)}">${ic(t.i, 's')}<span class="tx">${esc(t.n)}<span>${esc(t.d)}</span></span>${ic(w.tools.includes(k) ? 'check' : 'plus', 's')}</button>`; }).join('') || '<p class="none">No such tool.</p>') + `<button class="mi" data-new>${ic('plus', 's')}<span class="tx">New action from an OpenAPI description</span></button>`;
  };
  draw(); q.oninput = draw; q.focus();
  qs('.res', d).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if ('new' in b.dataset) return formDialog('New action', [['ta', 'OpenAPI description', 'schema', 'Paste it here, as JSON or YAML'], ['sel', 'Sign-in', 'auth', ['None', 'API key', 'OAuth']], ['if', (v) => v.auth === 'API key', [['in', 'Key', 'akey'], ['sel', 'How it is sent', 'fmt', ['Bearer', 'Basic', 'Custom header']]]], ['if', (v) => v.auth === 'OAuth', [['in', 'Client ID', 'cid'], ['in', 'Client secret', 'csecret'], ['in', 'Authorization URL', 'aurl'], ['in', 'Token URL', 'turl'], ['in', 'Scope', 'scope']]]], {}, 'Add', () => toast('Action added')); const k = b.dataset.k; w.tools = w.tools.includes(k) ? w.tools.filter((x) => x !== k) : [...w.tools, k]; draw(); qs(`[data-k="${k}"]`, d).focus({ preventScroll: true }); };
  d.addEventListener('close', after);
}

function rare(w, a, group, after) {
  const s = w.set, others = AGENTS.filter((x) => x.id !== w.id).map((x) => x.n), T = { st: 'Conversation starters', ad: 'Advanced' };
  let again = () => {};
  const list = (k, icon, label, options, make = (x) => x) => [...w[k].map((x, i) => ['btn', `${ic(icon, 's')} ${esc(x.n ?? x)}`, 'Remove', () => { w[k].splice(i, 1); again(); }]), ['btn', '', label, (b) => { const left = options.filter((o) => !w[k].some((x) => (x.n ?? x) === o)); openMenu(b, left.length ? left.map((n) => ({ n, run: () => { w[k].push(make(n)); again(); } })) : [{ n: 'Everything is added', run: () => {} }]); }]];
  const later = (t) => [['p', `You can ${t} after you create the agent.`]];
  const defs = () => ({
    st: [['p', 'Questions people can click to begin.'], ...w.starters.map((x, i) => ['in', `Starter ${i + 1}`, 's' + i]), ...(w.starters.length < 4 ? [['btn', '', 'Add a starter', () => { s['s' + w.starters.length] = ''; w.starters.push(''); again(); qs(`[data-f="${w.starters.length}"]`, d)?.focus(); }]] : [])],
    ad: [['adv', 'Description, category and contact', [['in', 'Description', 'desc', 'What it helps with'], ['sel', 'Category', 'cat', ['General', 'Teaching', 'Research', 'Administration']], ['in', 'Contact person', 'cn', 'You'], ['in', 'Contact e-mail', 'cm']]],
      ['adv', 'Saved prompts and variables', [['btn', 'Use a saved prompt as the task', 'Choose', (b) => openMenu(b, PROMPTS.map((p) => ({ n: p.n, run: () => { w.prompt = p.n; d.close(); } })))], ...[["Today's date", 'current_date'], ['Date and time', 'current_datetime'], ['Name of the person', 'current_user']].map(([n, k]) => ['btn', n, 'Add to the task', () => { w.ins += (w.ins && !/\s$/.test(w.ins) ? ' ' : '') + `{{${k}}}`; d.close(); }])]],
      ['adv', 'Model settings', [...PARAMS, ['in', 'Step limit', 'steps', '25'], ['sw', 'The model cannot read images', 'textonly', 'It gets a short note in place of each image']]],
      ['h', 'Where it answers'],
      ['adv', '<span>Channels<small>People talk to it in Slack or Discord</small></span>', w.id ? [...list('chans', 'messages-square', 'Connect an app', ['Slack', 'Discord']), ['if', () => w.chans.length, [['sel', 'Messages it reads in a thread', 'thread', ['Only the message itself', 'From the person asking', 'From everyone in the thread']], ['sel', 'Who talks to it', 'ident', ['Each person with their own account', 'Everyone with your account']]]]] : later('connect Slack or Discord')],
      ['h', 'Working with other agents'],
      ['adv', '<span>Helper agents<small>Do parts of the work and report back</small></span>', [['sw', 'Give parts of the work to helpers', 'helpers', 'Only a summary comes back to this agent'], ['if', (v) => v.helpers, [['sw', 'It may use copies of itself', 'self'], ['sw', 'Helpers see the files from the message', 'hfiles'], ...list('subs', 'bot', 'Add an agent', others)]]]],
      ['adv', '<span>Hand the chat over<small>Another agent goes on with the person</small></span>', [...w.hand.flatMap((h, i) => [['in', `When to hand over to ${esc(h.n)}`, 'hw' + i], ['in', 'What to pass on', 'hp' + i]]), ...list('hand', 'bot', 'Add an agent', others, (n) => ({ n }))]],
      ['adv', '<span>Teams<small>Several agents do one task in steps or side by side</small></span>', list('teams', 'users', 'Add a team', ['Write and review', 'Three opinions'])],
      ...(w.id ? [['adv', 'Version history', [['p', `Version ${a.v}, current`], ...[...(a.old ?? [])].reverse().map((v) => ['btn', `Version ${v}`, 'Restore', () => { d.close(); toast(`Version ${v} is restored`); }])]]] : [])],
  })[group];
  w.starters.forEach((x, i) => (s['s' + i] = x)); s.desc = w.desc;
  const d = dialog(T[group], '<div class="form"></div>', '<button class="btn go" data-x>Done</button>');
  again = form(qs('.form', d), defs, s, () => { w.starters = w.starters.map((x, i) => s['s' + i] ?? x); w.desc = s.desc ?? ''; });
  d.addEventListener('close', () => { w.starters = w.starters.filter((x) => x.trim()); Object.keys(s).filter((k) => /^s\d$/.test(k)).forEach((k) => delete s[k]); delete s.desc; after(); });
}
