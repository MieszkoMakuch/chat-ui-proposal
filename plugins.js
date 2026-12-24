const pfind = (id) => PLUGINS.find((p) => p.id === id);
const logo = (p) => `<span class="logo" aria-hidden="true">${p.mark ? ic(p.mark) : esc(p.n[0] ?? '')}</span>`;
let pquery = '', pall = false;
const pitem = (p) => `<li class="item" data-id="${p.id}">${logo(p)}<div class="tx"><a href="#plugins/${p.id}">${esc(p.n)}</a><p>${p.state === 'again' ? 'Your sign-in has expired' : esc(p.d)}</p></div>${p.busy ? '<i class="spin" role="img" aria-label="Connecting"></i>' : p.state === 'again' ? `<button class="btn" data-pl="connect" aria-label="Sign in again to ${esc(p.n)}">Sign in</button>` : p.state === 'off' ? `<button class="ib" data-pl="connect" aria-label="Connect ${esc(p.n)}" title="Connect">${ic('plus')}</button>` : ''}</li>`;
function plist() {
  const s = pquery.trim().toLowerCase(), hit = PLUGINS.filter((p) => (p.n + ' ' + p.d).toLowerCase().includes(s)), on = hit.filter((p) => p.state !== 'off'), off = hit.filter((p) => p.state === 'off'), cut = !s && !pall && off.length > 9;
  const group = (t, l, end = '') => (l.length ? `<h2 class="sec">${t}</h2><ul class="grid tight">${l.map(pitem).join('')}</ul>${end}` : '');
  qs('#res').innerHTML = hit.length ? group('Connected', on) + group('Available', cut ? off.slice(0, 8) : off, cut ? `<button class="all" data-pl="all">Show ${off.length - 8} more${ic('chevron-down', 's')}</button>` : '') : `<div class="none mid"><p>No plugin matches “${esc(pquery)}”.</p><a class="btn" href="#plugins/new">Add it by its address</a></div>`;
}
const twoTabs = (skills) => `<a href="#plugins" ${skills ? '' : 'aria-current="page"'}>Plugins</a><a href="#skills" ${skills ? 'aria-current="page"' : ''}>Skills</a>`;
function pluginsPage(arg, sub) {
  if (arg === 'new') return pluginForm();
  if (arg) return sub === 'edit' && pfind(arg)?.by === 'me' ? pluginForm(pfind(arg)) : pluginPage(pfind(arg));
  page(twoTabs(false), 'Let the chat use your apps and services.', '<div id="res"></div>', `<label class="find">${ic('search', 's')}<input placeholder="Search plugins" aria-label="Search plugins" value="${esc(pquery)}"></label><a class="btn" href="#plugins/new" aria-label="Custom plugin">${ic('plus', 's')}<span class="desk">Custom plugin</span></a><button class="ib" data-pl="rights" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button>`);
  plist(); qs('.find input').oninput = (e) => { pquery = e.target.value; plist(); };
  main.onclick = (e) => {
    const b = e.target.closest('[data-pl]'); if (!b) return; const k = b.dataset.pl;
    if (k === 'rights') return openMenu(b, [{ n: 'Who may use plugins', i: 'lock', run: () => rights('plugins', [['sw', 'Sign in on behalf of the user (OBO)', 'obo']]) }]);
    if (k === 'all') { pall = true; plist(); return document.querySelectorAll('#res .grid')[1]?.querySelector('li:nth-child(9) a').focus(); }
    connect(pfind(b.closest('[data-id]').dataset.id));
  };
}
function pluginPage(p) {
  if (!p) return (location.hash = 'plugins');
  const mine = p.by === 'me', known = p.state !== 'off' || p.auth === 'none';
  const act1 = p.busy ? '<i class="spin" role="img" aria-label="Connecting"></i>' : p.state === 'off' ? '<button class="btn go" data-pl="connect">Connect</button>' : p.state === 'again' ? '<button class="btn go" data-pl="connect">Sign in again</button>' : '';
  page(esc(p.n), esc(p.d), `${p.state === 'again' ? '<p class="warn">Your sign-in has expired. The chat cannot use this plugin until you sign in again.</p>' : ''}
    <h2 class="sec">What it can do</h2>${known ? `<ul class="facts">${p.tools.map((t) => `<li><b>${esc(t.n)}</b><span>${esc(t.d)}</span></li>`).join('')}</ul>` : '<p class="muted">You see the full list after you connect.</p>'}
    <h2 class="sec">About</h2><dl><dt>Added by</dt><dd>${mine ? 'You' : 'Your administrator'}</dd>${mine ? `<dt>Shared with</dt><dd>${p.shared?.length ? p.shared.map(([n]) => esc(n)).join(', ') : 'Nobody'}</dd><dt>Address</dt><dd>${esc(p.url)}</dd>` : ''}${p.contact ? `<dt>Contact</dt><dd>${esc(p.contact)}</dd>` : ''}</dl>`,
  `${act1}<button class="ib" data-pl="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button>`, ['plugins', 'Plugins'], logo(p));
  main.onclick = (e) => {
    const b = e.target.closest('[data-pl]'); if (!b) return;
    if (b.dataset.pl === 'connect') return connect(p);
    openMenu(b, [...(p.state === 'on' && p.auth !== 'none' ? [{ n: 'Reconnect', i: 'refresh-cw', run: () => connect(p) }, { n: 'Disconnect', i: 'x', run: () => { p.state = 'off'; route(true); toast(p.n + ' is disconnected'); } }] : []), ...(mine ? [{ n: 'Edit', i: 'pencil', run: () => (location.hash = `plugins/${p.id}/edit`) }, { n: 'Share', i: 'share-2', run: () => share(p.n, p) }] : []), { n: 'Copy link', i: 'link', run: () => toast('Link copied') },
      ...(mine ? ['hr', { n: 'Delete', i: 'trash-2', run: () => confirm(`Delete ${esc(p.n)}?`, 'It stops working for everyone you shared it with.', 'Delete', () => { PLUGINS.splice(PLUGINS.indexOf(p), 1); location.hash = 'plugins'; toast(p.n + ' was deleted'); }) }] : [])]);
  };
}
function connected(p) { p.state = 'on'; p.busy = false; if (/^plugins/.test(at)) route(true); toast(p.n + ' is connected'); }
function connect(p) {
  if (p.auth === 'none') { p.busy = true; route(true); return void setTimeout(() => connected(p), 900); }
  if (p.auth === 'key') return formDialog('Connect ' + p.n, [['in', 'API key', 'key', '', 'You find it in your account at stats.example.org.']], {}, 'Connect', (v, d) => { if (!v.key?.trim()) { const i = qs('.form input', d); i.setAttribute('aria-invalid', true); i.focus(); return false; } setTimeout(() => connected(p)); });
  const d = dialog((p.state === 'again' ? 'Sign in again to ' : 'Connect ') + p.n, '<div></div>'), box = qs('.db div', d);
  const ask = () => { box.innerHTML = `<p>You sign in at ${p.host}. LibreChat does not see your password.</p><div class="df flush"><button class="btn plain" data-c="copy">Copy link</button><span class="gap"></span><button class="btn" data-x>Cancel</button><button class="btn go" data-c="go">Continue</button></div>`; qs('.go', box).focus(); };
  const waiting = () => {
    box.innerHTML = `<p class="used" role="status"><i class="spin"></i>Waiting for ${p.host}</p><div class="df flush"><button class="btn" data-x>Cancel</button></div>`; qs('.btn', box).focus();
    setTimeout(() => { if (!d.open) return; if (!p.fail) { d.close(); return connected(p); } p.fail = false; box.innerHTML = '<p role="alert">The sign-in window was closed before it finished. Nothing was saved.</p><div class="df flush"><button class="btn" data-x>Close</button><button class="btn go" data-c="go">Try again</button></div>'; qs('.go', box).focus(); }, 1600);
  };
  box.onclick = (e) => { const c = e.target.closest('[data-c]')?.dataset.c; if (c === 'go') waiting(); if (c === 'copy') toast('Link copied. Open it on another device.'); };
  ask();
}
function pluginForm(p) {
  const v = p ? { n: p.n, url: p.url, d: p.d, ...p.form } : {}, https = 'https://', is = (x) => (y) => y.auth === x;
  page(p ? 'Edit plugin' : 'Custom plugin', '', `<div class="narrow"><div class="form"></div><p class="err" role="alert" hidden></p><div class="df start"><button class="btn go" data-ok>${p ? 'Save' : 'Add plugin'}</button><a class="btn" href="#plugins${p ? '/' + p.id : ''}">Cancel</a></div></div>`, '', p ? ['plugins/' + p.id, p.n] : ['plugins', 'Plugins']);
  form(qs('.narrow .form'), [
    ['in', 'Name', 'n'], ['in', 'Address', 'url', https, 'You find it in the documentation of the app. Look for “MCP” or “remote MCP server”.'], ['in', 'What it does', 'd', 'In a few words'],
    ['adv', 'Advanced', [
      ['sel', 'Sign-in', 'auth', ['Detect automatically', 'API key', 'OAuth', 'On behalf of the user (OBO)']],
      ['if', is('API key'), [['sel', 'Key', 'who', ['Each person adds their own', 'One for everyone']], ['if', (x) => x.who === 'One for everyone', [['in', 'Shared key', 'sharedkey']]], ['sel', 'How it is sent', 'format', ['Bearer', 'Basic', 'Custom header']], ['if', (x) => x.format === 'Custom header', [['in', 'Header name', 'header', 'X-Api-Key']]]]],
      ['if', is('OAuth'), [['in', 'Client ID', 'cid'], ['in', 'Client secret', 'csecret'], ['in', 'Authorization URL', 'aurl', https], ['in', 'Token URL', 'turl', https], ['in', 'Scope', 'scope'], ['sel', 'Token exchange', 'exchange', ['Automatic', 'POST request', 'Basic authorization header']]]],
      ['if', is('On behalf of the user (OBO)'), [['in', 'Scopes', 'scope']]],
      ['sel', 'Transport', 'transport', ['Streamable HTTPS', 'SSE (older servers)']], ['btn', 'Icon', 'Choose a picture', () => pickFiles(() => toast('Picture added'))], ['in', 'Contact for people you share it with', 'contact', 'Name or e-mail'],
    ]], ...(p ? [] : [['sw', 'I trust this plugin', 'trust', 'It receives what the chat sends to it. LibreChat has not checked it.']]),
  ], v);
  qs('[data-ok]').onclick = () => {
    const bad = (t, k) => { const e = qs('.err'); e.textContent = t; e.hidden = false; const i = qs(`[data-f="${k}"]`); i.setAttribute('aria-invalid', true); i.focus(); };
    if (!v.n?.trim()) return bad('Enter a name.', 0);
    if (!/^https?:\/\/[^\s/.]+\.[^\s]+$/.test(v.url?.trim())) return bad('Enter a full address that starts with https://', 1);
    if (!p && !v.trust) return bad('Confirm that you trust this plugin.', 4);
    const q = p ?? { id: 'own' + Date.now(), auth: 'none', state: 'on', by: 'me', tools: [TOOL('Search', 'Read from the plugin after it connected')] };
    Object.assign(q, { n: v.n.trim(), url: v.url.trim(), d: v.d ?? '', contact: v.contact, form: v }); if (!p) PLUGINS.unshift(q);
    location.hash = 'plugins/' + q.id;
    if (!p && v.auth === 'OAuth') setTimeout(() => dialog('One more step', `<p>Add this redirect address in the settings of the app.</p>${inp(`https://chat.example.org/api/mcp/${q.id}/oauth/callback`, 'readonly aria-label="Redirect address"')}`, '<button class="btn go" data-x>Done</button>'), 60); else toast(p ? 'Saved' : q.n + ' is connected');
  };
  if (!p && !isPhone()) qs('.narrow input').focus();
}
