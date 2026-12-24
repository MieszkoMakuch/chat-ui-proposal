const INSIGHT = {
  'Last 24 hours': { t: [['Conversations', '64', 'Up 8%'], ['Active users', '31', 'Up 3%'], ['Tokens', '412K', 'Down 5%'], ['Failed responses', '0.9%', 'Down 0.4%'], ['Positive feedback', '88%', 'Up 2%']], x: ['0', '4', '8', '12', '16', '20'], was: [2, 1, 9, 17, 16, 9], now: [1, 2, 12, 21, 18, 10] },
  'Last 7 days': { t: [['Conversations', '418', 'Up 12%'], ['Active users', '96', 'Up 9%'], ['Tokens', '2.9M', 'Up 7%'], ['Failed responses', '1.2%', 'No change'], ['Positive feedback', '86%', 'Up 1%']], x: ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'], was: [70, 14, 18, 72, 75, 66, 58], now: [74, 16, 22, 88, 81, 73, 64] },
  'Last 30 days': { t: [['Conversations', '1,742', 'Up 21%'], ['Active users', '188', 'Up 15%'], ['Tokens', '12.4M', 'Up 18%'], ['Failed responses', '1.4%', 'Down 0.3%'], ['Positive feedback', '85%', 'Up 4%']], x: ['Week 1', 'Week 2', 'Week 3', 'Week 4'], was: [330, 352, 371, 387], now: [401, 432, 445, 464] },
};
function insightsPage() {
  let when = 'Last 7 days';
  page('Insights', 'How your agents are used. Only people with access to insights see this page.', '<div id="res"></div>');
  const share = (t, l) => `<section><h2 class="sec">${t}</h2><ul class="shares">${l.map(([n, v]) => `<li><div><span>${n}</span><span class="muted">${v}%</span></div><p><i style="width:${v}%"></i></p></li>`).join('')}</ul></section>`;
  const draw = () => {
    const d = INSIGHT[when], top = Math.max(...d.was, ...d.now) * 1.08, bar = (v) => `<i style="height:${(v / top) * 100}%"></i>`;
    qs('#res').innerHTML = `<div class="ftools">${tabset(Object.keys(INSIGHT), when)}</div><div class="tiles">${d.t.map(([n, v, c]) => `<div><span>${n}</span><b>${v}</b><small>${c}</small></div>`).join('')}</div>
      <h2 class="sec">Conversations</h2><div class="bars">${d.x.map((x, i) => `<button aria-label="${x}: ${d.now[i]}, previous period ${d.was[i]}" data-v="${x}: ${d.now[i]}, before ${d.was[i]}">${bar(d.was[i])}${bar(d.now[i])}</button>`).join('')}</div><div class="days1" aria-hidden="true">${d.x.map((x) => `<span>${x}</span>`).join('')}</div><div class="key1"><span><i class="was"></i>Previous period</span><span><i></i>This period</span><output></output></div>
      <div class="two1">${share('Top agents', [['Syllabus assistant', 46], ['Research assistant', 27], ['Survey analyst', 18], ['Other', 9]])}${share('Responses by model', [['Claude Opus 5.6', 52], ['Claude Sonnet 5.6', 31], ['Qwen 3.6', 17]])}</div>`;
  };
  draw();
  const say = (e) => { const b = e.target.closest('[data-v]'); if (b) qs('.key1 output').textContent = b.dataset.v; };
  main.onclick = (e) => { const t = pressTab(e); if (t) { when = t; draw(); qs(`[data-tab="${t}"]`).focus(); } say(e); };
  qs('#res').onpointerover = say; qs('#res').addEventListener('focusin', say);
}
