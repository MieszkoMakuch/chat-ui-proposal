const STEP = 14, COLOUR = 450, GROW = 750, SPREAD = 450;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

function dots(cv) {
  const c = cv.getContext('2d'), quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const W = cv.clientWidth, H = cv.clientHeight, k = devicePixelRatio || 1, ink = getComputedStyle(cv).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  cv.width = W * k; cv.height = H * k; c.scale(k, k);
  const grid = [];
  for (let y = STEP / 2; y < H + STEP / 2; y += STEP) for (let x = STEP / 2; x < W + STEP / 2; x += STEP) grid.push({ x, y });
  let end = null;

  const spots = (now) => { const a = (quiet ? 0 : now / 6000) * Math.PI * 2; return [[.36 + .2 * Math.cos(a), .4 + .2 * Math.sin(a), .25], [.64 - .2 * Math.cos(a + .9), .62 + .17 * Math.sin(2 * a), .2]]; };
  const frame = (now) => {
    const s = spots(now), t = end ? now - end.at : 0, mix = end ? smooth(t / COLOUR) : 0;
    c.clearRect(0, 0, W, H);
    c.fillStyle = `rgb(${ink})`;
    const grown = new Path2D();
    let left = !end;
    for (const d of grid) {
      const light = Math.min(1, s.reduce((v, [sx, sy, r]) => v + Math.exp(-((d.x / W - sx) ** 2 + (d.y / H - sy) ** 2) / (r * r)), 0));
      const g = end ? smooth((t - COLOUR * .6 - d.wait) / GROW) : 0, r = .9 + 1.5 * light;
      if (g > 0) grown.arc(d.x, d.y, r + (STEP * .72 - r) * g, 0, 7), grown.closePath();
      else {
        if (mix) c.fillStyle = `rgb(${ink.map((v, i) => v + (d.colour[i] - v) * mix)})`;
        c.globalAlpha = (.13 + .72 * light) * (1 - mix) + mix; c.beginPath(); c.arc(d.x, d.y, r + mix, 0, 7); c.fill();
      }
      if (g < 1) left = true;
    }
    if (end) { c.globalAlpha = 1; c.fillStyle = end.pattern; c.fill(grown); }
    if (!left) { c.drawImage(end.full, 0, 0, W, H); return end.done(); }
    if ((!quiet || end) && cv.isConnected) requestAnimationFrame(frame);
  };
  frame(performance.now());

  return async function reveal(src) {
    const img = new Image(); img.src = src; await img.decode();
    const draw = (w, h) => { const o = new OffscreenCanvas(w, h); o.getContext('2d').drawImage(img, 0, 0, w, h); return o; };
    const full = draw(W * k, H * k);
    if (quiet) return void c.drawImage(full, 0, 0, W, H);
    const cols = Math.ceil(W / STEP), rows = Math.ceil(H / STEP), px = draw(cols, rows).getContext('2d').getImageData(0, 0, cols, rows).data;
    const pattern = c.createPattern(full, 'no-repeat'); pattern.setTransform(new DOMMatrix().scale(1 / k));
    const now = performance.now(), [sx, sy] = spots(now)[0], far = Math.hypot(W, H);
    for (const d of grid) {
      const i = 4 * (Math.min(rows - 1, Math.floor(d.y / STEP)) * cols + Math.min(cols - 1, Math.floor(d.x / STEP)));
      d.colour = [px[i], px[i + 1], px[i + 2]]; d.wait = SPREAD * Math.hypot(d.x - sx * W, d.y - sy * H) / far;
    }
    return new Promise((done) => { end = { at: now, full, pattern, done }; });
  };
}
