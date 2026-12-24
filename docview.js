function docView(el, { name, pages, page = 1, zoom = 1, onChange }) {
  const svg = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, LEVELS = [.5, .75, 1, 1.25, 1.5, 2, 3];
  el.innerHTML = `<div class="dv"><div class="dvs" tabindex="0" role="region" aria-label="${name}">${pages.map((p, i) => `<img class="dvp" src="${p}" alt="Page ${i + 1} of ${pages.length}" decoding="async" draggable="false">`).join('')}</div><div class="dvb" role="group" aria-label="Page and size"><span class="pn" role="status"></span><hr class="zo"><button type="button" class="zo" data-z="-1" aria-label="Zoom out">${svg('<path d="M5 12h14"/>')}</button><button type="button" class="zo pc" data-z="0" aria-label="Reset the size"></button><button type="button" class="zo" data-z="1" aria-label="Zoom in">${svg('<path d="M5 12h14"/><path d="M12 5v14"/>')}</button></div></div>`;
  const s = el.querySelector('.dvs'), bar = el.querySelector('.dvb'), imgs = [...s.children];
  
  function size(z, x = s.clientWidth / 2, y = s.clientHeight / 2) {
    z = Math.min(4, Math.max(.5, z)); const k = z / zoom, left = (s.scrollLeft + x) * k - x, top = (s.scrollTop + y) * k - y;
    zoom = z; s.style.setProperty('--z', z); s.scrollLeft = left; s.scrollTop = top; show();
  }
  function show() {
    const mid = s.scrollTop + s.clientHeight * .4; let n = imgs.findIndex((i) => i.offsetTop - s.offsetTop + i.offsetHeight > mid); if (n < 0 || (s.scrollTop > 0 && s.scrollTop + s.clientHeight >= s.scrollHeight - 2)) n = pages.length - 1; page = n + 1;
    bar.querySelector('.pn').textContent = `${page} / ${pages.length}`; bar.querySelector('.pc').textContent = Math.round(zoom * 100) + '%';
    bar.querySelector('[data-z="-1"]').disabled = zoom <= .5; bar.querySelector('[data-z="1"]').disabled = zoom >= 3; onChange?.({ page, zoom });
  }
  const step = (d) => size(d ? (d > 0 ? LEVELS.find((l) => l > zoom + .01) : LEVELS.findLast((l) => l < zoom - .01)) ?? zoom : 1);
  bar.onclick = (e) => { const b = e.target.closest('[data-z]'); if (b) step(+b.dataset.z); };
  s.onscroll = show;
  s.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); const r = s.getBoundingClientRect(); size(zoom * Math.exp(-e.deltaY / 200), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  s.addEventListener('keydown', (e) => { const d = { '+': 1, '=': 1, '-': -1, 0: 0 }[e.key]; if (d !== undefined && !e.ctrlKey && !e.metaKey) { e.preventDefault(); step(d); } });
  let from = null; 
  const pinch = (t) => [Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
  s.addEventListener('touchstart', (e) => { if (e.touches.length === 2) from = [pinch(e.touches)[0], zoom]; }, { passive: true });
  s.addEventListener('touchmove', (e) => { if (!from || e.touches.length !== 2) return; e.preventDefault(); const [d, x, y] = pinch(e.touches), r = s.getBoundingClientRect(); size(Math.max(1, from[1] * d / from[0]), x - r.left, y - r.top); }, { passive: false });
  s.addEventListener('touchend', () => { from = null; });
  s.style.setProperty('--z', zoom); if (page > 1) imgs[page - 1].scrollIntoView({ block: 'start' }); show();
  return { step, go: (n) => imgs[n - 1].scrollIntoView({ block: 'start' }) };
}

const docCard = ({ name, kind, pages, href, open }) => `<div class="pcard" data-doc="${name}"><button type="button" ${open}><span class="th"><img src="${pages[0]}" alt=""></span><span class="tx"><b>${name}</b><span>${kind}, ${pages.length} pages</span></span></button><a class="ib" href="${href}" download aria-label="Download ${name}">${typeof ic === 'function' ? ic('download') : ''}</a></div>`;
