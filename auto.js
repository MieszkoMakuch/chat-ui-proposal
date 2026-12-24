const autoPage = (() => {
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], NOW = new Date(2026, 11, 24, 10, 20); 
const run = (s, w, d, x = {}) => ({ s, w, d, ...x }); 
const IDEAS = [
  ['calendar', 'Week ahead', 'Lists your meetings and what to prepare for each one.', { f: 'weekly', days: [1], t: '07:00' }, 'Look at my calendar for this week.\nList the meetings day by day and say what I should prepare.', 'Planner'],
  ['file-text', 'Weekly report', 'Asks four short questions, then writes half a page.', { f: 'weekly', days: [5], t: '14:00' }, 'Ask me four short questions about my week.\nWhen I have answered, write a report of half a page.', 'Planner'],
  ['book-open', 'Reading for the group', 'Picks one new paper and three questions to discuss.', { f: 'weekly', days: [2], t: '09:00' }, 'Pick one new paper about [your topic].\nGive me the link, a summary in three sentences and three questions for our reading group.', 'Research assistant'],
  ['mail', 'Unanswered emails', 'Finds emails that still wait for your answer.', { f: 'weekdays', t: '15:30' }, 'Find emails from the last three days that wait for my answer.\nFor each one: who wrote it, what they need and by when.', 'Planner'],
  ['languages', 'Language practice', 'Gives you ten new words and a short text every day.', { f: 'daily', t: '08:30' }, 'Teach me ten new words in [language].\nThen write a short text that uses them and ask me two questions about it.', 'Research assistant'],
  ['coins', 'Budget check', 'Compares what was spent with the plan, once a month.', { f: 'monthly', dom: 1, t: '09:00' }, 'Compare the spending in [the budget file] with the plan.\nList what is over the plan and by how much.', 'Survey analyst'],
];
let AUTO = [
  { id: 'grants', n: 'New grant calls', a: 'Research assistant', c: { f: 'weekly', days: [1], t: '08:00' }, on: false, needs: 'Google Drive', p: 'Search the web for open grant calls in environmental chemistry.\nList the name, the amount, the deadline and the link. Save the list in our folder.', proj: 'Grant proposal', runs: [run('refused', 'Monday, 8:00', ''), run('success', '14 December, 8:00', '2 min', { a: 'I found one new call and saved it in your folder.' }), run('success', '7 December, 8:00', '2 min', { a: 'There are no new calls this week.' }), run('success', '30 November, 8:00', '2 min', { a: 'I found three new calls. The first deadline is 15 January.' })] },
  { id: 'digest', n: 'Survey digest', a: 'Survey analyst', c: { f: 'weekdays', t: '09:00' }, on: true, p: 'Sum up the new survey answers in three sentences.\nThen send them to the channel #teaching.', files: ['survey_autumn.csv'], runs: [run('requires_action', 'Today, 9:00', '', { a: 'There are 18 new answers. May I send the summary to #teaching?', tool: 'Slack: send a message', text: '18 new answers since yesterday. Most people like the shorter lectures. Three ask for more examples.' }), run('success', 'Yesterday, 9:00', '1 min', { a: 'I sent the summary of 11 new answers to #teaching.' }), run('skipped_overlap', 'Tuesday, 9:00', ''), run('error', 'Monday, 9:00', '5 s'), run('success', '18 December, 9:00', '1 min', { a: 'I sent the summary of 24 new answers to #teaching.' }), run('success', '17 December, 9:00', '1 min', { a: 'There were no new answers, so I did not send anything.' })] },
  { id: 'rooms', n: 'Free rooms for tomorrow', a: 'Planner', c: { f: 'weekdays', t: '14:00' }, on: true, p: 'List the seminar rooms that are free tomorrow after 12:00.\nPut rooms with a projector first.', runs: [run('success', 'Yesterday, 14:00', '20 s', { a: 'Four rooms are free. The largest one has 40 seats.' }), run('success', 'Tuesday, 14:00', '18 s', { a: 'Two rooms are free, both without a projector.' })] },
  { id: 'notes', n: 'Meeting notes into tasks', a: 'Planner', c: { f: 'weekly', days: [4], t: '16:00' }, on: true, p: 'Turn the notes of the lab meeting into tasks with names.\nAsk me when a task has no owner.', runs: [run('success', '17 December, 16:00', '1 min', { a: 'I made six tasks. Two of them have no owner yet.' })] },
  { id: 'due', n: 'Deadline reminder', a: 'Research assistant', c: { f: 'weekdays', t: '07:30' }, on: true, p: 'Tell me what is due in the next 14 days.\n15 January: grades for Statistics\n31 January: annual report\nIf nothing is due, write one line.', runs: [run('success', 'Today, 7:30', '20 s', { a: 'Nothing is due in the next 14 days.' }), run('success', 'Yesterday, 7:30', '18 s', { a: 'Nothing is due in the next 14 days.' })] },
  { id: 'papers', n: 'New papers', a: 'Research assistant', c: { f: 'daily', t: '08:00' }, on: true, p: 'Find new papers about water quality and ask three questions about them.', runs: [run('success', 'Today, 8:00', '1 min', { a: 'I found two papers about sensors in rivers.' })] },
  { id: 'syllabus', n: 'Syllabus check', a: 'Syllabus assistant', c: { f: 'weekly', days: [1], t: '08:00' }, on: true, p: 'Read the syllabus and list what is missing.', files: ['Course syllabus.docx'], runs: [run('success', 'Monday, 8:00', '1 min', { a: 'The learning outcomes are complete. The reading list has no dates.' })] },
  { id: 'month', n: 'Report for the month', a: 'Survey analyst', c: { f: 'monthly', dom: 28, t: '09:00' }, on: true, p: 'Collect the costs and results of the month on one page.', proj: 'Grant proposal', runs: [run('success', '28 November, 9:00', '3 min', { a: 'The report is ready. Travel is 8% over the plan.' })] },
  { id: 'issue', n: 'New issue in the lab code', a: 'Code helper', ev: { src: 'github', where: 'lab/measurements', on: ['An issue is opened'] }, on: true, p: 'Ask for what is missing to repeat the problem, and suggest a label.', runs: [run('success', 'Tuesday, 16:12', '50 s', { a: 'I asked for the version of the sensor and suggested the label “bug”.' })] },
  { id: 'exam', n: 'Exam practice', a: 'Research assistant', c: { f: 'weekly', days: [0], t: '18:00' }, on: false, p: 'Write five practice questions with answers about descriptive statistics.', runs: [run('success', '13 December, 18:00', '1 min', { a: 'Here are five questions, from easy to hard.' })] },
];
const SRC = { github: ['GitHub', 'github', 'Repository', 'lab/measurements', ['An issue is opened', 'A pull request is opened', 'A review is requested', 'A check fails', 'Someone comments']], linear: ['Linear', 'linear', 'Team', 'Lab software', ['An issue is created', 'An issue changes its state', 'Someone comments']], webhook: ['Webhook', 'webhook', 'Name of the source', '', ['Any event']] };
const WORD = { success: 'Finished', error: 'Failed', interrupted: 'Stopped', skipped_overlap: 'Skipped', skipped_balance: 'Skipped', refused: 'Did not start', requires_action: 'Waits for your approval', started: 'Running now' };
const WHY = { error: 'The chat shows how far it got.', skipped_overlap: 'The run before it was still going.', skipped_balance: 'There was not enough balance.', interrupted: 'It was stopped before the end.' };
const NODE = { success: 'check', error: 'x', interrupted: 'square', requires_action: 'hand', refused: 'slash', skipped_overlap: 'slash', skipped_balance: 'slash' }, CHATTED = ['success', 'error', 'interrupted', 'requires_action', 'started'];
const REP = { hourly: 'Every hour', daily: 'Every day', weekdays: 'Every weekday', weekly: 'Every week', monthly: 'Every month', cron: 'Custom' };
const ORD = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const byId = (id) => AUTO.find((a) => a.id === id), join = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1)), lower = (s) => s.replace(/^(An?|Any|Some)/, (x) => x.toLowerCase());
const first = (p) => p.split('\n')[0];

const often = (a) => (a.ev ? `When ${lower(a.ev.on[0])}${a.ev.on.length > 1 ? ` and ${a.ev.on.length - 1} more` : ''}` : { weekly: a.c.days?.length ? `Every ${join([...a.c.days].sort((x, y) => (x || 7) - (y || 7)).map((x) => DAYS[x]))}` : 'Choose a day', monthly: `${ORD(a.c.dom || 1)} of every month`, cron: 'Custom: ' + a.c.x }[a.c.f] ?? REP[a.c.f]);
const when = (a) => often(a) + (a.ev ? ' in ' + (a.ev.where || SRC[a.ev.src][0]) : a.c.f === 'cron' ? '' : a.c.f === 'hourly' ? ` at :${a.c.t.slice(-2)}` : ` at ${a.c.t.replace(/^0/, '')}`);
function next(a) {
  const c = a.c; if (!c || c.f === 'cron') return null;
  const d = new Date(NOW), [h, m] = c.t.split(':').map(Number); d.setSeconds(0, 0);
  if (c.f === 'hourly') { d.setMinutes(m); if (d <= NOW) d.setHours(d.getHours() + 1); return d; }
  d.setHours(h, m); const fits = () => d > NOW && { daily: true, weekdays: d.getDay() % 6 !== 0, weekly: c.days?.includes(d.getDay()), monthly: d.getDate() === (c.dom || 1) }[c.f];
  for (let i = 0; i < 400; i++) { if (fits()) return d; d.setDate(d.getDate() + 1); } return null;
}
const clock = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`, away = (d) => Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(NOW).setHours(0, 0, 0, 0)) / 864e5);
const dayName = (d) => ['Today', 'Tomorrow'][away(d)] ?? `${DAYS[d.getDay()]}, ${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'long' })}`;
const last = (a) => a.runs[0], live = (a) => last(a)?.s === 'started';
const bad = (a) => (a.needs ? `${a.needs} needs you to sign in again.` : a.on && last(a)?.s === 'requires_action' ? 'Waits for your approval.' : a.on && last(a)?.s === 'error' ? 'The last run failed.' : '');

const sw = (a) => `<button class="swb" role="switch" aria-checked="${a.on}" data-sw="${a.id}" aria-label="${esc(a.n)}: on"><span class="switch"></span></button>`;
const frame = (cls, body, back) => { page('', '', '', '', back); const e = qs('.in', main); e.className = `in auto ${back ? 'deep' : ''} ${cls}`; e.innerHTML = body; };
const act = (a) => (a.needs ? `<button class="btn" data-fix="${a.id}">Sign in</button>` : a.on && last(a)?.s === 'requires_action' ? `<a class="btn" href="#chat/${last(a).id}">Review</a>` : '');

const row = (a, side) => { const w = bad(a); return `<li class="k1 ${a.on || a.needs ? '' : 'off'}" data-row="${a.id}">${side}<div class="kb"><a href="#automations/${a.id}">${esc(a.n)}</a><p class="${a.needs || (w && last(a).s === 'error') ? 'bad' : ''}">${live(a) ? '<i class="spin"></i>Running now' : w || esc(first(a.p))}</p><small>${ic('bot', 's')}<span>${esc(a.a)}</span><span>${esc(often(a))}</span></small></div>${act(a) || sw(a)}</li>`; };
const place = (a) => (bad(a) ? 'Needs attention' : !a.on ? 'Off' : !next(a) ? 'When something happens' : next(a));
let snap = []; 
function drawList() {
  const q = qs('.auto .find input').value.trim().toLowerCase(), l = snap.filter(([, a]) => AUTO.includes(a) && (a.n + a.p + a.a + when(a)).toLowerCase().includes(q)), days = new Map();
  const group = (t, icon) => { const x = l.filter(([p]) => p === t); return x.length ? `<section><h2>${t}</h2><ul>${x.map(([, a]) => row(a, `<span class="kt ico">${icon(a)}</span>`)).join('')}</ul></section>` : ''; };
  l.filter(([p]) => p instanceof Date).sort((x, y) => x[0] - y[0]).forEach((x) => { const k = x[0].toDateString(); days.set(k, [...(days.get(k) ?? []), x]); });
  const date = (d) => `<h3 class="kd ${away(d) ? '' : 'now'}"><span class="sr">${dayName(d)}</span><span aria-hidden="true">${DAYS[d.getDay()].slice(0, 3)}</span><b aria-hidden="true">${d.getDate()}</b>${d.getMonth() === NOW.getMonth() ? '' : `<span aria-hidden="true">${d.toLocaleDateString('en-GB', { month: 'short' })}</span>`}</h3>`;
  qs('.tl').innerHTML = group('Needs attention', (a) => ic(a.needs || last(a)?.s === 'error' ? 'triangle-alert' : 'hand')) + (days.size ? `<section><h2>Coming up</h2>${[...days.values()].map((x) => `<div class="kday">${date(x[0][0])}<ul>${x.map(([d, a]) => row(a, `<span class="kt">${clock(d)}</span>`)).join('')}</ul></div>`).join('')}</section>` : '') + group('When something happens', (a) => ic(a.ev ? SRC[a.ev.src][1] : 'clock')) + group('Off', () => '') || '<p class="none">No automation with this word.</p>';
}
const ideas = () => `<section class="ideas"><h2>Ideas</h2><ul>${IDEAS.map(([i, n, d], k) => `<li><a href="#automations/new/${k}">${ic(i)}<b>${n}</b><span>${d}</span></a></li>`).join('')}</ul></section>`;
function listAuto() {
  const add = `<a class="btn go" href="#automations/new" aria-label="New automation">${ic('plus', 's')}<span class="desk">New</span></a>`;
  if (!AUTO.length) return frame('', `<div class="head"><h1>Automations</h1>${add}</div><p class="lead">Give an agent a task and a time. Each result waits for you as a chat.</p>${ideas()}`);
  frame('', `<div class="head"><h1>Automations</h1><label class="find">${ic('search', 's')}<input placeholder="Search" aria-label="Search automations"></label>${add}</div><div class="tl"></div>${ideas()}`);
  snap = AUTO.map((a) => [place(a), a]); drawList(); qs('.auto .find input').oninput = drawList;
}

function flip(a) {
  a.on = !a.on; if (a.on) delete a.needs;
  document.querySelectorAll(`[data-sw="${a.id}"]`).forEach((b) => b.setAttribute('aria-checked', a.on)); qs(`[data-row="${a.id}"]`)?.classList.toggle('off', !a.on);
  const n = qs('[data-next]'); if (n) n.innerHTML = nextText(a);
  qs('#live').textContent = `${a.n} is ${a.on ? 'on' : 'off'}`;
}

const nextText = (a) => { const d = a.on && next(a); return !a.on ? '<b>Off</b>' : a.ev ? `<b>${esc(often(a))}</b><span>in ${esc(a.ev.where || SRC[a.ev.src][0])}</span>` : d ? `<b>${dayName(d)}, ${clock(d)}</b><span>${away(d) > 1 ? `in ${away(d)} days` : often(a)}</span>` : `<b>${esc(often(a))}</b>`; };
const node = (r) => `<i class="nd ${r.s}">${r.s === 'started' ? '<i class="spin"></i>' : ic(NODE[r.s], 's')}</i>`;
const told = (r) => esc(r.why ?? r.a ?? WHY[r.s] ?? '');
function readAuto(a) {
  const r = last(a), w = bad(a), info = [['Files', a.files?.join(', ')], ['Project', a.proj], ['Result', a.fixed ? `Goes on in “${a.fixed}”` : 'A new chat each time'], ['Time zone', a.ev ? '' : a.zone ?? 'Europe/London']].filter((x) => x[1]);
  const runRow = (x) => `<li>${node(x)}<div>${CHATTED.includes(x.s) ? `<a href="#chat/${x.id}">${x.w}</a>` : `<span>${x.w}</span>`}<em class="${x.s === 'error' ? 'bad' : ''}">${WORD[x.s]}${x.d ? ` in ${x.d}` : ''}</em>${told(x) ? `<p>${told(x)}</p>` : ''}</div>${CHATTED.includes(x.s) ? ic('chevron-right', 's') : ''}</li>`;
  frame('one', `<div class="hd">${face({ n: a.a }, 'big2')}<div class="ht"><h1>${esc(a.n)}</h1><p>${esc(a.a)}<span>${esc(when(a))}</span></p></div><div class="ha">${sw(a)}<button class="btn" data-run="${a.id}" ${live(a) ? 'disabled' : ''}>Run now</button><button class="ib" data-menu="${a.id}" aria-haspopup="menu" aria-label="More">${ic('ellipsis')}</button></div></div>
    <p class="atask">${esc(a.p)}</p>
    <div class="two"><section><h2>Next run</h2><div data-next>${nextText(a)}</div></section><section><h2>Last result</h2>${r ? `<div><b class="${a.needs || r.s === 'error' ? 'bad' : ''}">${a.needs ? `${esc(a.needs)} needs you to sign in again` : WORD[r.s]}</b><span>${a.needs ? `It did not start on ${r.w}. It is off until you sign in.` : r.w}</span></div>${told(r) ? `<p>${told(r)}</p>` : ''}<div class="ra">${act(a).replace('class="btn"', 'class="btn go"')}${r.s === 'started' ? '<button class="btn" data-stop>Stop</button>' : CHATTED.includes(r.s) && r.s !== 'requires_action' ? `<a class="btn" href="#chat/${r.id}">Open the chat</a>` : ''}</div>` : '<div><b>No runs yet</b><span>Try it now with “Run now”.</span></div>'}</section></div>
    ${a.runs.length > 1 ? `<section class="runs"><h2>Earlier runs</h2><ol>${a.runs.slice(1, 7).map(runRow).join('')}</ol></section>` : ''}
    <section><h2>Details</h2><dl class="det">${info.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`, ['automations', 'Automations']);
}

function formAuto(a, idea) {
  const w = a ? structuredClone(a) : { n: idea?.[1] ?? '', p: idea?.[4] ?? '', a: autoFor ?? idea?.[5] ?? '', c: structuredClone(idea?.[3]) ?? { f: 'weekdays', t: '09:00' } }; autoFor = null;
  w.files ??= []; w.zone ??= 'Europe/London'; let named = !!w.n; const state = () => JSON.stringify(w); let saved = state(); const isNew = !a;
  main.innerHTML = `<div class="bar">${burger}<a class="btn plain back" href="#automations${a ? '/' + a.id : ''}">${ic('arrow-left', 's')}<span class="trunc">${a ? esc(a.n) : 'Automations'}</span></a><span class="gap"></span><button class="btn go" data-save>${a ? 'Save' : 'Create'}</button></div><div class="page"><h1 class="sr">${a ? 'Edit automation' : 'New automation'}</h1><div class="ab autof"><div class="ab1"><div class="abn"><input class="abname" placeholder="Untitled automation" aria-label="Name" maxlength="256" autocomplete="off" value="${esc(w.n)}"></div><p class="err" role="alert" hidden></p><h2><label for="task">What should it do?</label></h2><div class="task"><textarea id="task" placeholder="Write it as you would write it in a chat">${esc(w.p)}</textarea><div class="exs" role="group" aria-label="Ideas" ${w.p ? 'hidden' : ''}>${IDEAS.slice(0, 3).map(([i, n, d], k) => `<button data-ex="${k}">${ic(i)}<b>${n}</b><span class="trunc">${d}</span></button>`).join('')}</div></div></div><aside class="ab2" aria-label="Time, agent and files"></aside></div></div>`;
  main.onclick = null; drawFolder(); const right = qs('.ab2'), name = qs('.abname'), task = qs('#task'), err = qs('.ab .err');
  const pick = (id, label, value, icon = '') => `<div class="set"><span id="l-${id}">${label}</span><button type="button" class="btn plain" data-f="${id}" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}: ${esc(value)}">${icon}<span class="trunc">${esc(value)}</span>${ic('chevron-down', 's')}</button></div>`;
  const sum = () => { const n = next(w), e = qs('.sum'); if (e) e.textContent = w.c?.f === 'cron' ? 'The next run is shown after you save.' : n ? `Next run: ${dayName(n).replace(/^To/, 'to')}, ${clock(n)}` : w.ev ? '' : 'Choose at least one day.'; };
  const draw = (focus) => {
    const c = w.c, s = w.ev && SRC[w.ev.src];
    right.innerHTML = `<section><h2>When</h2>${a ? '' : pick('kind', 'Starts', w.ev ? 'When something happens' : 'At a set time')}${w.ev ? `${pick('src', 'Source', s[0], ic(s[1], 's'))}<label class="set"><span>${s[2]}</span><input class="inp" data-where value="${esc(w.ev.where)}" placeholder="Lab booking"></label>${w.ev.src === 'webhook' ? '<p class="help">You get the address and the secret after you create it.</p>' : pick('ev', 'Starts when', w.ev.on[0])}`
      : `${pick('f', 'Repeats', REP[c.f])}${c.f === 'weekly' ? `<div class="days" role="group" aria-label="Days">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button type="button" aria-pressed="${!!c.days?.includes(d)}" data-d="${d}" aria-label="${DAYS[d]}">${DAYS[d][0]}</button>`).join('')}</div>` : ''}${c.f === 'monthly' ? pick('dom', 'Day', ORD(c.dom ||= 1)) : ''}${c.f === 'cron' ? `<label class="set"><span>Cron expression</span><input class="inp" data-x value="${esc(c.x ??= '0 9 * * 1-5')}"></label>` : c.f === 'hourly' ? pick('min', 'At minute', ':' + c.t.slice(-2)) : `<label class="set"><span>Time</span><input class="inp" type="time" data-t value="${c.t}"></label>`}`}<p class="sum help" role="status"></p></section>
      <section><h2>Agent</h2><button type="button" class="ali addb" data-f="ag" aria-haspopup="listbox" aria-expanded="false">${w.a ? face({ n: w.a }) : ic('bot')}<span class="gap">${w.a ? esc(w.a) : 'Choose who does it'}</span>${ic('chevron-down', 's')}</button></section>
      <section><h2>Files</h2>${w.files.map((f, i) => `<div class="ali">${ic('file-text')}<span class="trunc gap">${esc(f)}</span><button type="button" class="ib" data-rm="${i}" aria-label="Remove ${esc(f)}">${ic('x', 's')}</button></div>`).join('')}<button type="button" class="ali addb" data-f="file" aria-haspopup="menu">${ic('plus')}<span>Add files</span></button></section>
      <section><h2>Result</h2>${a ? `<div class="set"><span>Goes to</span><span class="muted">${w.fixed ? `“${esc(w.fixed)}”` : 'A new chat each time'}</span></div>` : pick('to', 'Goes to', w.fixed ?? 'A new chat each time')}${pick('proj', 'Project', w.proj ?? 'No project')}${w.ev ? '' : pick('zone', 'Time zone', w.zone)}</section>`;
    sum(); if (focus) qs(focus, right)?.focus({ preventScroll: true });
  };
  const fail = (t, el) => { err.hidden = false; err.textContent = t; el.setAttribute('aria-invalid', true); el.focus(); }, clear = () => { err.hidden = true; main.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid')); };
  const save = (then) => {
    if (!w.p.trim()) return fail('Say what it should do.', task); if (!w.a) return fail('Choose an agent. It does the work.', qs('[data-f=ag]')); if (!w.ev && w.c.f === 'weekly' && !w.c.days?.length) return fail('Choose at least one day.', qs('[data-d="1"]'));
    const o = { runs: [], on: true, ...w, id: a?.id ?? 'a' + Date.now(), n: w.n.trim() || first(w.p).slice(0, 40) }; if (o.ev) delete o.c;
    if (a) AUTO[AUTO.indexOf(a)] = o; else AUTO.unshift(o);
    saved = state(); leave = null; if (then) return then(); location.hash = 'automations/' + o.id; toast(a ? 'Saved' : 'Automation created');
  };
  const SETS = {
    kind: ['Starts', () => ['At a set time', 'When something happens'], () => (w.ev ? 'When something happens' : 'At a set time'), (v) => { if (v[0] === 'W') w.ev ??= { src: 'github', where: SRC.github[3], on: [SRC.github[4][0]] }; else delete w.ev; }],
    src: ['Source', () => Object.values(SRC).map((x) => x[0]), () => SRC[w.ev.src][0], (v) => { const k = Object.keys(SRC).find((x) => SRC[x][0] === v); w.ev = { src: k, where: SRC[k][3], on: [SRC[k][4][0]] }; }],
    ev: ['Starts when', () => SRC[w.ev.src][4], () => w.ev.on[0], (v) => (w.ev.on = [v])],
    f: ['Repeats', () => Object.values(REP), () => REP[w.c.f], (v) => { w.c.f = Object.keys(REP).find((k) => REP[k] === v); if (w.c.f === 'weekly') w.c.days ??= [1]; }],
    dom: ['Day of the month', () => [...Array(28)].map((_, i) => ORD(i + 1)), () => ORD(w.c.dom), (v) => (w.c.dom = parseInt(v))],
    min: ['At minute', () => [':00', ':15', ':30', ':45'], () => ':' + w.c.t.slice(-2), (v) => (w.c.t = w.c.t.slice(0, 2) + v)],
    ag: ['Agent', () => AGENTS.map((x) => x.n), () => w.a, (v) => { w.a = v; clear(); }],
    to: ['Goes to', () => ['A new chat each time', 'Meeting notes', 'Reading list', 'Lab rules'], () => w.fixed ?? 'A new chat each time', (v, i) => (w.fixed = /^A new/.test(v) ? undefined : v)],
    proj: ['Project', () => ['No project', ...PROJECTS.map((p) => p.n)], () => w.proj ?? 'No project', (v) => (w.proj = v === 'No project' ? undefined : v)],
    zone: ['Time zone', () => ['Europe/Berlin', 'Europe/London', 'America/New York', 'Asia/Tokyo'], () => w.zone, (v) => (w.zone = v)],
  };
  right.onclick = (e) => {
    const b = e.target.closest('button'), d = b?.dataset; if (!b) return;
    if (d.d) { const n = +d.d; w.c.days = w.c.days.includes(n) ? w.c.days.filter((x) => x !== n) : [...w.c.days, n]; b.setAttribute('aria-pressed', w.c.days.includes(n)); clear(); return sum(); }
    if (d.rm) { w.files.splice(d.rm, 1); return draw('[data-f=file]'); }
    if (d.f === 'file') return openMenu(b, ['survey_autumn.csv', 'Course syllabus.docx', 'Budget 2027.xlsx'].filter((f) => !w.files.includes(f)).map((n) => ({ n, i: 'file-text', run: () => { w.files.push(n); draw('[data-f=file]'); } })));
    const s = SETS[d.f]; if (s) choice(b, { title: s[0], options: s[1](), value: s[2](), done: (v) => { s[3](v); draw(`[data-f=${d.f}]`); } });
  };
  right.oninput = ({ target: t }) => { const d = t.dataset; if ('t' in d) w.c.t = t.value || '09:00'; if ('x' in d) w.c.x = t.value; if ('where' in d) w.ev.where = t.value; sum(); };
  const example = () => { qs('.exs').hidden = !!w.p.trim(); };
  task.oninput = () => { w.p = task.value; if (!named) name.value = w.n = first(w.p).slice(0, 40).trim(); clear(); example(); };
  name.oninput = () => { w.n = name.value; named = !!w.n; };
  const blankAt = () => { const i = w.p.indexOf('['); task.focus({ preventScroll: true }); if (i >= 0) task.setSelectionRange(i, w.p.indexOf(']') + 1); else task.setSelectionRange(0, 0); };
  qs('.exs').onclick = (e) => { const k = e.target.closest('[data-ex]')?.dataset.ex; if (!k) return; const x = IDEAS[k]; w.n = name.value = x[1]; w.p = task.value = x[4]; w.c = structuredClone(x[3]); w.a ||= x[5]; delete w.ev; named = true; clear(); example(); draw(); blankAt(); };
  qs('[data-save]').onclick = () => save();
  draw(); if (isNew && !isPhone()) blankAt();
  leave = { dirty: () => state() !== saved, ask: (go) => { const d = dialog(a ? 'Save your changes?' : 'Keep this automation?', `<p>${a ? 'Your changes will be lost if you do not save.' : 'It will be lost if you do not create it.'}</p>`, `<button class="btn plain" data-n>Do not save</button><button class="btn go">${a ? 'Save' : 'Create'}</button>`); qs('.go', d).focus(); qs('.go', d).onclick = () => { d.close(); save(go); }; qs('[data-n]', d).onclick = () => { d.close(); saved = state(); go(); }; } };
}

let count = 0;
function chatOf(a, r) {
  r.id ??= 'run' + ++count; const old = chat(r.id), c = old ?? { id: r.id, n: a.n, temp: 1, day: 0, tags: [], r };
  
  const ask = r.s === 'requires_action' && { service: r.tool.split(':')[0], mark: 'slack', say: r.a, calls: [{ name: 'send_message', always: true, args: { channel: '#teaching', text: r.text } }] };
  const m = done(ask ? { ask, waiting: true, p: 'The message is sent.' } : { html: r.s === 'started' ? '<p class="used"><i class="spin"></i>Working</p>' : `<p>${esc(r.a ?? 'The run did not finish.')}</p>` }, a.a);
  if (ask) c.decided = (ok) => Object.assign(r, ok ? { s: 'success', d: '1 min', a: 'I sent the message to #teaching.' } : { s: 'interrupted', d: '', why: 'You did not allow a step.' });
  c.msgs = [{ me: 1, x: a.p, files: a.files?.length ? a.files : undefined }, m]; if (!old) CHATS.push(c); return c;
}
AUTO.forEach((a) => a.runs.forEach((r) => CHATTED.includes(r.s) && chatOf(a, r)));
const again = () => (at === 'automations' && qs('.tl') ? drawList() : /^automations\/(new|edit)/.test(at) ? 0 : route(true));
const settle2 = (a, r, x) => { Object.assign(r, x); chatOf(a, r); if (/^automations/.test(at) || at === 'chat/' + r.id) again(); };
function runNow(a) {
  if (live(a)) return;
  const r = run('started', 'Today, 10:20', ''); a.runs.unshift(r); chatOf(a, r); again(); toast('Started');
  setTimeout(() => { if (r.s === 'started') { settle2(a, r, { s: 'success', d: '4 s', a: 'Done. This is a sample result.' }); toast(`${a.n} has finished`); } }, 4000);
}

function drop(a) { const i = AUTO.indexOf(a); AUTO.splice(i, 1); location.hash = 'automations'; route(true); toast('Automation deleted', ['Undo', () => { AUTO.splice(i, 0, a); if (at === 'automations') listAuto(); }]); }
document.addEventListener('click', (e) => {
  const b = /^automations/.test(at) && e.target.closest('#main button'), d = b?.dataset; if (!b) return;
  if (d.sw) flip(byId(d.sw));
  if (d.run) runNow(byId(d.run));
  if ('stop' in d) { const a = byId(at.split('/')[1]); settle2(a, a.runs[0], { s: 'interrupted', d: '2 s', why: 'You stopped it.' }); toast('Stopped'); }
  if (d.fix) { const a = byId(d.fix), n = a.needs; flip(a); a.runs[0].why = `${n} was not signed in.`; again(); qs(`[data-sw="${a.id}"]`)?.focus({ preventScroll: true }); toast(`${n} is connected. The automation is on again.`, ['Run now', () => runNow(a)]); }
  if (d.menu) { const a = byId(d.menu); openMenu(b, [{ n: 'Edit', i: 'pencil', run: () => (location.hash = 'automations/edit/' + a.id) }, { n: 'Duplicate', i: 'copy-plus', run: () => { const o = { ...structuredClone(a), id: 'a' + Date.now(), n: a.n + ' (copy)', on: false, runs: [] }; delete o.needs; AUTO.push(o); location.hash = 'automations/edit/' + o.id; toast('This is a copy. It is off.'); } }, 'hr', { n: 'Delete', i: 'trash-2', run: () => drop(a) }]); }
});
const show = (x, y) => { if (!x) return listAuto(); if (x === 'new') return formAuto(null, IDEAS[y]); const a = byId(x === 'edit' ? y : x); if (!a) return (location.hash = 'automations'); x === 'edit' ? formAuto(a) : readAuto(a); };

show.of = (n) => AUTO.filter((a) => a.a === n).map((a) => ({ id: a.id, n: a.n, on: a.on, when: when(a) }));
show.empty = () => { AUTO = []; route(true); }; 
return show;
})();
