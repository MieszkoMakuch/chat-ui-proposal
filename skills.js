const slug = (n) => n.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64);
const skillBlank = () => ({ id: null, n: '', d: '', x: '', files: [], tools: [], how: 'both', always: false, on: true, cat: 'General', self: 'Off', mine: 1, source: 'inline', edits: [], hints: [] });
const SKILL_SEED = [
  { n: 'University slide template', d: 'When someone asks for slides or a presentation', x: 'Use the attached template.\nOne idea on a slide, at most 20 words.\nPut the source under every chart.\nFinish with one slide that says what to do next.', files: ['template.pptx', 'colours.md'], tools: ['code'], pub: true, self: 'Suggest them to me', hints: [{ t: 'Say how to name the file', from: 'Slides for the open day', less: [], more: ['Name the file after the topic and the date.'] }], edits: [{ t: 'Added the rule about sources', w: '18 December', by: 'Agent edit' }] },
  { n: 'Official letter', d: 'When a letter to an office or a partner is needed', x: 'Start with the date and the recipient.\nWrite the matter in one sentence.\nList the attachments at the end.' },
  { n: 'House style', d: 'For every text that leaves the department', x: 'Write short sentences.\nUse the full name of the faculty once, then the short one.', always: true },
  { n: 'Chart for a paper', d: 'When a chart goes to a journal', x: 'Always describe both axes.\nUse shades of grey.', files: ['scripts/style.py'], tools: ['code'], mine: 0, by: 'Anna Lee' },
  { n: 'Bibliography', d: 'When references need one style', x: 'Sort by the name of the first author.\nCheck every DOI.', tools: ['web'], mine: 0, by: 'Library', source: 'github' },
];
SKILLS.splice(0, SKILLS.length, ...SKILL_SEED.map((s, i) => ({ ...skillBlank(), id: 's' + i, ...s })));
const SKILL_IDEAS = [['file-text', 'Meeting minutes', 'When notes from a meeting should become minutes', 'Write the decisions first.\nThen the tasks, each with a person and a date.\nIf something is missing, ask about it.'], ['languages', 'Plain language', 'When a text is hard to read', 'Use short sentences and everyday words.\nKeep all facts and numbers.\nExplain every term that has to stay.'], ['image', 'Alt text', 'When a picture needs a description', 'Say what is in the picture in one sentence.\nAdd the numbers if it is a chart.']];
let skillDraft = skillBlank();
const sfind = (id) => SKILLS.find((s) => s.id === id);
const trySkill = (s) => { location.hash = 'new'; if (at === 'new') route(true); setTimeout(() => { extra.skill = s.n; tags(qs('[data-plus]')); qs('.comp textarea')?.focus(); }, 80); };
const skillMenu = (s, listed) => [
  { n: s.on ? 'Turn off for me' : 'Turn on for me', i: s.on ? 'x' : 'check', run: () => { s.on = !s.on; listed ? listed() : route(true); toast(`${s.n} is ${s.on ? 'on' : 'off'} for you`); } },
  ...(s.mine ? [{ n: 'Share', i: 'share-2', run: () => share(s.n, s) }, { n: 'Publish in the Marketplace', i: 'store', run: () => formDialog('Publish in the Marketplace', [['ta', 'Description', 'd'], ['sel', 'Who can find it', 'aud', ['Everyone here', 'Chosen groups']], ['p', 'A moderator checks it before it is visible.']], { d: s.d }, 'Send', () => toast('Sent to the moderators')) }] : []),
  { n: 'Copy the skill ID', i: 'code', run: () => toast('Copied') },
  ...(s.mine ? ['hr', { n: 'Delete', i: 'trash-2', run: () => confirm(`Delete ${esc(s.n)}?`, 'You cannot undo this.', 'Delete', () => { SKILLS.splice(SKILLS.indexOf(s), 1); leave = null; if (listed) listed(); else location.hash = 'skills'; toast('Skill deleted'); }) }] : [])];

const partsOf = (l) => new Map(l.map((x) => [x, x.pin ? 'Pinned' : x.mine ? 'Yours' : 'Shared with you']));
const twoParts = (l, parts, row, none) => ['Pinned', 'Yours', 'Shared with you'].map((t) => [t, l.filter((x) => (parts.get(x) ?? 'Yours') === t)]).filter(([, g]) => g.length).map(([t, g]) => `<h2 class="sec">${t}</h2><ul class="grid tight">${g.map(row).join('')}</ul>`).join('') || `<p class="none">${none}</p>`;

const sharedMark = (x) => (x.mine && (x.pub || (x.all && x.all !== 'No access')) ? `<span class="shm" title="Shared with everyone" role="img" aria-label="Shared with everyone">${ic('users', 's')}</span>` : '');

function skillsPage(arg) {
  if (arg === 'new') return skillPage(skillDraft);
  if (arg !== undefined) { const s = sfind(arg); return s ? skillPage(s) : (location.hash = 'skills'); }
  let q = ''; const parts = partsOf(SKILLS);
  page(twoTabs(true), 'Teach the chat how to do tasks that repeat.', '<div id="res"></div>', `<label class="find">${ic('search', 's')}<input placeholder="Search skills" aria-label="Search skills"></label><button class="ib" data-sk="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button><a class="btn go" href="#skills/new" aria-label="New skill">${ic('plus', 's')}<span class="desk">New skill</span></a>`);
  const row = (s) => { const m = [!s.mine && `by ${esc(s.by)}`, s.always && 'In every message', !s.on && 'Turned off for you'].filter(Boolean).join(', '); return `<li class="item sk1 ${s.on ? '' : 'off1'}" data-id="${s.id}">${face(s)}<div class="tx"><span class="nm1"><a href="#skills/${s.id}">${esc(s.n)}</a>${sharedMark(s)}</span><p>${esc(s.d)}</p>${m ? `<p class="meta">${m}</p>` : ''}</div><button class="ib" data-sk="item" aria-haspopup="menu" aria-label="Options: ${esc(s.n)}">${ic('ellipsis')}</button></li>`; };
  const draw = () => { qs('#res').innerHTML = twoParts(SKILLS.filter((s) => (s.n + s.d).toLowerCase().includes(q)), parts, row, q ? 'No skill matches.' : 'No skills yet. A skill is a saved way of doing a task.'); };
  draw(); qs('.find input', main).oninput = (e) => { q = e.target.value.toLowerCase(); draw(); };
  main.onclick = (e) => {
    const b = e.target.closest('[data-sk]'); if (!b) return;
    if (b.dataset.sk === 'item') return openMenu(b, skillMenu(sfind(b.closest('[data-id]').dataset.id), draw));
    openMenu(b, [{ n: 'Import from a file', i: 'paperclip', run: () => pickFiles(([n]) => { SKILLS.unshift({ ...skillBlank(), id: 's' + Date.now(), n: n.replace(/\.\w+$/, ''), d: 'From a file' }); draw(); }) }, { n: 'Install from GitHub', i: 'github', run: () => formDialog('Install from GitHub', [['in', 'Public repository', 'u', 'https://github.com/'], ['p', 'Only install skills from sources you trust.']], {}, 'Install', () => toast('Installed')) }, 'hr', { n: 'Who may use skills', i: 'lock', run: () => rights('skills') }]);
  };
}

function skillPage(s) {
  current = null;
  const copy = (x) => structuredClone(x), w = s.id ? copy(s) : s, state = (x = w) => JSON.stringify([x.n, x.d, x.x, x.files, x.tools, x.how, x.always, x.cat, x.self]), ro = !s.mine;
  let saved = state(s.id ? w : skillBlank()), busy = false, preview = ro, open = null;
  const dirty = () => !ro && state() !== saved;
  main.innerHTML = `<div class="bar">${burger}<a class="btn plain back" href="#skills">${ic('arrow-left', 's')}Skills</a><span class="gap"></span><span class="acts2"></span></div><div class="page"><h1 class="sr">${esc(w.n || 'New skill')}</h1><div class="ab"><div class="ab1"><input class="abname" placeholder="Untitled skill" aria-label="Name" maxlength="128" autocomplete="off" value="${esc(w.n)}" ${ro ? 'readonly' : ''}><p class="cmd1"></p><p class="err" role="alert" hidden></p><h2><label for="when">When to use it</label></h2><textarea class="inp" id="when" rows="1" maxlength="1024" placeholder="For example: when notes should become minutes" ${ro ? 'readonly' : ''}>${esc(w.d)}</textarea><div class="sh1"></div><div class="task"></div></div><aside class="ab2" aria-label="Files, tools and settings"></aside></div></div>`;
  drawFolder();
  const right = qs('.ab2'), task = qs('.task'), name = qs('.abname'), when = qs('#when'), err = qs('.ab .err'), head = qs('.sh1');
  const top = () => {
    qs('.cmd1').textContent = ro ? `by ${w.by}${w.source === 'github' ? ', kept up to date from GitHub' : ''}` : slug(w.n) && w.how !== 'auto' ? 'In a chat: $' + slug(w.n) : '';
    const d = dirty();
    qs('.acts2').innerHTML = (w.id ? `<button class="ib" data-b="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button><button class="btn ${d ? 'plain' : ''}" data-b="try">Try it</button>` : '') + (!w.id || d ? `<button class="btn go" data-b="save" ${busy ? 'disabled' : ''}>${busy ? (w.id ? 'Saving…' : 'Creating…') : w.id ? 'Save' : 'Create'}</button>` : '');
  };
  const FILE = { md: '# Colours\nNavy for titles, grey for notes.', py: 'import matplotlib.pyplot as plt\nplt.style.use("grayscale")' };
  const drawTask = () => {
    head.innerHTML = open !== null ? `<button class="btn plain back" data-b="text">${ic('arrow-left', 's')}Instructions</button><h2 class="trunc gap">${esc(w.files[open])}</h2>` : `<h2 class="gap"><label for="task">What should it do?</label></h2>${ro ? '' : `<span class="tabs" role="group" aria-label="Show the instructions as"><button data-b="write" aria-pressed="${!preview}">Write</button><button data-b="look" aria-pressed="${preview}">Preview</button></span>`}`;
    if (open !== null) { const t = FILE[w.files[open].split('.').at(-1)]; task.innerHTML = t ? `<textarea aria-label="${esc(w.files[open])}" spellcheck="false" ${ro ? 'readonly' : ''}>${esc(t)}</textarea>` : '<div class="look1"><p class="muted">This file has no preview.</p><button class="btn" data-b="down">Download</button></div>'; return; }
    task.innerHTML = preview ? `<div class="look1" tabindex="0" role="region" aria-label="Instructions">${w.x.trim() ? `<ul>${w.x.trim().split('\n').map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : '<p class="muted">There are no instructions yet.</p>'}</div>`
      : `<textarea id="task" maxlength="100000" placeholder="Write the steps in your own words">${esc(w.x)}</textarea><div class="exs" role="group" aria-label="Examples" ${w.x.trim() ? 'hidden' : ''}>${SKILL_IDEAS.map(([i, n, d], k) => `<button data-ex="${k}">${ic(i)}<b>${n}</b><span class="trunc">${d}</span></button>`).join('')}</div>`;
  };
  const says = { ve: () => (w.edits.length ? `${w.edits.length} change${w.edits.length > 1 ? 's' : ''}` : ''), su: () => (w.hints.length ? `${w.hints.length} new` : ''), ad: () => (w.always ? 'In every message' : '') };
  const draw = () => {
    const rows = [['ve', 'Versions', 'history'], ['su', 'Suggestions', 'message-circle'], ['ad', 'Advanced', 'sliders-horizontal']].filter(([k]) => k === 'ad' || w.id);
    right.innerHTML = `<section id="afiles"><h2>Files</h2>${w.files.map((f, i) => `<div class="ali"><button class="fopen" data-open="${i}">${ic(kind(f)[0])}<span class="trunc">${esc(f)}</span></button>${!w.id ? '<span class="muted">Uploads on Create</span>' : ''}${ro ? '' : `<button class="ib" data-file="${i}" aria-haspopup="menu" aria-label="Options: ${esc(f)}">${ic('ellipsis', 's')}</button>`}</div>`).join('')}${ro ? (w.files.length ? '' : '<p class="muted">None</p>') : `<button class="${w.files.length ? 'ali addb' : 'dz'}" data-b="file">${ic(w.files.length ? 'plus' : 'paperclip')}<span>${w.files.length || isPhone() ? 'Add files' : 'Drop files here or choose them'}</span></button>`}</section>
      <section><h2>Tools it may use</h2>${w.tools.map((k) => `<div class="ali">${ic(toolOf(k).i)}<span class="trunc gap">${esc(toolOf(k).n)}</span>${ro ? '' : `<button class="ib" data-untool="${k}" aria-label="Remove ${esc(toolOf(k).n)}">${ic('x', 's')}</button>`}</div>`).join('') || `<p class="muted">${ro ? 'None' : 'Only those that are on in the chat'}</p>`}${ro ? '' : `<button class="ali addb" data-b="tool" aria-haspopup="menu">${ic('plus')}<span>Add a tool</span></button>`}</section>
      ${ro ? '' : `<section><h2>How it starts</h2><button class="sw" role="switch" data-b="auto" aria-checked="${w.how !== 'manual'}"><span>Use without asking<small>When a task fits. Off: only with $</small></span><span class="switch"></span></button></section>
      <section>${rows.map(([k, n, i]) => `<button class="ali addb" data-rare="${k}">${ic(i)}<span class="gap">${n}</span><span class="muted">${says[k]()}</span>${ic('chevron-right', 's')}</button>`).join('')}</section>`}`;
    top();
  };
  const redrawAt = (sel) => { if (!main.contains(right)) return; draw(); if (sel) qs(sel)?.focus({ preventScroll: true }); };
  const halt = (t, el) => { err.hidden = false; err.textContent = t; el.setAttribute('aria-invalid', true); el.focus(); };
  const save = async (then) => {
    if (busy) return; err.hidden = true;
    if (!w.x.trim()) { open = null; preview = false; drawTask(); return halt('Say what it should do.', qs('#task')); }
    if (!w.d.trim()) return halt('Say when to use it. The model reads this sentence and decides.', when);
    if (!slug(w.n)) return halt('Give it a name.', name);
    if (SKILLS.some((x) => x.mine && x.id !== w.id && slug(x.n) === slug(w.n))) return halt('You already have a skill with this name.', name);
    const first = !w.id; busy = true; top(); await wait(500); busy = false;
    if (first) { w.id = 's' + Date.now(); skillDraft = skillBlank(); SKILLS.unshift(copy(w)); } else SKILLS[SKILLS.findIndex((x) => x.id === w.id)] = { ...copy(w), on: s.on, shared: s.shared, all: s.all };
    saved = state(); s = sfind(w.id); if (then) return then();
    if (main.contains(right)) { if (first) { history.replaceState(null, '', '#skills/' + w.id); at = shown = 'skills/' + w.id; } draw(); }
    toast(first ? 'Skill created' : 'Saved');
  };
  leave = { dirty, ask: (go) => { const d = dialog(w.id ? 'Save your changes?' : 'Keep this skill?', `<p>${w.id ? 'Your changes will be lost if you do not save.' : 'The skill will be lost if you do not create it.'}</p>`, `<button class="btn plain" data-n>Do not save</button><button class="btn go">${w.id ? 'Save' : 'Create'}</button>`); qs('.go', d).focus(); qs('.go', d).onclick = () => { d.close(); save(go); }; qs('[data-n]', d).onclick = () => { d.close(); if (!w.id) skillDraft = skillBlank(); saved = state(); go(); }; } };
  const calm = (el) => { err.hidden = true; el.removeAttribute('aria-invalid'); top(); };
  name.oninput = () => { w.n = name.value; calm(name); }; when.oninput = () => { w.d = when.value; calm(when); }; name.onkeydown = when.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); (e.target === name ? when : qs('#task'))?.focus(); } };
  task.oninput = (e) => { if (open !== null) return; w.x = e.target.value; qs('.exs').hidden = !!w.x.trim(); calm(e.target); };
  const addFiles = (l) => { w.files.push(...l.filter((n) => !w.files.includes(n))); redrawAt('[data-b=file]'); }, box = qs('.ab');
  if (!ro) { box.ondragover = (e) => { e.preventDefault(); right.classList.add('drop'); }; box.ondragleave = () => right.classList.remove('drop'); box.ondrop = (e) => { e.preventDefault(); right.classList.remove('drop'); addFiles([...e.dataTransfer.files].map((f) => f.name)); }; }
  const keepHistory = () => { s.edits = copy(w.edits); s.hints = copy(w.hints); };
  const rows = {
    ve: () => { let again; const d = dialog('Versions', '<p class="muted">Changes that agents made. Each one can be undone.</p><div class="form"></div>', '<button class="btn" data-x>Done</button>', 'big1'); again = form(qs('.form', d), () => (w.edits.length ? w.edits.map((v, i) => ['btn', esc(v.t), i ? 'Restore' : 'Undo', () => { w.edits.splice(i, 1); keepHistory(); again(); draw(); toast(i ? 'Version restored' : 'Last change undone'); }, `${v.by}, ${v.w}`]) : [['p', 'No changes recorded yet.']]), {}); },
    su: () => {
      const d = dialog('Suggestions', '<div></div>', '<button class="btn" data-x>Done</button>', 'big1'), b = qs('.db div', d);
      const show = () => { b.innerHTML = w.hints.map((h, i) => `<h3>${esc(h.t)}</h3><p class="muted">From the chat “${esc(h.from)}”</p><pre class="dif">${h.less.map((l) => `<del>${esc(l)}</del>`).join('')}${h.more.map((l) => `<ins>${esc(l)}</ins>`).join('')}</pre><div class="df flush"><button class="btn" data-h="${i},0">Dismiss</button><button class="btn go" data-h="${i},1">Add to the skill</button></div>`).join('') || '<p class="muted">No suggestions. Agents can suggest improvements while they use the skill. You turn it on under Advanced.</p>'; };
      show(); b.onclick = (e) => { const [i, yes] = e.target.closest('[data-h]')?.dataset.h.split(',') ?? []; if (i === undefined) return; const h = w.hints.splice(i, 1)[0], add = (x) => [...x.split('\n').filter((l) => !h.less.includes(l)), ...h.more].join('\n'); if (+yes) { const was = dirty(); w.x = add(w.x); s.x = add(s.x); w.edits.unshift({ t: h.t, w: 'today', by: 'Agent edit, approved by you' }); if (!was) saved = state(); drawTask(); toast('Added to the skill'); } keepHistory(); show(); draw(); qs('[data-x]', d).focus(); };
    },
    ad: () => { const v = { always: w.always, by: w.how !== 'auto', cat: w.cat, self: w.self }, d = formDialog('Advanced', [['sw', 'Use it in every message', 'always', 'Not only when a task fits'], ['sw', 'People can start it with $', 'by'], ['sel', 'Category', 'cat', ['General', 'Teaching', 'Research']], ['sel', 'Improvements by agents', 'self', ['Off', 'Suggest them to me', 'Small ones at once'], 'What an agent may change while it uses the skill']], v, ''); d.addEventListener('close', () => { w.always = !!v.always; w.cat = v.cat; w.self = v.self; w.how = w.how === 'manual' ? 'manual' : v.by ? 'both' : 'auto'; redrawAt('[data-rare=ad]'); }); },
  };
  main.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.ex) { const [, n, wh, x] = SKILL_IDEAS[d.ex]; w.x = x; if (!w.d.trim()) when.value = w.d = wh; if (!w.n.trim()) name.value = w.n = n; err.hidden = true; drawTask(); top(); return qs('#task').focus(); }
    if (d.rare) return rows[d.rare]();
    if (d.open) { open = +d.open; drawTask(); return qs('[data-b=text]').focus(); }
    if (d.untool) { w.tools = w.tools.filter((k) => k !== d.untool); return redrawAt('[data-b=tool]'); }
    if (d.file) return openMenu(b, [{ n: 'Open', i: 'eye', run: () => { open = +d.file; drawTask(); } }, { n: 'Remove', i: 'x', run: () => { w.files.splice(d.file, 1); if (open !== null) { open = null; drawTask(); } redrawAt('[data-b=file]'); } }]);
    ({
      file: () => pickFiles(addFiles), text: () => { open = null; drawTask(); }, write: () => { preview = false; drawTask(); qs('#task').focus(); }, look: () => { preview = true; drawTask(); qs('[data-b=look]').focus(); }, down: () => toast('Download started'),
      tool: () => openMenu(b, [...COMMON.map((c) => c[0]), ...PLUGINS.filter((p) => p.state === 'on').map((p) => p.id)].map((k) => ({ n: toolOf(k).n, on: w.tools.includes(k), i: toolOf(k).i, run: (v) => { w.tools = v ? [...w.tools, k] : w.tools.filter((x) => x !== k); top(); } }))),
      auto: () => { w.how = w.how === 'manual' ? 'both' : 'manual'; b.setAttribute('aria-checked', w.how !== 'manual'); top(); }, save: () => save(), more: () => openMenu(b, skillMenu(s)),
      try: () => { const go = () => { leave = null; trySkill(sfind(w.id)); }; dirty() ? save(go) : go(); },
    })[d.b]?.();
  };
  
  right.addEventListener('focusin', (e) => { if (e.target.dataset?.b === 'tool' && right.dataset.t !== String(w.tools)) { right.dataset.t = String(w.tools); redrawAt('[data-b=tool]'); } });
  right.dataset.t = String(w.tools); drawTask(); draw(); if (!s.id && !isPhone()) qs('#task').focus();
}

const skillsOf = (w) => { const m = w.set.skills ?? 'Off', n = SKILLS.filter((x) => w.set['skill ' + x.n]).length; return m === 'All' ? 'All' : m === 'Selected' && n ? `${n} chosen` : 'Off'; };

function agentSkills(w, after) {
  const s = w.set, d = dialog('Skills', `<button type="button" class="sw" role="switch" data-all><span>Let the agent choose from all<small>Also from skills you add later</small></span><span class="switch"></span></button><label class="find">${ic('search', 's')}<input placeholder="Search skills" aria-label="Search skills"></label><div class="slist"></div>`, '<button class="btn go" data-x>Done</button>', 'big1 pick1'), list = qs('.slist', d), find = qs('.find input', d);
  const has = (x) => s.skills === 'All' || (s.skills === 'Selected' && !!s['skill ' + x.n]);
  list.innerHTML = SKILLS.map((x, i) => `<button type="button" class="sw" role="switch" data-i="${i}"><span>${esc(x.n)}<small>${esc(x.d)}</small></span><span class="switch"></span></button>`).join('') + '<p class="muted" hidden>No skill matches.</p>';
  const put = () => { qs('[data-all]', d).setAttribute('aria-checked', s.skills === 'All'); list.querySelectorAll('[data-i]').forEach((b) => b.setAttribute('aria-checked', has(SKILLS[b.dataset.i]))); };
  put(); find.oninput = () => { const q = find.value.trim().toLowerCase(); let n = 0; list.querySelectorAll('[data-i]').forEach((b) => { const x = SKILLS[b.dataset.i]; b.hidden = !(x.n + ' ' + x.d).toLowerCase().includes(q); n += !b.hidden; }); qs('.muted', list).hidden = !!n; };
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[role=switch]'); if (!b) return;
    if ('all' in b.dataset) s.skills = s.skills === 'All' ? (SKILLS.some((x) => s['skill ' + x.n]) ? 'Selected' : 'Off') : 'All';
    else { const x = SKILLS[b.dataset.i]; if (s.skills === 'All') SKILLS.forEach((y) => (s['skill ' + y.n] = y !== x)); else s['skill ' + x.n] = !has(x); s.skills = SKILLS.some((y) => s['skill ' + y.n]) ? 'Selected' : 'Off'; }
    put();
  });
  d.addEventListener('close', after); qs('[data-all]', d).focus();
}
let autoFor = null; 
const autosOf = (w) => { if (!w.id) return 'After Create'; const l = autoPage.of(w.n); return !l.length ? 'None' : l.length > 1 ? `${l.length} on a schedule` : l[0].when.replace(/ at .*/, ''); };
function agentAutos(w, after) {
  if (!w.id) return toast('Create the agent first. An automation needs an agent that is saved.');
  const l = autoPage.of(w.n), d = dialog('Automations', `<p class="muted">What ${esc(w.n)} does without you.</p><div class="slist">${l.map((a) => `<a class="mi mdl" href="#automations/${a.id}"><span class="tx">${esc(a.n)}<span>${esc(a.when)}${a.on ? '' : ', turned off'}</span></span>${ic('chevron-right', 's')}</a>`).join('') || '<p>Nothing yet.</p>'}</div>`, `<button class="btn" data-x>Done</button><button class="btn go" data-new>${ic('plus', 's')}New automation</button>`, 'big1');
  qs('[data-new]', d).onclick = () => { autoFor = w.n; d.close(); location.hash = 'automations/new'; };
  d.addEventListener('click', (e) => { if (e.target.closest('a')) d.close(); }); d.addEventListener('close', after); (qs('a', d) ?? qs('[data-new]', d)).focus();
}
