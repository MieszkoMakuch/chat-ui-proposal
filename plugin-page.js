const MOREP = {
  drive: { ask: ['Find the latest budget and tell me what changed since autumn', 'Sum up the notes of our last three meetings', 'Make a document with the agenda for Monday'], tech: ['search_files', 'read_file', 'create_file'] },
  calendar: { ask: ['When are all of us free for an hour next week?', 'What do I have on Thursday, and what should I prepare?', 'Move the lab meeting to Tuesday at 10:00'], tech: ['find_free_time', 'list_events', 'create_event', 'update_event', 'delete_event', 'get_invitation'] },
  github: { ask: ['Which issues in our project are still waiting for an answer?', 'Explain what the last pull request changes', 'Find where we read the survey file'], tech: ['search_code', 'get_issue', 'add_issue_comment'] },
  notion: { ask: ['Find our notes on the grant proposal', 'Make a page with the tasks for the open day', 'What did we decide about the summer school?'], tech: ['search', 'fetch', 'create_pages'] },
};
Object.assign(ICONS, { 'door-open': '<path d="M11 20H2"/><path d="M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z"/><path d="M11 4H8a2 2 0 0 0-2 2v14"/><path d="M14 12h.01"/><path d="M22 20h-3"/>', thermometer: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>', 'chart-column': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>' });

const TOPIC = [[/^(cancel|delete)/i, 'trash'], [/^(add|save|create)/i, 'plus'], [/^(move|update|check a)/i, 'pencil'], [/^(find|search|look)/i, 'search'], [/^list|time/i, 'calendar'], [/^read/i, 'file-text'], [/library|book/i, 'book-open'], [/room/i, 'door-open'], [/glossary/i, 'languages'], [/statistic/i, 'chart-column'], [/sensor|reading/i, 'thermometer'], [/./, 'plug']];
const topic = (p) => (/room booking/i.test(p.n) ? 'door-open' : TOPIC.find(([r]) => r.test(p.n))[1]);
const pmark = (p) => `<span class="pmark ${p.mark ? '' : 'own'}" aria-hidden="true">${ic(p.mark || topic(p))}</span>`;
const pline = (p) => `<li data-id="${p.id}">${pmark(p)}<div class="tx"><a href="#plugins/${p.id}">${esc(p.n)}</a><p>${p.state === 'again' ? 'Your sign-in has expired' : esc(p.d)}</p></div>${p.busy ? '<i class="spin" role="img" aria-label="Connecting"></i>' : p.state === 'again' ? `<button class="btn" data-pl="connect" aria-label="Sign in again to ${esc(p.n)}">Sign in</button>` : p.state === 'off' ? `<button class="ib" data-pl="connect" aria-label="Connect ${esc(p.n)}" title="Connect">${ic('plus')}</button>` : ''}</li>`;
plist = function () {
  const s = pquery.trim().toLowerCase(), hit = PLUGINS.filter((p) => (p.n + ' ' + p.d).toLowerCase().includes(s)), off = hit.filter((p) => p.state === 'off'), cut = !s && !pall && off.length > 11, rest = off.slice(10);
  const group = (t, l, end = '') => (l.length ? `<h2>${t}</h2><ul class="plist">${l.map(pline).join('')}</ul>${end}` : ''), withMark = rest.filter((p) => p.mark).slice(0, 3);
  qs('#res').innerHTML = `<div class="pl">${hit.length ? group('Connected', hit.filter((p) => p.state !== 'off')) + group('Discover', cut ? off.slice(0, 10) : off, cut ? `<button class="seemore" data-pl="all"><span aria-hidden="true">${withMark.map((p) => ic(p.mark)).join('')}</span><span>See ${withMark.slice(0, 2).map((p) => esc(p.n)).join(', ')} and more</span></button>` : '') : `<div class="none mid"><p>No plugin matches “${esc(pquery)}”.</p><a class="btn" href="#plugins/new">Add it by its address</a></div>`}</div>`;
};
const pluginsPage0 = pluginsPage;
pluginsPage = function (arg, sub) {
  pluginsPage0(arg, sub); if (arg) return;
  if (isPhone()) qs('.lead', main).after(qs('.find', main)); 
};
let openAfter = null; 
function tryIt(p, text = '') {
  lastOn.add(p.n); openAfter = null; location.hash = 'new'; route(true);
  const t = chatPage.box.text; if (text) { t.value = text; t.dispatchEvent(new Event('input', { bubbles: true })); } t.focus();
}
const connected0 = connected;
connected = function (p) { connected0(p); if (openAfter?.p === p) tryIt(p, openAfter.text); };
pluginPage = function (p) {
  if (!p) return (location.hash = 'plugins');
  const m = MOREP[p.id] ?? {}, on = p.state === 'on', again = p.state === 'again', off = p.state === 'off', mine = p.by === 'me', login = p.auth === 'signin', url = p.url ?? `https://mcp.${(p.host || 'glossary.example.org').replace(/^(accounts|id)\./, '')}/mcp`;
  const main1 = p.busy ? '<i class="spin" role="img" aria-label="Connecting"></i>' : `<button class="btn go" data-pp="${on ? 'try' : 'connect'}">${on ? 'Try it' : again ? 'Sign in again' : 'Connect'}</button>`;
  const row = (t, d) => (d ? `<div><dt>${t}</dt><dd>${d}</dd></div>` : ''), item = (i, t, d = '') => `<li>${ic(i)}<div>${d ? `<b>${esc(t)}</b><span>${esc(d)}</span>` : esc(t)}</div></li>`, can = (l) => `<ul class="cando">${l.map((t) => item(TOPIC.find(([r]) => r.test(t.n))[1], t.n, t.d)).join('')}</ul>`;
  const known = !off || p.auth === 'none', hinted = p.tools.some((t) => t.w !== undefined);
  const tools = hinted ? `<h3>Can read</h3>${can(p.tools.filter((t) => !t.w))}<h3>Can change</h3>${can(p.tools.filter((t) => t.w))}` : can(p.tools);
  const then = [login ? ['lock', `You sign in at ${p.host}. LibreChat does not see your password`] : p.auth === 'key' ? ['key', 'You enter your own key. Only you use it'] : ['check', 'You do not need an account'], ...(login ? [['user', 'The chat can open only what your account can open']] : []), ...(known ? [] : [['shapes', 'Then you see everything it can do']]), ['plug', 'You can disconnect at any time']];
  const state = again ? ['lock', 'Your sign-in has expired. The chat cannot use this plugin until you sign in again'] : on ? ['check', login ? `Connected to ${p.host}` : 'Connected'] : null;
  page('', '', `<div class="pl"><div class="ph">${pmark(p)}<div><h1>${esc(p.n)}</h1><p>${esc(p.d)}<span> · </span><span>Added by ${mine ? 'you' : 'your administrator'}</span></p></div><span class="pact">${main1}<button class="ib" data-pp="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button></span></div>
    ${state ? `<p class="state">${ic(state[0])}${esc(state[1])}</p>` : ''}
    ${m.ask ? `<div class="talk"><h2>Try asking</h2><div>${m.ask.map((x, i) => `<button data-pp="ask" data-i="${i}"><span>${esc(x)}</span>${ic('arrow-up')}</button>`).join('')}</div></div>` : ''}
    ${off ? `<h2>When you connect</h2><ul class="cando">${then.map(([i, x]) => item(i, x)).join('')}</ul>` : ''}
    ${known ? `<h2>What it can do</h2>${tools}` : ''}
    <details class="more1"><summary>${ic('chevron-right')}Details</summary><dl>${row('MCP server', `<span class="adr"><span>${esc(url)}</span><button class="ib" data-pp="copy" aria-label="Copy the address">${ic('copy', 's')}</button></span>`)}${row('Transport', 'Streamable HTTPS')}${mine ? row('Shared with', p.shared?.length ? p.shared.map(([n]) => esc(n)).join(', ') : 'Nobody') : ''}${row('Contact', p.contact && esc(p.contact))}${known ? row('Tool names', (m.tech ?? p.tools.map((t) => t.n.toLowerCase().replace(/\W+/g, '_'))).map((x) => `<code>${x}</code>`).join('<br>')) : ''}</dl></details></div>`, '', ['plugins', 'Plugins']);
  qs('.head', main).remove(); 
  main.onclick = (e) => {
    const b = e.target.closest('[data-pp]'); if (!b) return; const k = b.dataset.pp;
    if (k === 'connect') return connect(p);
    if (k === 'try') return tryIt(p);
    if (k === 'copy') return toast('Address copied');
    if (k === 'ask') { const text = m.ask[b.dataset.i]; if (on) return tryIt(p, text); openAfter = { p, text }; return connect(p); }
    openMenu(b, [...(on && p.auth !== 'none' ? [{ n: 'Disconnect', i: 'x', run: () => { p.state = 'off'; route(true); toast(p.n + ' is disconnected'); } }] : []), ...(mine ? [{ n: 'Edit', i: 'pencil', run: () => (location.hash = `plugins/${p.id}/edit`) }, { n: 'Share', i: 'share-2', run: () => share(p.n, p) }] : []), { n: 'Copy link', i: 'link', run: () => toast('Link copied') },
      ...(mine ? ['hr', { n: 'Delete', i: 'trash-2', run: () => confirm(`Delete ${esc(p.n)}?`, 'It stops working for everyone you shared it with.', 'Delete', () => { PLUGINS.splice(PLUGINS.indexOf(p), 1); location.hash = 'plugins'; toast(p.n + ' was deleted'); }) }] : [])]);
  };
};
