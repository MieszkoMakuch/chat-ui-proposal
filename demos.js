const press = async (sel, on) => { const b = qs(sel); if (!b || !on()) return; b.classList.add('press'); await wait(420); b.classList.remove('press'); if (on()) b.click(); };
const until = async (test) => { while (!test()) await new Promise((r) => setTimeout(r, 60)); };

const THEN = {
  page: async () => { if (!isPhone()) showFile('average.html', true); }, files: async () => { if (!isPhone()) showFile(SENT, true, 4); }, report: async () => { if (!isPhone()) showFile(DOCX, true); },
  versions: async (c, on) => { await wait(700); await press('[data-m=again]', on); },
  edit: async (c, on) => { await wait(700); await press('[data-m=edit]', on); const t = qs('.edit textarea'); if (!t || !on()) return; await wait(400); t.value = 'Which room is best for a workshop with 60 people?'; await wait(800); await press('.edit .go', on); },
  rating: async (c, on) => { await wait(600); await press('[data-m=rate]', on); await wait(500); await press('.float:not([aria-hidden]) .mi:nth-of-type(2)', on); await wait(600); await press('[data-m=reason]:nth-of-type(3)', on); const t = qs('.opin textarea'); if (!t || !on()) return; for (const w of 'Too formal for first-year students.'.match(/\S+\s*/g)) { if (!on()) return; t.value += w; await wait(110); } await wait(700); await press('[data-m=osend]', on); },
  branch: async (c, on) => { await wait(700); await press('[data-m=more]', on); await wait(500); await press('.float .mi', on); },
  long: async (c, on) => { await wait(1600); await press('.meter', on); await wait(1400); await press('[data-compact]', on); },
  usage: async (c, on) => { await wait(700); await press('[data-m=more]', on); await wait(500); await press('.float .mi:nth-of-type(2)', on); },
};
let playing = 0;
async function play(c) {
  stop(c); Object.assign(c, { msgs: [...structuredClone(c.demo.before ?? []), { me: 1, x: c.demo.q, files: c.demo.files }], used: c.demo.used, queue: [], f: undefined, allow: false, vs: c.demo.vs });
  if (c.made) { CHATS.splice(CHATS.indexOf(c.made), 1); c.made = null; }
  const me = ++playing, on = () => playing === me && current === c;
  drawFolder(); drawBar(); redraw(c); await wait(150); if (!on()) return;
  answer(c, 'Claude Opus 5.6');
  if (c.id === 'thinking') wait(1600).then(() => { if (on() && c.live) { c.queue.push({ x: 'Is Wednesday possible too?' }); drawQueue(c); } });
  await until(() => !on() || (/^(github|github3|delete)$/.test(c.id) ? c.msgs.at(-1).waiting : !c.live && !c.msgs.at(-1).me));
  if (on()) await THEN[c.id]?.(c, on);
}

for (const k of ['pointerdown', 'keydown']) addEventListener(k, (e) => { if (e.isTrusted) playing++; }, true);
