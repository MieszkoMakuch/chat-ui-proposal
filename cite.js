const SOURCES = [
  { title: "Storing batteries in a laboratory", site: "safety.example.org", summary: "What to do with lithium-ion batteries that wait for the next experiment." },
  { title: "Questions about batteries", site: "recycling.example.org", summary: "Short answers about keeping, charging and returning batteries." },
  { title: "Lithium-ion battery", site: "encyclopedia.example.org", summary: "A rechargeable battery that moves lithium ions through a liquid that can burn." },
];
const CLAIMS = [
  { text: "Keep the batteries at room temperature, out of direct sunlight and away from anything that can burn.", cites: [{ n: 0 }, { n: 1 }] },
  { text: "Do not charge them below 0 °C or above 40 °C.", cites: [{ n: 0, quote: "Charging is safe only between 0 °C and 40 °C.", before: "Keep a thermometer next to the charger.", after: "Outside this range the battery ages faster." }] },
  { text: "You do not need a refrigerator, but avoid long periods of extreme heat or cold.", cites: [{ n: 1, quote: "A refrigerator is not needed, and long heat or frost does harm.", before: "Many people ask where to keep spare batteries.", after: "A shelf in a cool room is enough." }] },
  { text: "A swollen battery is damaged and can catch fire.", cites: [{ n: 1, quote: "A swollen battery is damaged and may catch fire.", before: "Look at every battery before you charge it.", after: "Put it in the metal box and tell the person in charge." }] },
  { text: "The risk comes from the electrolyte inside, which is flammable.", cites: [{ n: 2 }] },
];
const Cite = (() => {
const fav = (s) => `<span class="fav" aria-hidden="true">${s.site[0].toUpperCase()}</span>`;
const favs = (list) => `<span class="favs">${list.slice(0, 3).map(fav).join('')}</span>`;
const badge = (k) => { const c = CLAIMS[k].cites, s = c.map((x) => SOURCES[x.n]); return `<button class="cite" data-c="${k}" aria-haspopup="dialog" aria-expanded="false" aria-label="Source: ${s.map((x) => x.site).join(', ')}">${favs(s)}<span class="trunc">${s[0].site}${s.length > 1 ? ` +${s.length - 1}` : ''}</span></button>`; };
const claim = (k) => `<span class="claim" id="cl${k}">${esc(CLAIMS[k].text)}</span> ${badge(k)}`;
const searchRow = () => `<button class="step used usedb" data-src aria-expanded="false">${favs(SOURCES)}<span>Searched the web</span><span class="cnt">${SOURCES.length} sources</span>${ic('chevron-right', 's')}</button><div class="srcs" hidden>${SOURCES.map((s) => `<button data-page>${fav(s)}<span>${esc(s.title)}</span><small class="d">${s.site}</small></button>`).join('')}</div>`;

let card = null, timer = 0;
function closeCard(focus) {
  clearTimeout(timer); if (!card) return;
  const b = card.from; card.el.remove(); qs('.scrim')?.remove(); b.setAttribute('aria-expanded', 'false'); qs('#cl' + b.dataset.c)?.classList.remove('on'); card = null; if (focus) b.focus();
}
function openCard(b, pinned) {
  if (card?.from === b) { card.pinned ||= pinned; return; }
  closeCard();
  const list = CLAIMS[b.dataset.c].cites, el = Object.assign(document.createElement('div'), { className: 'ccard', role: 'dialog', tabIndex: -1 }); el.setAttribute('aria-label', 'Source');
  const draw = (i) => {
    const c = list[i], s = SOURCES[c.n];
    el.innerHTML = `<div class="csite">${fav(s)}<span class="trunc">${s.site}</span>${list.length > 1 ? `<span class="pg"><button class="ib" data-g="-1" aria-label="Previous source" ${i ? '' : 'disabled'}>${ic('chevron-left', 's')}</button>${i + 1} of ${list.length}<button class="ib" data-g="1" aria-label="Next source" ${i < list.length - 1 ? '' : 'disabled'}>${ic('chevron-right', 's')}</button></span>` : ''}</div><h3>${esc(s.title)}</h3>
      <p class="from1">${c.quote ? 'Closest passage on the page' : 'About this page'}</p><p class="psg">${c.quote ? `${esc(c.before)} <mark>${esc(c.quote)}</mark> ${esc(c.after)}` : esc(s.summary)}</p>
      <button class="open" data-page>Open page ${ic('external-link', 's')}</button>`;
    el.onclick = (e) => { const g = e.target.closest('[data-g]'); if (g) { card.pinned = true; draw(i + +g.dataset.g); } };
  };
  draw(0); if (isPhone()) document.body.append(Object.assign(document.createElement('div'), { className: 'scrim', onclick: () => closeCard(true) }));
  document.body.append(el); card = { el, from: b, pinned }; b.setAttribute('aria-expanded', 'true'); qs('#cl' + b.dataset.c).classList.add('on');
  if (!isPhone()) { const r = b.getBoundingClientRect(), h = el.offsetHeight, below = r.bottom + 8; el.style.left = Math.max(12, Math.min(r.left, innerWidth - el.offsetWidth - 12)) + 'px'; el.style.top = (below + h < innerHeight - 12 ? below : Math.max(12, r.top - h - 8)) + 'px'; }
  el.onmouseenter = () => clearTimeout(timer); el.onmouseleave = () => later(); if (pinned) el.focus({ preventScroll: true });
}
const later = () => { clearTimeout(timer); timer = setTimeout(() => card && !card.pinned && closeCard(), 200); };
document.addEventListener('pointerover', (e) => { const b = e.pointerType === 'mouse' && e.target.closest?.('.cite'); if (!b) return; clearTimeout(timer); timer = setTimeout(() => openCard(b), 150); });
document.addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse' && e.target.closest?.('.cite')) later(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('.cite'), s = e.target.closest('[data-src]');
  if (b) return openCard(b, true);
  if (s) { const on = s.getAttribute('aria-expanded') !== 'true'; s.setAttribute('aria-expanded', on); s.nextElementSibling.hidden = !on; }
  if (e.target.closest('[data-page]')) toast('This page is made up. In the real app it opens at the passage.');
  if (card && !e.composedPath().includes(card.el)) closeCard(); 
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(true); });
addEventListener('hashchange', () => closeCard());
const answer = () => `<p>${claim(0)}</p><p>Three things to put on the lab sheet:</p><ol class="points">${[1, 2, 3].map((k) => `<li>${claim(k)}</li>`).join('')}</ol><p>${claim(4)}</p>`;
return { answer, searchRow };
})();
