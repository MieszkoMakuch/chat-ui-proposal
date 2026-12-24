const Approve = (() => {
  
  const V = { create: ['Creating', 'Created', 'write'], add: ['Adding', 'Added', 'write'], update: ['Updating', 'Updated', 'write'], edit: ['Editing', 'Edited', 'write'], write: ['Writing', 'Wrote', 'write'], send: ['Sending', 'Sent', 'write'], post: ['Posting', 'Posted', 'write'], share: ['Sharing', 'Shared', 'write'], move: ['Moving', 'Moved', 'write'], merge: ['Merging', 'Merged', 'write'], close: ['Closing', 'Closed', 'write'], delete: ['Deleting', 'Deleted', 'delete'], remove: ['Removing', 'Removed', 'delete'], search: ['Searching', 'Searched', 'read'], list: ['Listing', 'Listed', 'read'], get: ['Getting', 'Got', 'read'], read: ['Reading', 'Read', 'read'] };
  const cap = (s) => s[0].toUpperCase() + s.slice(1), some = (o) => (/s$/.test(o) || !o ? o : `${/^[aeiou]/.test(o) ? 'an' : 'a'} ${o}`), many = (o) => (/s$/.test(o) ? o : /y$/.test(o) ? o.slice(0, -1) + 'ies' : o + 's');
  
  function words(name, service, n = 1) {
    const [v, ...rest] = name.toLowerCase().split(/[_-]/), o = rest.join(' '), t = V[v], what = n > 1 ? `${n} ${many(o)}` : some(o);
    return t && o ? { ask: `${cap(v)} ${what} in ${service}?`, doing: `${t[0]} ${what} in ${service}`, did: `${t[1]} ${what} in ${service}`, kind: t[2] } : { ask: `Use ${name} in ${service}?`, doing: `Using ${name} in ${service}`, did: `Used ${name} in ${service}`, kind: 'write' };
  }
  const FIRST = ['to', 'recipient', 'recipients', 'channel', 'repository', 'repo', 'path', 'file', 'title', 'subject', 'name', 'query', 'date', 'amount'], LONG = 90;
  const plain = (v) => (Array.isArray(v) ? v.map(plain).join(', ') : typeof v === 'object' && v ? JSON.stringify(v) : String(v));
  
  function values(args) {
    const a = { ...args }; if (a.owner && a.repo) { a.repo = `${a.owner}/${a.repo}`; delete a.owner; }
    const rank = ([k]) => { const i = FIRST.indexOf(k); return i < 0 ? 99 : i; }, all = Object.entries(a).sort((x, y) => rank(x) - rank(y)), top = all.slice(0, 3);
    return { rows: top.map(([k, v]) => { const t = plain(v); return [k === 'repo' ? 'Repository' : cap(k.replace(/_/g, ' ')), t.length > LONG ? t.slice(0, LONG).trim() + '…' : t]; }), more: all.length - top.length, name: plain(a.title ?? a.subject ?? a.name ?? a.path ?? top[0]?.[1] ?? '') };
  }
  const say = (a, all) => (all.length === 1 || all.every((x) => x.name === all[0].name) ? words(all[0].name, a.service, all.length) : { ask: `Allow ${all.length} actions in ${a.service}?`, doing: `Working in ${a.service}`, did: `Did ${all.length} actions in ${a.service}`, kind: all.some((x) => words(x.name, '').kind === 'delete') ? 'delete' : 'write' });
  let n = 0;
  function mount(box, a, done) {
    const s = (a.ui ??= { on: a.calls.map(() => true), open: new Set(), edit: null, reply: null }), batch = a.calls.length > 1, id = 'ap' + ++n, w = say(a, a.calls), always = a.calls.every((c) => c.always);
    const json = (c) => JSON.stringify(c.args, null, 2);
    const send = (f) => done(a.calls.map((c, i) => ({ call: c, ...f(c, i) })));
    const allow = (scope) => send((c, i) => (s.on[i] ? { decision: 'approve', ...(scope && { scope: 'session' }) } : { decision: 'reject' }));
    function details(c, i) { const v = values(c.args); return `<button type="button" class="apd" data-d="${i}" aria-expanded="${s.open.has(i)}" aria-label="Details${batch ? ': ' + esc(v.name) : ''}">Details${v.more && !batch ? `<span>${v.more} more</span>` : ''}${ic('chevron-right', 's')}</button>`; }
    const code = (c, i) => (s.open.has(i) ? `<pre class="apj m-new" tabindex="0" aria-label="Full request">${esc(c.name)}\n${esc(json(c))}</pre>` : '');
    const claim = (c) => (c.intent ? `<p class="aps">${esc(a.by)} says: “${esc(c.intent)}”</p>` : '');
    const dl = (c) => `<dl>${values(c.args).rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    function draw(focus) {
      const c = a.calls[0], on = s.on.filter(Boolean).length, off = a.calls.length - on;
      const mid = s.edit != null ? `<label class="apl">Request<textarea class="inp" data-t="edit" rows="${Math.min(14, s.edit.split('\n').length + 1)}" spellcheck="false" aria-describedby="${id}e">${esc(s.edit)}</textarea></label><p id="${id}e" class="aps" role="status"></p>`
        : s.reply != null ? `<label class="apl">Your answer. The action will not run.<textarea class="inp" data-t="reply" rows="2">${esc(s.reply)}</textarea></label>`
        : batch ? `<ul>${a.calls.map((x, i) => `<li><label><input type="checkbox" data-c="${i}" ${s.on[i] ? 'checked' : ''}><span>${esc(values(x.args).name)}</span></label>${details(x, i)}${claim(x)}${code(x, i)}</li>`).join('')}</ul>`
        : `${dl(c)}${claim(c)}${details(c, 0)}${code(c, 0)}`;
      const label = s.edit != null ? 'Allow with changes' : s.reply != null ? 'Send answer' : !batch ? 'Allow' : off ? `Allow ${on}, deny ${off}` : `Allow all (${on})`;
      const caret = always && w.kind !== 'delete' && s.edit == null && s.reply == null && on;
      const back = s.edit != null || s.reply != null;
      box.className = 'apr'; box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', id);
      box.innerHTML = `${ic(a.mark)}<div class="tx"><h3 id="${id}">${esc(w.ask)}</h3>${mid}</div><div class="apb">${back ? '<button type="button" class="btn" data-a="back">Back</button>' : `<button type="button" class="ib" data-a="more" aria-haspopup="menu" aria-label="Other answers">${ic('ellipsis')}</button><button type="button" class="btn" data-a="deny">${batch ? 'Deny all' : 'Deny'}</button>`}<span class="${caret ? 'split' : ''}"><button type="button" class="btn go" data-a="go" ${on || back ? '' : 'disabled'}>${label}</button>${caret ? `<button type="button" class="btn go" data-a="scope" aria-haspopup="menu" aria-label="Allow for longer">${ic('chevron-down', 's')}</button>` : ''}</span></div>`;
      if (focus) qs(focus, box)?.focus();
    }
    box.onclick = (e) => {
      const d = e.target.closest('[data-d]'), b = e.target.closest('[data-a]');
      if (d) { const i = +d.dataset.d; s.open.has(i) ? s.open.delete(i) : s.open.add(i); Motion.flip(box, () => draw(`[data-d="${i}"]`)); return; }
      if (!b) return;
      ({
        go: () => {
          if (s.reply != null) { if (s.reply.trim()) send(() => ({ decision: 'respond', responseText: s.reply.trim() })); else qs('textarea', box).focus(); return; }
          if (s.edit != null) { let v; try { v = JSON.parse(s.edit); } catch {  } if (!v || typeof v !== 'object' || Array.isArray(v)) { qs('[role=status]', box).textContent = 'This is not valid JSON, so nothing was sent.'; qs('textarea', box).setAttribute('aria-invalid', 'true'); qs('textarea', box).focus(); return; } a.calls[0].args = v; return send(() => ({ decision: 'edit', editedArguments: v })); }
          allow();
        },
        deny: () => send(() => ({ decision: 'reject' })), back: () => { s.edit = s.reply = null; Motion.flip(box, () => draw('[data-a=go]')); },
        scope: () => openMenu(b, [{ n: 'Allow for this chat', i: 'check', hint: '', run: () => allow(true) }, { p: `${[...new Set(a.calls.map((c) => c.name))].join(', ')} in ${a.service} will not ask again in this chat.` }]),
        more: () => openMenu(b, [...(batch ? [] : [{ n: 'Edit the request', i: 'pencil', run: () => { s.edit = json(a.calls[0]); Motion.flip(box, () => draw('textarea')); } }]), { n: 'Reply instead', i: 'message-circle', run: () => { s.reply = ''; Motion.flip(box, () => draw('textarea')); } }, ...(always && w.kind === 'delete' ? ['hr', { n: 'Allow for this chat', i: 'check', run: () => allow(true) }] : [])]),
      })[b.dataset.a]();
    };
    box.onchange = (e) => { if (e.target.dataset.c) { s.on[e.target.dataset.c] = e.target.checked; draw(`[data-c="${e.target.dataset.c}"]`); } };
    box.oninput = (e) => { const t = e.target.dataset.t; if (t) s[t] = e.target.value; };
    draw();
  }
  return { mount, words, values, say };
})();
