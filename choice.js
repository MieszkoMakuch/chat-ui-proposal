function choice(btn, { title, options, value, done }) {
  if (btn.getAttribute('aria-expanded') === 'true') return;
  const phone = isPhone(), many = options.length > 8, id = 'c' + Math.random().toString(36).slice(2, 8), home = btn.closest('dialog');
  const box = document.createElement(phone ? 'dialog' : 'div'); box.className = phone ? 'pickp' : 'menu float picks';
  box.innerHTML = `${phone ? `<div class="dh"><button type="button" class="ib" data-back aria-label="Back">${ic('chevron-left')}</button></div><h2 class="pt" tabindex="-1">${esc(title)}</h2>` : ''}${many ? `<label class="find">${ic('search', 's')}<input role="combobox" aria-expanded="true" aria-controls="${id}" aria-autocomplete="list" placeholder="Search" aria-label="Search: ${esc(title)}"></label>` : ''}<div role="listbox" id="${id}" aria-label="${esc(title)}" ${many ? '' : 'tabindex="0"'}></div>`;
  const list = qs('[role=listbox]', box), find = qs('input', box), host = find ?? list;
  let from = 0, shown = [], at = 0, typed = '', last = 0;
  const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const move = (i, see = true) => { list.children[at]?.classList.remove('act'); at = i; const o = list.children[i]; if (!o?.id) return host.removeAttribute('aria-activedescendant'); o.classList.add('act'); host.setAttribute('aria-activedescendant', o.id); if (see) { const a = o.offsetTop - list.offsetTop, z = a + o.offsetHeight; if (a < list.scrollTop) list.scrollTop = a; else if (z > list.scrollTop + list.clientHeight) list.scrollTop = z - list.clientHeight; if (phone) o.scrollIntoView({ block: 'nearest' }); } };
  const draw = () => {
    shown = options.filter((o) => !find || plain(o).includes(plain(find.value.trim())));
    list.innerHTML = shown.map((o, i) => `<div role="option" id="${id}-${i}" aria-selected="${o === value}"><span>${esc(o)}</span>${ic('check', 's')}</div>`).join('') || '<p class="muted">Nothing found</p>';
    move(Math.max(0, shown.indexOf(value)));
  };
  let shutting = false;
  function shut(focus = true, picked) {
    if (shutting) return; shutting = true;
    removeEventListener('pointerdown', out, true); removeEventListener('resize', away); removeEventListener('hashchange', away); home?.removeEventListener('scroll', slid, true); btn.setAttribute('aria-expanded', false);
    const end = () => { if (phone) box.close(); if (picked !== undefined) done(picked); if (focus) (btn.isConnected ? btn : home && qs(`[data-f="${btn.dataset.f}"]`, home))?.focus({ preventScroll: true }); };
    if (phone && !matchMedia('(prefers-reduced-motion:reduce)').matches) box.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 280, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' }).onfinish = () => { end(); box.remove(); };
    else { if (phone) box.remove(); else Motion.leave(box); end(); }
  }
  const away = () => shut(false), out = (e) => { if (box.contains(e.target)) return; const own = btn.contains(e.target); shut(own); if (own) btn.addEventListener('click', (x) => x.stopImmediatePropagation(), { once: true, capture: true }); }, slid = () => { if (Math.abs(btn.getBoundingClientRect().top - from) > 4) shut(false); };
  const take = (i) => { if (shown[i] !== undefined) shut(true, shown[i]); };
  list.onclick = (e) => { const o = e.target.closest('[role=option]'); if (o) take([...list.children].indexOf(o)); };
  if (!phone) list.onpointermove = (e) => { const o = e.target.closest('[role=option]'); if (o && !o.classList.contains('act')) move([...list.children].indexOf(o), false); };
  if (find) find.oninput = () => { draw(); if (find.value) move(0); announce(`${shown.length} found`); };
  box.classList.toggle('kb', btn.matches(':focus-visible'));
  box.onkeydown = (e) => {
    if (/^(Arrow|Page|Home|End)/.test(e.key)) box.classList.add('kb');
    const n = shown.length, to = { ArrowDown: (at + 1) % n, ArrowUp: (at - 1 + n) % n, PageDown: Math.min(n - 1, at + 8), PageUp: Math.max(0, at - 8), ...(find ? {} : { Home: 0, End: n - 1 }) }[e.key];
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return shut(); }
    if (e.key === 'Tab' && !phone) { e.preventDefault(); return shut(); }
    if (e.target.closest('[data-back]')) return;
    if (to !== undefined && n) { e.preventDefault(); return move(to); }
    if (e.key === 'Enter' || (e.key === ' ' && !find)) { e.preventDefault(); return take(at); }
    if (!find && e.key.length === 1 && !e.metaKey && !e.ctrlKey) { typed = Date.now() - last > 700 ? e.key : typed + e.key; last = Date.now(); const i = shown.findIndex((o) => plain(o).startsWith(plain(typed))); if (i >= 0) move(i); }
  };
  btn.setAttribute('aria-expanded', true); (phone ? document.body : home ?? document.body).append(box);
  if (phone) { box.setAttribute('aria-label', title); box.insertAdjacentHTML('beforeend', '<div class="say sr" role="status"></div>'); box.showModal(); box.oncancel = (e) => { e.preventDefault(); shut(); }; qs('[data-back]', box).onclick = () => shut(); draw(); (find ? qs('.pt', box) : list).focus({ preventScroll: true }); return; }
  draw();
  
  const r = btn.getBoundingClientRect(); from = r.top;
  const b = home?.getBoundingClientRect() ?? { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, below = b.bottom - r.bottom - 12, above = r.top - b.top - 12, up = below < Math.min(320, box.scrollHeight) && above > below;
  box.style.maxHeight = Math.min(320, up ? above : below) + 'px'; box.classList.toggle('up', up);
  const w = box.offsetWidth; box.style.left = Math.max(b.left + 8, Math.min(r.right, b.right - 8) - w) + 'px'; box.style.top = (up ? r.top - 4 - box.offsetHeight : r.bottom + 4) + 'px';
  move(at); host.focus({ preventScroll: true });
  addEventListener('pointerdown', out, true); addEventListener('resize', away); addEventListener('hashchange', away); home?.addEventListener('scroll', slid, true);
}
