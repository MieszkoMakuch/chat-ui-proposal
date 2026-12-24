const qs = (s, r = document) => r.querySelector(s);
const MARKS = ['github', 'google-drive', 'google-calendar', 'notion', 'google-gmail', 'slack', 'jira', 'figma', 'confluence', 'trello', 'dropbox', 'linear', 'asana', 'airtable'];
const ic = (n, c = '') => (MARKS.includes(n) ? `<span class="mk"><img src="assets/marks/${n}.svg" alt="" class="${/github|linear/.test(n) ? 'mono' : ''}"></span>` : `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const BRANDS = [[/Claude/, 'anthropic'], [/GPT/, 'openai'], [/Qwen/, 'qwen'], [/Gemma/, 'google']];
const brand = (n) => { const b = BRANDS.find(([re]) => re.test(n)); return b ? `<span class="mk"><img src="assets/marks/${b[1]}.svg" alt="" class="${/anthropic|openai/.test(b[1]) ? 'mono' : ''}"></span>` : ic('bot'); };
const isPhone = () => matchMedia('(max-width:767px)').matches;

const FIVE = ['Low', 'Medium', 'High', 'Extra high', 'Max'];
const MODELS = {
  opus: { n: 'Claude Opus 5.6', d: 'Hard tasks and long work', levels: FIVE, def: 'High' },
  sonnet: { n: 'Claude Sonnet 5.6', d: 'Fast, for everyday work', levels: FIVE, def: 'Medium' },
  qwen: { n: 'Qwen 3.6', d: 'Open model, short tasks', levels: ['Off', 'On'], def: 'On' },
  haiku: { n: 'Claude Haiku 5.5', d: 'Quick answers', levels: ['Off', ...FIVE], def: 'Medium', more: true },
  gpt: { n: 'GPT-6.2 Sol', d: 'Code and analysis', levels: FIVE, def: 'Medium', more: true },
  gemma: { n: 'Gemma 4 31B', d: 'Open model, text and images', levels: ['Off', 'On'], def: 'Off', more: true },
  mini: { n: 'GPT-4.1 mini', d: 'Short, simple tasks', more: true },
};
const chosen = { model: 'opus', lv: {} }; 

function ModelMenu(pick, box, st, changed, place) {
  let open = false, pane = 'main', q = '';
  const id = () => (st.agent ? Object.keys(MODELS).find((k) => MODELS[k].n === st.agent.model) ?? 'opus' : st.model);
  const model = () => MODELS[id()], level = () => st.lv[id()] ?? model().def;
  const row = (attr, n, d, on) => `<button type="button" class="mi mdl" role="radio" ${attr} aria-checked="${on}"><span class="tx">${esc(n)}<span>${esc(d)}</span></span>${ic('check', 's ok')}</button>`;
  const modelRow = ([k, m]) => row(`data-model="${k}"`, m.n, m.d, !st.agent && st.model === k);
  const slider = () => {
    const l = model().levels, i = l.indexOf(level());
    return `<div class="think2"><div><span>Thinking<button type="button" class="why" aria-label="More thinking takes longer and gives a more careful answer." data-why>${ic('circle-question-mark', 's')}<span aria-hidden="true">More thinking takes longer and gives a more careful answer.</span></button></span><span class="val">${l[i]}</span></div><div class="sl" style="--at:${i / (l.length - 1)}"><i>${'<b></b>'.repeat(l.length)}</i><input type="range" data-lv min="0" max="${l.length - 1}" value="${i}" aria-label="Thinking" aria-valuetext="${l[i]}"></div>${l.length > 2 ? '<div class="ends"><span>Faster</span><span>Smarter</span></div>' : ''}</div>`;
  };
  const menu = () => {
    if (pane === 'more') {
      const all = Object.entries(MODELS).filter(([, m]) => m.n.toLowerCase().includes(q.toLowerCase()));
      return `<button type="button" class="mi" data-pane="main">${ic('arrow-left', 's')}<span class="tx">More models</span></button><label class="find">${ic('search', 's')}<input data-q value="${esc(q)}" placeholder="Search models" aria-label="Search models"></label><div role="radiogroup" aria-label="Model">${all.map(modelRow).join('') || '<div class="note">No model with this name.</div>'}</div>`;
    }
    const main = Object.entries(MODELS).filter(([k, m]) => !m.more || (!st.agent && k === st.model));
    return `<div role="radiogroup" aria-label="Model">${st.agent ? row('data-same', st.agent.n, 'Agent, uses ' + model().n, true) : ''}${main.map(modelRow).join('')}</div><hr>${model().levels ? slider() + '<hr>' : ''}<button type="button" class="mi" data-pane="more"><span class="tx">More models</span>${ic('chevron-right', 's')}</button>`;
  };
  function draw(focus) {
    pick.setAttribute('aria-expanded', open); box.hidden = !open;
    if (!open) return;
    box.innerHTML = menu(); place(box);
    if (focus) (qs(focus, box) || qs('.mi', box)).focus();
  }
  const close = (back) => { open = false; pane = 'main'; q = ''; draw(); if (back) pick.focus(); };
  const show = () => { open = true; draw('[aria-checked=true]'); };
  pick.onclick = () => (open ? close(true) : show());
  box.onclick = (e) => {
    const d = e.target.closest('button')?.dataset; if (!d) return;
    if (d.model) { st.model = d.model; st.agent = null; pane = 'main'; changed(); return model().levels ? draw(`[data-model=${d.model}]`) : close(true); }
    if (d.pane) { pane = d.pane; q = ''; return draw(d.pane === 'more' ? '[data-q]' : '[data-pane=more]'); }
    if ('same' in d) close(true);
  };
  box.oninput = (e) => {
    const d = e.target.dataset;
    if ('lv' in d) { const l = model().levels, i = +e.target.value; st.lv[id()] = l[i]; e.target.setAttribute('aria-valuetext', l[i]); qs('.think2 .val', box).textContent = l[i]; qs('.sl', box).style.setProperty('--at', i / (l.length - 1)); changed(); }
    if ('q' in d) { q = e.target.value; const p = e.target.selectionStart; draw('[data-q]'); qs('[data-q]', box).setSelectionRange(p, p); }
  };
  box.onkeydown = (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); return 'q' in e.target.dataset ? qs('[data-model]', box)?.click() : close(true); }
    if (e.key === 'ArrowRight' && e.target.dataset.pane === 'more') return e.target.click();
    if (e.key === 'Escape' || (e.key === 'ArrowLeft' && pane === 'more' && e.target.tagName !== 'INPUT')) { e.preventDefault(); e.stopPropagation(); if (pane === 'more') { pane = 'main'; return draw('[data-pane=more]'); } return close(true); }
    moveFocus(e, box);
  };
  box.addEventListener('focusout', (e) => { if (open && e.relatedTarget && !box.contains(e.relatedTarget) && e.relatedTarget !== pick) close(); });
  const out = (e) => { if (!box.isConnected) return document.removeEventListener('pointerdown', out); if (open && !box.contains(e.target) && !pick.contains(e.target)) close(); };
  document.addEventListener('pointerdown', out);
  return { open: show, name: () => model().n, level: () => (model().levels ? level() : '') };
}

function Composer(root, opts = {}) {
  const st = opts.agent ? { model: chosen.model, lv: {}, agent: opts.agent } : chosen;
  st.agent = opts.agent ?? null;
  root.innerHTML = `<form class="comp"><div class="menu pmenu" role="dialog" aria-label="Model and thinking" hidden></div><div class="menu sugg" role="listbox" id="sugg" aria-label="Suggestions" hidden></div><div class="chips" hidden></div>
    <textarea rows="1" aria-label="Message" aria-controls="sugg" placeholder="${esc(opts.placeholder || 'Ask anything')}">${esc(opts.text || '')}</textarea>
    <div class="cbar"><button type="button" class="ib" data-plus aria-haspopup="menu" aria-label="Add files, plugins and more">${ic('plus')}</button><button type="button" class="tools" hidden></button><span class="tags"></span><span class="gap"></span>
    <button type="button" class="pick" aria-haspopup="dialog"></button><button type="button" class="meter" aria-haspopup="dialog" aria-expanded="false" hidden><i></i><b></b></button><button type="button" class="ib" data-mic aria-label="Use microphone" aria-pressed="false">${ic('mic')}</button>
    <button type="button" class="ib how" aria-haspopup="menu" aria-label="When to send" hidden>${ic('chevron-down', 's')}</button><button class="ib send"></button></div></form>`;
  const $ = (s) => qs(s, root), pick = $('.pick'), ta = $('textarea'), send = $('.send'), comp = $('.comp'), sugg = $('.sugg'), how = $('.how'), files = [];
  let busy = false, list = [], at = 0;
  function label() {
    const name = st.agent ? st.agent.n : m.name(), l = m.level();
    pick.innerHTML = `<span class="trunc">${/^Claude /.test(name) ? '<span class="brand1">Claude </span>' : ''}${esc(name.replace(/^Claude /, ''))}</span>${l ? `<span class="lvl">${l}</span>` : ''}`;
    tools($('[data-plus]'), !!st.agent); pick.title = name; pick.setAttribute('aria-label', `Model: ${name}${l ? ', thinking: ' + l : ''}`);
  }
  const m = ModelMenu(pick, $('.pmenu'), st, () => label(), (box) => {
    const r = comp.getBoundingClientRect(), above = isPhone() ? r.top - 16 : r.bottom - 60, below = innerHeight - r.bottom - 16;
    const up = above >= Math.min(box.scrollHeight, 420) || above > below;
    box.classList.toggle('down', !up); box.style.maxHeight = (up ? above : below) + 'px';
  });
  const ready = () => {
    const empty = !ta.value.trim() && !files.length, stop = busy && empty;
    if (send.dataset.on !== String(stop)) { send.dataset.on = stop; send.innerHTML = ic(stop ? 'square' : 'arrow-up'); send.setAttribute('aria-label', stop ? 'Stop' : 'Send'); send.classList.toggle('stop', stop); }
    send.disabled = !busy && empty; how.hidden = !busy || empty;
    ta.style.height = '54px'; if (ta.value) ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
  };
  function chips() {
    $('.chips').hidden = !files.length;
    $('.chips').innerHTML = files.map((f, i) => tile(f.n, `<button type="button" class="ib" data-rm="${i}" aria-label="Remove ${esc(f.n)}">${f.up ? '<i class="spin"></i>' : ic('x', 's')}</button>`)).join('');
    ready();
  }
  
  function suggest() {
    const x = ta.value.match(/^([/@])([^\n]*)$/), q = x?.[2].toLowerCase();
    list = x ? (x[1] === '/' ? slash() : atList()).filter((s) => (s.n + ' ' + s.hint).toLowerCase().includes(q)).slice(0, 7) : []; at = Math.min(at, Math.max(0, list.length - 1));
    sugg.hidden = !list.length;
    sugg.innerHTML = list.map((s, i) => `<button type="button" class="mi" role="option" tabindex="-1" id="s${i}" data-s="${i}" aria-selected="${i === at}">${s.icon ?? ic(s.i, 's')}<span class="tx">${esc(s.n)} <i>${esc(s.d ?? '')}</i></span><span class="val">${esc(s.hint)}</span></button>`).join('');
    const r = comp.getBoundingClientRect(); sugg.classList.toggle('down', r.top < 320 && innerHeight - r.bottom > r.top);
    list.length ? ta.setAttribute('aria-activedescendant', 's' + at) : ta.removeAttribute('aria-activedescendant');
  }
  const take = (i) => { const s = list[i]; api.set(''); s.run(api); ta.focus(); };
  sugg.onpointerdown = (e) => e.preventDefault(); sugg.onclick = (e) => { const b = e.target.closest('[data-s]'); if (b) take(+b.dataset.s); };
  ta.onblur = () => { sugg.hidden = true; };
  $('.chips').onclick = (e) => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(b.dataset.rm, 1); chips(); ta.focus(); } };
  $('[data-mic]').onclick = (e) => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); };
  $('[data-plus]').onclick = (e) => opts.onPlus?.(e.currentTarget, api);
  const go = (h) => { const v = ta.value.trim(); if (!v && !files.length) return busy && opts.onStop?.(); const f = files.splice(0).map((x) => x.n); ta.value = ''; chips(); opts.onSend?.(v || 'What is in this file?', f, st.agent?.n ?? m.name(), h); };
  how.onclick = () => openMenu(how, [{ n: 'Queue', hint: 'Send after this answer', i: 'clock', run: () => go('queue') }, { n: 'Steer', hint: 'Guide the answer that is being written', i: 'zap', run: () => go('steer') }, { n: 'Interrupt', hint: 'Stop it and send now', i: 'zap-off', run: () => go('now') }]);
  comp.onsubmit = (e) => { e.preventDefault(); go(SET.whileBusy?.toLowerCase().replace('interrupt', 'now')); };
  ta.oninput = () => { ready(); at = 0; suggest(); };
  ta.onkeydown = (e) => {
    if (!sugg.hidden) {
      if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length; return suggest(); }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); return take(at); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return (sugg.hidden = true); }
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && SET.enter !== false) { e.preventDefault(); comp.requestSubmit(); }
  };
  const api = {
    text: ta, open: m.open, files: () => files.map((f) => f.n), agent: () => st.agent,
    add: (l) => { const k = l.map((n) => ({ n, up: true })); files.push(...k); chips(); ta.focus(); setTimeout(() => { k.forEach((f) => delete f.up); if (root.isConnected) chips(); }, 700); },
    offer: (x) => { if (!ta.value) { ta.value = x; ready(); } },
    set: (x) => { ta.value = x; ready(); suggest(); ta.focus(); }, busy: (v) => { busy = v; ready(); },
    use: (a, k) => { st.agent = a; if (k) st.model = k; label(); tags($('[data-plus]')); },
  };
  label(); chips();
  new ResizeObserver(ready).observe(comp);
  Composer.now = api;
  return api;
}

function moveFocus(e, box) {
  const step = { ArrowDown: 1, ArrowUp: -1, Home: 0, End: 0 }[e.key];
  if (step === undefined || (e.target.tagName === 'INPUT' && !e.key.startsWith('Arrow'))) return;
  e.preventDefault();
  const all = [...box.querySelectorAll('button,a,input')], i = all.indexOf(document.activeElement);
  (e.key === 'Home' ? all[0] : e.key === 'End' ? all.at(-1) : all[(i + step + all.length) % all.length])?.focus();
}

function openMenu(btn, items, wide, first) {
  if (btn.getAttribute('aria-expanded') === 'true') return;
  const stack = [];
  function panel(list, at) {
    const m = document.createElement('div');
    m.className = 'menu float' + (wide ? ' wide' : '');
    if (typeof list === 'string') { m.innerHTML = list; m.className = 'menu float cardm'; m.tabIndex = -1; } else {
      m.setAttribute('role', 'menu');
      for (const x of list) {
        if (x === 'hr') { m.append(document.createElement('hr')); continue; }
        if (x.p) { m.insertAdjacentHTML('beforeend', `<p class="note">${esc(x.p)}</p>`); continue; }
        if (x.head) { m.insertAdjacentHTML('beforeend', `<div class="mh"><span>${x.head}</span>${x.end ? `<button role="menuitem">${x.end}</button>` : ''}</div>`); if (x.end) m.lastChild.lastChild.onclick = () => { shut(); x.run(); }; continue; }
        const b = document.createElement('button'), box = x.on !== undefined, sub = x.sub || x.card;
        b.className = 'mi'; b.type = 'button'; b.setAttribute('role', x.one !== undefined ? 'menuitemradio' : box ? 'menuitemcheckbox' : 'menuitem');
        if (box || x.one !== undefined) b.setAttribute('aria-checked', !!(x.on ?? x.one));
        if (sub) { b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', false); }
        b.innerHTML = (x.i ? ic(x.i, 's') : '') + `<span class="tx">${esc(x.n)}${x.hint ? ` <i>${esc(x.hint)}</i>` : ''}${x.html ?? ''}</span>${x.val ? `<span class="val">${x.val}</span>` : ''}${x.sub ? ic('chevron-right', 's') : x.sw ? '<span class="switch"></span>' : box || x.one !== undefined ? ic('check', 's ok') : ''}`;
        b.onclick = () => {
          if (sub) return b.getAttribute('aria-expanded') === 'true' ? back(m) : beside(b, m, x.card || x.sub());
          if (box) { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); return x.run(v); }
          shut(true); x.run();
        };
        m.append(b);
      }
    }
    (btn.closest('dialog') || document.body).append(m); stack.push(m);
    if (wide && stack.length === 1) m.style.maxHeight = Math.max(g.top, innerHeight - g.bottom) - 16 + 'px';
    const [left, top] = at(m.offsetWidth, m.offsetHeight);
    m.style.left = Math.max(8, Math.min(left, innerWidth - m.offsetWidth - 8)) + 'px';
    m.style.top = Math.max(8, Math.min(top, innerHeight - m.offsetHeight - 8)) + 'px';
    m.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { e.preventDefault(); return shut(true); }
      if (e.key === 'ArrowRight' && e.target.getAttribute('aria-haspopup')) return e.target.click();
      if (e.key === 'Escape' || (e.key === 'ArrowLeft' && stack.length > 1)) { e.preventDefault(); e.stopPropagation(); return stack.length > 1 ? back(stack.at(-2)) : shut(true); }
      moveFocus(e, m);
    });
    ((stack.length === 1 && first && [...m.querySelectorAll('.mi')].find((x) => qs('.tx', x)?.firstChild.textContent.trim() === first)) || qs('button', m) || m).focus({ preventScroll: true });
    if (first) document.activeElement.scrollIntoView({ block: 'nearest' });
  }
  
  function back(m) {
    while (stack.at(-1) !== m) Motion.leave(stack.pop());
    m.hidden = false;
    const b = qs('[aria-expanded=true]', m);
    if (b) { b.setAttribute('aria-expanded', false); b.focus(); }
  }
  function beside(b, m, list) {
    back(m); b.setAttribute('aria-expanded', true);
    const r = m.getBoundingClientRect(), k = b.getBoundingClientRect();
    if (typeof list === 'string' && isPhone()) return panel(list, () => [r.left, k.bottom + 6]);
    if (!isPhone()) return panel(list, (w) => [r.right + 6 + w < innerWidth ? r.right + 6 : r.left - w - 6, k.top - 6]);
    m.hidden = true;
    panel([{ n: qs('.tx', b).firstChild.textContent.trim(), i: 'arrow-left', run: () => {} }, ...list], (w, h) => [r.left, r.bottom - h]);
    qs('button', stack.at(-1)).onclick = () => back(m);
  }
  const out = (e) => {
    if (stack.some((m) => m.contains(e.target))) return;
    const own = btn.contains(e.target);
    shut(own);
    if (own) btn.addEventListener('click', (x) => x.stopImmediatePropagation(), { once: true, capture: true });
  };
  function shut(focus) { stack.splice(0).forEach((m) => (m.hidden ? m.remove() : Motion.leave(m))); btn.setAttribute('aria-expanded', false); document.removeEventListener('pointerdown', out, true); removeEventListener('hashchange', shut); if (focus === true) btn.focus({ preventScroll: true }); }
  btn.setAttribute('aria-expanded', true);
  const r = btn.getBoundingClientRect(), rail = qs('#side').contains(btn) && isRail();
  const g = wide ? btn.closest('.comp').getBoundingClientRect() : r, gap = wide ? 8 : 6;
  panel(items, (w, h) => [rail ? r.right + 8 : btn.closest('dialog') ? g.right - w : g.left, rail ? r.top : g.bottom + gap + h > innerHeight - 8 ? g.top - h - gap : g.bottom + gap]);
  document.addEventListener('pointerdown', out, true); addEventListener('hashchange', shut);
}
