const NEW = [
  ['One side bar', 'Menu, projects and chats in one place', 'new', '.nav', 'side'], ['A clean message box', 'Small icons beside the plus show what is on', 'new', '.menu.wide', () => qs('[data-plus]').click()], ['Model and thinking', 'One button, one menu, a step for each level', 'new', '.pmenu', () => chatPage.box.open()], ['Your files', 'Choose from files you added before', 'new', 'dialog', () => yourFiles(chatPage.box)],
  ['Room left in a chat', 'A small meter beside the model', 'chat/long', '.meter'], ['Pictures', 'A calm animation, then the picture', 'chat/poster', '.dots, .made'], ['Files of the agent', 'A panel beside the chat, one card in the answer', 'chat/report', '.folder, .pcard'], ['Permission', 'The same card for every tool that asks', 'chat/github', '.apr'], ['Two answers', 'Versions stay, rate with one button', 'chat/versions', '.vers'],
  ['Sources from the web', 'The passage behind each claim, one click away', 'chat/web', '.cite'], ['Plugins', 'A full page and a name people know', 'plugins', '.head h1'], ['Agents', 'The task first, the rest beside it', 'agents/syllabus', '.task'], ['Files before saving', 'Add them while you create the agent', 'agents/new', '#afiles'],
  ['Find a chat', 'Search, filters and bookmarks in one window', 'new', 'dialog', () => search()], ['Automations', 'What needs you comes first', 'automations', '.tl'],
];
function guide(quiet) {
  if (qs('.guide')) return qs('.guide').remove();
  if (root.classList.contains('drawer')) drawer(false);
  const g = document.createElement('aside'); g.className = 'guide'; g.setAttribute('aria-label', 'What is new');
  g.innerHTML = `<div class="dh"><h2>What is new</h2><button class="ib" data-g="x" aria-label="Close">${ic('x')}</button></div><ul>${NEW.map(([n, d], i) => `<li><button data-g="${i}"><b>${n}</b><span>${d}</span></button></li>`).join('')}</ul><p>Design mockup, not affiliated with the LibreChat project. Sample data.</p>`;
  qs('#app').append(g);
  g.onclick = async (e) => {
    const k = e.target.closest('[data-g]')?.dataset.g; if (!k) return; if (k === 'x') { g.remove(); return qs('[data-do=guide]')?.focus(); }
    const [, , to, sel, then] = NEW[k]; if (innerWidth < 1200) g.remove(); else g.querySelectorAll('[data-g]').forEach((b) => (b.dataset.g === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    if (at === to) route(true); else location.hash = to;
    await new Promise((r) => setTimeout(r, 200)); if (at !== to) return;
    if (then === 'side') { if (isPhone()) drawer(true); else if (isRail()) DO.fold(); await wait(320); } else then?.();
    for (let i = 0; i < 120 && at === to && !qs(sel); i++) await new Promise((r) => setTimeout(r, 100)); mark(qs(sel));
  };
  if (quiet !== true) qs('button', g).focus({ preventScroll: true });
}
function mark(el) {
  if (!el) return; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(), m = document.createElement('div'); m.className = 'mark';
  Object.assign(m.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); (el.closest('dialog') ?? document.body).append(m); setTimeout(() => m.remove(), 2400);
}
