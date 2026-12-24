const ROOM = 200;
const usedOf = (c) => (c.used ??= 8), pctOf = (c) => Math.round((usedOf(c) / ROOM) * 100);
const kTok = (k) => (k < 10 ? +k.toFixed(1) : Math.round(k)) + 'K';
const takes = (c) => [['Instructions and tools', 1.5], ['Chat', usedOf(c) - 2.1], ['Last reply', 0.6]].map(([n, k]) => `<dt>${n}</dt><dd>${kTok(k)}</dd>`).join('');
const usageCard = (c) => `<dl class="use">${takes(c)}</dl><hr><dl class="use"><dt>Total</dt><dd>${kTok(usedOf(c))} tokens</dd><dt>Cost</dt><dd>$${(usedOf(c) * 0.005).toFixed(2)}</dd></dl>`;
const noteRow = (m) => `<div class="msg note1">${m.busy ? Motion.shine('Compacting context') : ic('fold-vertical', 's') + `<span>${esc(m.p)}</span>`}</div>`;

let ctx = null, ctxTimer = 0;
function drawMeter(c) {
  const b = qs('.meter'); if (!b) return; const n = pctOf(c);
  b.hidden = !c.msgs.some((m) => !m.me && !m.live && !m.note); b.dataset.lv = n >= 95 ? 'full' : n >= 80 ? 'high' : '';
  b.style.setProperty('--v', n / 100); qs('b', b).textContent = n >= 80 ? n + '%' : ''; b.setAttribute('aria-label', `Context: ${n}% used`);
  tools(qs('[data-plus]')); if (ctx) fillCard(c);
  b.onclick = () => (ctx?.pinned ? closeMeter(true) : openMeter(true));
  b.onpointerenter = (e) => { if (e.pointerType === 'mouse') { clearTimeout(ctxTimer); ctxTimer = setTimeout(openMeter, 150); } };
  b.onpointerleave = laterMeter;
}
const laterMeter = () => { clearTimeout(ctxTimer); ctxTimer = setTimeout(() => ctx && !ctx.pinned && closeMeter(), 200); };
function fillCard(c) {
  ctx.el.innerHTML = `<div class="ctxh"><b>Context</b><span>${kTok(usedOf(c))} of ${ROOM}K tokens</span></div><dl class="use">${takes(c)}</dl><hr><dl class="use"><dt>Free space</dt><dd>${kTok(ROOM - usedOf(c))}</dd></dl><hr>
    <button type="button" class="mi" data-compact ${c.live || c.msgs.some((m) => m.busy) ? 'disabled' : ''}>${ic('fold-vertical', 's')}<span class="tx">Compact context<span>Replaces the chat so far with a summary. You still see all messages.</span></span></button>`;
}
function openMeter(pinned) {
  const b = qs('.meter'), c = current; if (!b || !c) return; if (ctx) { ctx.pinned ||= pinned === true; return; }
  const el = Object.assign(document.createElement('div'), { className: 'menu float cardm ctx', tabIndex: -1 }); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Context');
  ctx = { el, pinned: pinned === true }; fillCard(c); document.body.append(el); b.setAttribute('aria-expanded', 'true');
  const r = b.getBoundingClientRect(), up = r.top - el.offsetHeight - 10; el.style.left = Math.max(8, Math.min(r.right - el.offsetWidth + 24, innerWidth - el.offsetWidth - 8)) + 'px'; el.style.top = (up > 8 ? up : r.bottom + 10) + 'px';
  el.onmouseenter = () => clearTimeout(ctxTimer); el.onmouseleave = laterMeter;
  el.onclick = (e) => { if (e.target.closest('[data-compact]')) { closeMeter(e.isTrusted); compact(c); } };
  if (ctx.pinned) el.focus({ preventScroll: true });
}
function closeMeter(focus) { clearTimeout(ctxTimer); if (!ctx) return; const { el } = ctx; ctx = null; Motion.leave(el); const b = qs('.meter'); b?.setAttribute('aria-expanded', 'false'); if (focus) b?.focus({ preventScroll: true }); }
async function compact(c) {
  const m = { note: 1, busy: true, p: 'You compacted the context' }; c.msgs.push(m); redraw(c); await wait(1600);
  m.busy = false; c.used = 14; redraw(c); if (current === c) qs('#live').textContent = m.p;
}
document.addEventListener('pointerdown', (e) => { if (ctx && !ctx.el.contains(e.target) && !e.target.closest('.meter')) closeMeter(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ctx) { e.stopPropagation(); closeMeter(true); } }, true);
addEventListener('hashchange', () => closeMeter());
