const Motion = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), BASE = 200, OUT = 'cubic-bezier(.22,1,.36,1)';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const frame = () => new Promise(requestAnimationFrame), sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function flip(part, change) {
    const below = [];
    for (let n = part; n?.parentElement && n !== document.body; n = n.parentElement) {
      for (let s = n.nextElementSibling; s; s = s.nextElementSibling) below.push([s, s.getBoundingClientRect().top]);
      if (/auto|scroll/.test(getComputedStyle(n.parentElement).overflowY)) break;
    }
    change();
    if (calm.matches) return;
    const moves = below.map(([s, was]) => [s, was - s.getBoundingClientRect().top]);
    for (const [s, d] of moves) if (Math.abs(d) > .5 && Math.abs(d) < innerHeight) s.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: BASE, easing: OUT });
  }
  
  function leave(node) {
    const r = node.getBoundingClientRect(), g = node.cloneNode(true); node.remove();
    if (calm.matches || !r.width) return;
    g.removeAttribute('id'); g.inert = true; g.setAttribute('aria-hidden', 'true');
    g.style.cssText += `;position:fixed;inset:auto;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;animation:none`;
    document.body.append(g);
    g.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.98)' }], { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).onfinish = () => g.remove();
  }

  function follow(box) {
    let on = true, run = 0, last = 0, pos = 0;
    const gap = () => box.scrollHeight - box.clientHeight - box.scrollTop;
    const free = () => { on = false; cancelAnimationFrame(run); run = 0; api.onchange?.(on); };
    const step = (now) => {
      const goal = box.scrollHeight - box.clientHeight, dt = Math.min(50, now - last); last = now;
      if (Math.abs(box.scrollTop - pos) > 2) pos = box.scrollTop;
      pos += (goal - pos) * (calm.matches ? 1 : 1 - Math.exp(-dt / 90)); if (goal - pos < .5) pos = goal;
      box.scrollTop = pos; run = pos < goal ? requestAnimationFrame(step) : 0;
    };
    const api = {
      grew() { if (on && !run) { last = performance.now(); pos = box.scrollTop; run = requestAnimationFrame(step); } },
      back() { on = true; api.onchange?.(on); api.grew(); }, get on() { return on; }, onchange: null,
    };
    box.addEventListener('wheel', (e) => { if (e.deltaY < 0 && box.scrollHeight > box.clientHeight) free(); }, { passive: true });
    let y = 0; box.addEventListener('touchstart', (e) => { y = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchmove', (e) => { if (e.touches[0].clientY > y + 4) free(); }, { passive: true });
    box.addEventListener('keydown', (e) => { if (/^(PageUp|Home|ArrowUp)$/.test(e.key) && !e.target.closest('textarea,input')) free(); });
    box.addEventListener('scroll', () => { if (!on && gap() < 24) { on = true; api.onchange?.(on); } }, { passive: true });
    return api;
  }

  function pieces(html) {
    const t = el('template'); t.innerHTML = html; const out = [];
    const walk = (node, path) => node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { if (/^\s*$/.test(n.data) && /^(TABLE|THEAD|TBODY|TR|UL|OL)$/.test(node.nodeName)) return; (n.data.match(/\s*\S+\s*|\s+/g) ?? []).forEach((w) => out.push({ path, text: w })); }
      else if (n.nodeName === 'PRE') { const p = [...path, n]; n.textContent.split(/(?<=\n)/).forEach((l) => out.push({ path: p, text: l })); }
      else if (/^(TR|IMG|HR|BR|SVG|CANVAS)$/i.test(n.nodeName)) out.push({ path, node: n });
      else walk(n, [...path, n]);
    });
    walk(t.content, []); return out;
  }
  
  function writer(host, { grew } = {}) {
    const queue = [], made = new Map(); let head = 0, pace = 0, due = 0, last = 0, run = 0, closed = false, finish;
    const done = new Promise((r) => { finish = r; });
    const put = (p) => {
      let at = host;
      for (const src of p.path) { let m = made.get(src); if (!m) { if (at.lastChild?.nodeType === 1 && /^(P|LI|PRE)$/.test(at.lastChild.nodeName)) settle(at.lastChild); m = src.cloneNode(false); made.set(src, m); at.append(m); } at = m; }
      if (p.node) { const n = p.node.cloneNode(true); if (n.nodeType === 1) n.classList.add('m-w'); at.append(n); }
      else if (calm.matches) at.append(p.text);
      else { const s = el('span', 'm-w'); s.textContent = p.text; at.append(s); }
    };
    
    const settle = (block) => setTimeout(() => { block.querySelectorAll('span.m-w').forEach((s) => s.replaceWith(...s.childNodes)); block.normalize(); }, BASE + 50);
    const step = (now) => {
      const dt = Math.min(100, now - last) / 1000, left = queue.length - head; last = now;
      
      const want = Math.min(closed ? 160 : 90, Math.max(14, left / .6)); pace += (want - pace) * Math.min(1, dt * 5);
      due = Math.min(due + pace * dt, 12); let n = Math.min(left, Math.floor(due)); due -= n;
      if (n) { while (n--) put(queue[head++]); grew?.(); }
      if (head < queue.length) run = requestAnimationFrame(step);
      else { run = 0; due = 0; if (closed) end(); }
    };
    const end = () => { [...host.querySelectorAll('span.m-w')].length && settle(host); finish(); };
    return {
      done,
      push(list) { queue.push(...list); if (!run) { last = performance.now(); run = requestAnimationFrame(step); } },
      close() { closed = true; if (!run && head >= queue.length) end(); },
      stop() { cancelAnimationFrame(run); queue.length = head; closed = true; end(); },
    };
  }
  
  function write(host, html, opts = {}) {
    const w = writer(host, opts), all = pieces(html); let i = 0, off = false, k = 7;
    const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
    (async () => { while (i < all.length && !off) { const n = 1 + Math.floor(rnd() * 14); w.push(all.slice(i, i + n)); i += n; await sleep(rnd() < .12 ? 420 : 30 + rnd() * 160); } if (!off) w.close(); })();
    return { done: w.done, stop() { off = true; w.stop(); } };
  }

  const shine = (text) => `<span class="m-sh">${esc(text)}<i data-t="${esc(text)}" aria-hidden="true"></i></span>`;
  const icon = (n) => (/[./]/.test(n) ? `<img src="${esc(n)}" alt="">` : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${EXTRA[n] ?? SET()[n] ?? ''}</svg>`);
  const SET = () => (typeof ICONS === 'undefined' ? {} : ICONS); 
  const EXTRA = { alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>' };
  const secs = (ms) => (ms == null ? '' : ms < 60000 ? `${(ms / 1000).toFixed(ms < 9950 ? 1 : 0)} s` : `${Math.floor(ms / 60000)} min ${Math.round(ms % 60000 / 1000)} s`);

  function activity(host, { grew } = {}) {
    const box = el('div', 'm-act m-new'), steps = []; let shown = '', since = 0, timer = 0, rest = 0, over = false, open = false, thought = 'Thinking', loop = null, summary;
    const row = el('div', 'm-row', '<span class="m-ic"></span><span class="m-lab"></span>'), tail = el('div'); let top = row, list = null;
    box.append(row, tail); host.append(box); grew?.();
    const line = () => {
      const now = steps.filter((s) => s.state === 'run');
      if (now.length) return [now.at(-1).doing + (now.length > 1 ? ` and ${now.length - 1} more` : ''), now.at(-1).icon, true];
      if (!over) return [thought, null, true];
      const ok = steps.filter((s) => s.state !== 'bad');
      if (summary) return [summary, ok.length === 1 ? ok[0].icon : 'code', false];
      return ok.length === 1 ? [ok[0].done, ok[0].icon, false] : [`Used ${ok.length} tools`, [...new Set(ok.map((s) => s.icon))].length === 1 ? ok[0]?.icon : 'code', false];
    };
    
    const draw = () => {
      const wait = 600 - (performance.now() - since); clearTimeout(timer);
      if (shown && wait > 0) { timer = setTimeout(draw, wait); return; }
      const [text, pic, live] = line(), key = text + live; if (key === shown) return;
      const swap = (cell, html) => { const old = [...cell.children], n = el('span', '', html); cell.append(n);
        if (calm.matches || !old.length) return old.forEach((o) => o.remove());
        n.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: BASE, delay: 90, fill: 'backwards', easing: OUT });
        old.forEach((o) => { o.getAnimations().forEach((a) => a.cancel()); o.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).onfinish = () => o.remove(); }); };
      const cell = top.querySelector('.m-ic'); if (shown && cell.hidden === !!pic && !calm.matches) top.querySelector('.m-lab').animate([{ transform: `translateX(${pic ? -30 : 30}px)` }, { transform: 'none' }], { duration: BASE, easing: OUT });
      cell.hidden = !pic; if (pic !== cell.dataset.pic) { cell.dataset.pic = pic ?? ''; swap(cell, pic ? icon(pic) : ''); }
      swap(top.querySelector('.m-lab'), live ? shine(text) : esc(text));
      loop?.(); loop = live && pic ? work(cell) : null;
      shown = key; since = performance.now(); if (over) settle();
    };
    const settle = () => {
      const good = steps.filter((s) => s.state !== 'bad'); if (!good.length) { flip(box, () => row.remove()); return; }
      if (top !== row) return;
      const b = el('button', 'm-row'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.append(...row.childNodes); b.insertAdjacentHTML('beforeend', '<svg class="m-chev ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>');
      row.replaceWith(b); top = b; b.onclick = () => { open = !open; b.setAttribute('aria-expanded', open); flip(b, () => { if (open) b.after((list = good.length === 1 ? el('div', '', inside(good[0])) : details(good))); else list.remove(); }); };
    };
    const inside = (s) => `<div class="m-det m-new">${s.sites ? `<p>Pages</p><ul class="m-sites">${s.sites.map((u) => `<li><b>${esc(u[0].toUpperCase())}</b>${esc(u)}</li>`).join('')}</ul>` : ''}${s.args ? `<p>Request</p><pre>${esc(s.args)}</pre>` : ''}${s.result ? `<p>Result</p><pre>${esc(s.result)}</pre>` : ''}</div>`;
    const toggle = (b, s) => { b.setAttribute('aria-expanded', 'false'); b.onclick = () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); flip(b, () => { if (o) b.insertAdjacentHTML('afterend', inside(s)); else b.nextElementSibling.remove(); }); }; };
    const details = (all) => { const ul = el('ul', 'm-steps m-new'); all.forEach((s) => { const li = el('li'), b = el('button', 'm-row', `<span class="m-ic">${icon(s.icon)}</span><span class="trunc">${esc(s.done)}</span><span class="m-time">${secs(s.ms)}</span>`); b.type = 'button'; toggle(b, s); li.append(b); ul.append(li); }); return ul; };
    return {
      box,
      thinking(text = 'Thinking') { thought = text; draw(); },
      step(s) { clearTimeout(rest); steps.push({ icon: 'code', ...s, state: 'run' }); draw(); },
      done(id, more = {}) { Object.assign(steps.find((s) => s.id === id), more, { state: 'ok' }); clearTimeout(rest); rest = setTimeout(draw, over ? 0 : 700); }, 
      drop(id) { steps.splice(steps.findIndex((s) => s.id === id), 1); draw(); },
      
      fail(id, why, more = {}) { const s = Object.assign(steps.find((x) => x.id === id), more, { state: 'bad' }), b = el('button', 'm-row m-bad m-new', `<span class="m-ic">${icon('alert')}</span><span>${esc(s.failed ?? s.done)} <small>${esc(why)}</small></span>`); b.type = 'button'; toggle(b, s); const w = el('div'); w.append(b); tail.append(w); draw(); grew?.(); },
      
      ask(id, { title, text, always = true }) {
        const s = steps.find((x) => x.id === id); s.state = 'ask'; thought = 'Waiting for you'; draw();
        const c = el('div', 'm-ask m-new', `<b>${esc(title)}</b><p>${esc(text)}</p><div><button type="button" class="btn go" data-a="yes">Allow</button>${always ? '<button type="button" class="btn" data-a="always">Always allow</button>' : ''}<button type="button" class="btn" data-a="no">Don’t allow</button></div>`);
        c.setAttribute('role', 'group'); c.setAttribute('aria-label', title); tail.append(c); grew?.();
        return new Promise((r) => { c.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; flip(c, () => c.remove()); thought = 'Thinking'; if (a === 'no') { steps.splice(steps.indexOf(s), 1); } else s.state = 'run'; draw(); r(a); }; });
      },
      finish(text) { clearTimeout(rest); over = true; summary = text; if (!steps.length) { clearTimeout(timer); loop?.(); flip(box, () => box.remove()); return; } draw(); },
    };
  }

  const p = (...i) => i.map((x) => `:scope > :nth-child(${x})`).join(','), C = '12px 12px', all = ':scope > *';
  const pulse = (selector, transform, origin, [a, b] = [0, 1]) => ({ selector, origin, frames: [...(a > 0 ? [{ transform: 'none', offset: 0 }] : []), { transform: 'none', offset: a }, { transform, offset: a + (b - a) * .44 }, { transform: 'none', offset: b }, ...(b < 1 ? [{ transform: 'none', offset: 1 }] : [])] });
  const FROM_LIBRECHAT = {
    'panel-left-open': [pulse(p(2), 'translateX(2px)'), pulse(p(3), 'translateX(1px)', undefined, [.12, 1])],
    'panel-left-close': [pulse(p(2), 'translateX(-2px)'), pulse(p(3), 'translateX(-1px)', undefined, [.12, 1])],
    'square-pen': [{ selector: p(2), origin: '8px 16px', frames: [{ transform: 'none' }, { transform: 'translate(-1px,-1px) rotate(-5deg)' }, { transform: 'translate(1.5px,.5px) rotate(4deg)' }, { transform: 'none' }] }],
    search: [pulse(all, 'rotate(11deg)', '20px 20px')],
    store: [pulse(p(3), 'scaleX(.56)', '9px 22px')],
    'messages-square': [pulse(p(1), 'scale(1.14)', '2px 15px', [0, .72]), pulse(p(2), 'scale(1.14)', '22px 22px', [.28, 1])],
    folders: [pulse(p(1), 'skewX(-7deg) scaleY(.86)', '6px 17px')],
    shapes: [pulse(p(2), 'translateY(-2px)', undefined, [0, .65]), pulse(p(1), 'translateY(-2px)', undefined, [.18, .83]), pulse(p(3), 'translateY(-2px)', undefined, [.35, 1])],
    bot: [pulse(p(5, 6), 'scaleY(.16)', '12px 14px', [.12, .84])],
    blocks: [pulse(p(2), 'translateY(3px)', undefined, [0, .8]), pulse(p(1), 'scaleY(.92)', '10px 22px', [.24, 1])],
    workflow: [pulse(p(1), 'scale(1.25)', '7px 7px', [0, .7]), pulse(p(3), 'scale(1.25)', '17px 17px', [.3, 1])],
    'book-open': [pulse(':scope > path', 'rotate(-8deg)', '12px 21px')],
    bookmark: [pulse(p(1), 'scaleY(.84)', '12px 3px')],
    'sliders-horizontal': [pulse(p(3), 'scaleX(.67)', '21px 12px'), pulse(p(4), 'scaleX(1.6)', '3px 12px'), pulse(p(8), 'translateX(3px)')],
    'chart-no-axes-column': [pulse(p(3), 'scaleY(1.5)', '6px 20px', [0, .64]), pulse(p(2), 'scaleY(1.16)', '12px 20px', [.18, .82]), pulse(p(1), 'scaleY(1.3)', '18px 20px', [.36, 1])],
    'log-out': [pulse(p(1, 2), 'translateX(-2.5px) scale(.9)', '9px 12px')],
    settings: [pulse(p(1), 'rotate(-24deg)', '12px 12px')], 'arrow-right-to-line': [pulse(p(1, 2), 'scaleX(.8)', '3px 12px')], 'circle-question-mark': [pulse(p(2), 'translateY(-1.5px)'), pulse(p(3), 'translateY(-2px)', undefined, [.2, 1])],
    'life-buoy': [pulse(':scope > *', 'scaleY(.84) rotate(-8deg)', '12px 12px')], keyboard: [pulse(p(7), 'translateY(1.75px)', undefined, [0, .8])], scale: [pulse(p(1, 2, 5), 'translateY(-2px)')], 'shield-check': [pulse(p(1), 'scale(.87)', '12px 12px')],
    files: [pulse(p(1, 2), 'rotate(10deg)', '7px 18px')],
  };
  
  const OURS = {
    globe: [pulse(p(2), 'scaleX(.45)', C)], code: [pulse(p(1), 'translateX(1.5px)'), pulse(p(2), 'translateX(-1.5px)')],
    'file-text': [pulse(p(3, 4, 5), 'scaleX(.6)', '8px 12px')], 'table-2': [pulse(all, 'scale(.92)', C)], image: [pulse(p(2), 'translate(1px,-1px) scale(1.2)', '9px 9px')],
    copy: [pulse(p(1), 'translate(1px,1px)'), pulse(p(2), 'translate(-1px,-1px)')], check: [pulse(p(1), 'scale(.8)', C)], stop: [pulse(p(1), 'scale(.8)', C)],
    mic: [pulse(p(1, 2), 'translateY(1px)', undefined, [.2, 1]), pulse(p(3), 'translateY(-1.5px)', undefined, [0, .8])],
    paperclip: [pulse(all, 'rotate(-10deg)', C)], plug: [pulse(all, 'translateY(-1.5px)')], folder: [pulse(p(1), 'skewX(-5deg) scaleY(.9)', '12px 20px')],
    'refresh-cw': [pulse(all, 'rotate(40deg)', C)], download: [pulse(p(1), 'translateY(2px)'), pulse(p(3), 'translateY(2px)')], 'arrow-up': [pulse(all, 'translateY(-2px)')],
    'trash-2': [pulse(p(3), 'translateY(-1.5px) rotate(-6deg)', '4px 6px')], pencil: [pulse(all, 'rotate(-7deg)', '3px 21px')], user: [pulse(p(2), 'translateY(-1px) scale(1.06)', '12px 7px')], 'message-square': [pulse(all, 'scale(1.08)', '3px 21px')], brain: [pulse(all, 'scale(1.07)', C)], database: [pulse(p(1), 'translateY(-1.5px)')], 'volume-2': [pulse(p(3), 'scale(.8)', '11px 12px')], history: [pulse(p(3), 'rotate(-40deg)', C)],
  };
  const RECIPES = { ...FROM_LIBRECHAT, ...OURS };
  let names; 
  const nameOf = (svg) => svg.dataset.icon ?? (names ??= new Map(Object.entries({ ...SET(), ...EXTRA }).map(([n, h]) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.innerHTML = h; return [g.innerHTML, n]; }))).get(svg.innerHTML);
  function gesture(host) {
    const out = [];
    for (const svg of host.matches('svg') ? [host] : host.querySelectorAll('svg')) {
      if (svg.closest('[data-icon-motion=off]')) continue;
      for (const part of RECIPES[nameOf(svg)] ?? []) for (const e of svg.querySelectorAll(part.selector)) {
        if (part.origin) { e.style.transformOrigin = part.origin; e.style.transformBox = 'view-box'; }
        const a = e.animate(part.frames.map((f) => ({ easing: 'cubic-bezier(.4,0,.2,1)', ...f })), { duration: 360 }); a.pause(); out.push(a);
      }
    }
    return out;
  }
  
  function work(host) { if (calm.matches) return () => {}; const go = () => document.hidden || gesture(host).forEach((a) => a.play()); go(); const t = setInterval(go, 1600); return () => clearInterval(t); }
  function icons(doc = document) {
    const HOST = 'button,a[href],[role=button],[role^=menuitem]', live = new WeakMap();
    const at = (e) => (e.target instanceof Element ? e.target.closest(HOST) : null), blocked = (h) => calm.matches || h.closest('[disabled],[aria-disabled=true],[aria-busy=true],[inert]');
    const inner = (e, h) => e.relatedTarget instanceof Node && h.contains(e.relatedTarget);
    doc.addEventListener('pointerover', (e) => { const h = at(e); if (!h || e.pointerType === 'touch' || inner(e, h) || blocked(h)) return; let g = live.get(h); if (!g || g.every((a) => a.playState === 'finished')) live.set(h, (g = gesture(h))); g.forEach((a) => { a.updatePlaybackRate(1); a.play(); }); }, { passive: true });
    
    doc.addEventListener('pointerout', (e) => { const h = at(e); if (!h || inner(e, h)) return; live.get(h)?.forEach((a) => { if (a.playState === 'running' && a.currentTime > 0) { a.updatePlaybackRate(-1); } }); }, { passive: true });
    
    doc.addEventListener('pointerup', (e) => { const h = at(e); if (h && e.pointerType === 'touch' && !blocked(h)) gesture(h).forEach((a) => a.play()); }, { passive: true });
  }
  
  function swap(button, a, b, ms = 1500) {
    let s = button.querySelector('.m-swap'); if (!s) { s = el('span', 'm-swap', icon(a) + icon(b)); s.querySelectorAll('svg').forEach((x) => { x.classList.add('s'); x.dataset.iconMotion = 'off'; }); button.querySelector('svg')?.replaceWith(s) ?? button.append(s); }
    void s.offsetWidth; s.classList.add('on'); clearTimeout(s.t); s.t = setTimeout(() => s.classList.remove('on'), ms);
  }
  return { flip, leave, follow, writer, pieces, write, activity, shine, icons, swap, gesture, work, frame, sleep };
})();
