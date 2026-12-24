const versionsOf = [['adv', 'Versions', [['p', 'Version 2 works now'], ['btn', 'Version 1', 'Use it', () => toast('Version 1 works now')]]]];
const MARKET = [['Grant proposal reviewer', 'Reads a proposal as a reviewer and points out weak spots.', 'Agents'], ['Survey analyst', 'Counts answers, draws charts and sums up comments.', 'Agents'], ['Class planner', 'Spreads the material over the weeks of the term.', 'Agents'], ['Letter editor', 'Tidies up a letter and fits the tone to the reader.', 'Agents'], ['Chart style', 'Greyscale charts with clear labels.', 'Skills'], ['Interview questions', 'Ten open questions for a topic.', 'Prompts']].map(([n, d, cat]) => ({ n, d, cat }));
const PAGES = {
  prompts: { t: 'Prompts', d: 'Saved prompts that you add to a message. In a chat, type “/”.', one: 'prompt', icon: 'book-open', list: PROMPTS, share: 1, admin: 1,
    use: ['Use', (x) => { location.hash = 'new'; setTimeout(() => usePrompt(x, chatPage.box), 80); }],
    form: [['in', 'Name', 'n'], ['ta', 'Text', 'x', '', 'Write {{topic}} to ask for the topic before it is used'], ['in', 'What it is for', 'd'], ['adv', 'Advanced', [['in', 'Short name after “/”', 'cmd'], ['sel', 'Category', 'cat', ['General', 'Teaching', 'Research']]]], ...versionsOf] },
  marketplace: { t: 'Marketplace', d: 'Agents, skills and prompts that other people share.', icon: 'store', list: MARKET, tabs: ['All', 'Agents', 'Skills', 'Prompts'], admin: 1, get: 1, more: () => [{ n: 'Waiting for a check', i: 'eye', run: () => dialog('Waiting for a check', '<p class="muted">Nothing is waiting.</p>', '<button class="btn" data-x>Close</button>') }] },
  artifacts: { t: 'Artifacts', d: 'Pages, charts and documents made in chats.', icon: 'shapes', share: 1, list: [{ n: 'Weighted average', d: 'A page with a form', open: 1 }, { n: 'Admissions chart', d: 'An interactive chart' }] },
};
const nameOf = (id) => PAGES[id].t;
function listPage(id, arg) {
  const P = PAGES[id];
  if (arg !== undefined) return itemPage(id, arg === 'new' ? null : P.list[arg]);
  let tab = 'All', q = '';
  page(P.t, P.d, `${P.tabs ? `<div class="ftools">${tabset(P.tabs, tab)}</div>` : ''}<ul class="grid" id="res"></ul>`, `<label class="find">${ic('search', 's')}<input placeholder="Search" aria-label="Search ${nameOf(id)}"></label>${P.one ? `<a class="btn" href="#${id}/new" aria-label="New ${P.one}">${ic('plus', 's')}<span class="desk">New ${P.one}</span></a>` : ''}${P.admin || P.more ? `<button class="ib" data-l="more" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button>` : ''}`);
  const draw = () => { qs('#res').innerHTML = P.list.map((x, i) => [x, i]).filter(([x]) => (tab === 'All' || x.cat === tab) && (x.n + (x.d ?? '')).toLowerCase().includes(q)).map(([x, i]) => `<li class="item" data-i="${i}"><span class="logo">${ic(P.icon)}</span><div class="tx"><a href="#${id}/${i}">${esc(x.n)}</a><p>${esc(x.on === false && P.toggle ? 'Turned off' : x.d ?? '')}</p></div><button class="ib" data-l="item" aria-haspopup="menu" aria-label="Options: ${esc(x.n)}">${ic('ellipsis')}</button></li>`).join('') || '<li class="none">Nothing with this word.</li>'; };
  draw(); qs('.find input', main).oninput = (e) => { q = e.target.value.toLowerCase(); draw(); };
  main.onclick = (e) => {
    const t = pressTab(e), b = e.target.closest('[data-l]'); if (t) { tab = t; return draw(); } if (!b) return;
    if (b.dataset.l === 'more') return openMenu(b, [...(P.more?.() ?? []), ...(P.admin ? [{ n: `Who may use ${nameOf(id).toLowerCase()}`, i: 'lock', run: () => rights(nameOf(id).toLowerCase()) }] : [])]);
    openMenu(b, itemMenu(id, P.list[b.closest('[data-i]').dataset.i], draw));
  };
}
function itemMenu(id, x, after) {
  const P = PAGES[id], i = P.list.indexOf(x);
  return [...(P.use ? [{ n: P.use[0], i: 'square-pen', run: () => P.use[1](x) }] : []), ...(P.toggle ? [{ n: x.on === false ? 'Turn on' : 'Turn off', i: x.on === false ? 'check' : 'x', run: () => { x.on = x.on === false; after(); toast(`${x.n} is ${x.on ? 'on' : 'off'}`); } }] : []), ...(P.share ? [{ n: 'Share', i: 'share-2', run: () => share(x.n, x) }] : []),
    ...(P.get ? [{ n: 'Copy link', i: 'link', run: () => toast('Link copied') }, { n: 'Report', i: 'triangle-alert', run: () => formDialog('Report', [['ta', 'What is wrong?', 'why']], {}, 'Send', () => toast('Sent to the moderators')) }] : ['hr', { n: 'Delete', i: 'trash-2', run: () => { P.list.splice(i, 1); if (at === id) after(); else location.hash = id; toast(`${x.n} was deleted`, ['Undo', () => { P.list.splice(i, 0, x); route(true); }]); } }])];
}
function itemPage(id, x) {
  const P = PAGES[id], isNew = !x; if (!x && !P.form) return (location.hash = id); x ??= {};
  const back = [id, nameOf(id)], more = isNew ? '' : `<button class="ib" data-l="item" aria-haspopup="menu" aria-label="More actions">${ic('ellipsis')}</button>`, v = { ...x };
  if (P.form) {
    page(isNew ? 'New ' + P.one : esc(x.n), '', `<div class="narrow"><div class="form"></div><p class="err" role="alert" hidden></p><div class="df start"><button class="btn go" data-l="save">${isNew ? 'Create' : 'Save'}</button><a class="btn" href="#${id}">Cancel</a></div></div>`, more, back);
    form(qs('.narrow .form'), P.form, v); if (isNew && !isPhone()) qs('.narrow input').focus();
  } else page(esc(x.n), esc(x.d), P.get ? '<h2 class="sec">About</h2><dl><dt>Made by</dt><dd>Language centre</dd><dt>Version</dt><dd>3, December 2026</dd><dt>Needs</dt><dd>Web search</dd></dl>' : x.open ? '<iframe class="pv tall" src="files/average.html" sandbox="allow-scripts" title="Weighted average"></iframe>' : '<p class="muted">This sample has no preview.</p>', `${P.get ? `<button class="btn ${x.have ? '' : 'go'}" data-l="get">${x.have ? 'Remove' : 'Add to mine'}</button>` : ''}${more}`, back);
  main.onclick = (e) => {
    const k = e.target.closest('[data-l]'), what = k?.dataset.l;
    if (what === 'item') openMenu(k, itemMenu(id, x, () => route(true)));
    if (what === 'get') { x.have = !x.have; route(true); toast(x.have ? `${x.n} is on your list` : `${x.n} was removed`); }
    if (what !== 'save') return;
    if (!v.n?.trim()) { const er = qs('.err'); er.textContent = 'Enter a name.'; er.hidden = false; return qs('.narrow input').focus(); }
    Object.assign(x, v); if (isNew) P.list.unshift(x); location.hash = id; toast(isNew ? 'Created' : 'Saved');
  };
}
