const SET = { enter: true, whileBusy: 'Steer', drafts: true, paste: true, notifyTab: true, titleTab: true, latex: true, mymd: true, autoscroll: true, at: true, slash: true, plus: true, memory: true, stt: true, tts: true, rail: true, lia: true };
const DEFAULTS = { ...SET };

const PARAMS = [['in', 'Temperature', 'temp', 'Model default'], ['in', 'Longest answer, in tokens', 'max', 'Model default'], ['adv', 'All settings of this model', [
  ['in', 'Name shown in the chat', 'label'], ['in', 'Top P', 'topp', 'Model default'], ['in', 'Top K', 'topk', 'Model default'], ['in', 'Frequency penalty', 'freq', '0'], ['in', 'Presence penalty', 'pres', '0'], ['in', 'Texts that end the answer', 'stop', 'Separate with commas'],
  ['in', 'Context limit, in tokens', 'ctx', 'Model default'], ['in', 'File limit, in tokens', 'filectx', 'Model default'], ['in', 'Thinking limit, in tokens', 'budget', 'Set by the level'], ['sel', 'Length of the answer', 'verb', ['Model default', 'Short', 'Medium', 'Long']], ['sel', 'Summary of the thinking', 'summ', ['Automatic', 'Short', 'Detailed', 'Off']],
  ['sel', 'Detail of pictures', 'detail', ['Automatic', 'Low', 'High']], ['sw', 'Send files again with every message', 'resend'], ['sw', 'Reuse the beginning of the chat to save cost', 'cache'], ['sw', 'Use the Responses API', 'resp'], ['sw', 'Show the answer only when it is complete', 'nostream'], ['sel', 'Region', 'region', ['Set by the administrator', 'Europe', 'United States']], ['sw', 'Google Search built into the model', 'ground'], ['sw', 'Read addresses in the message', 'urlctx']]]];
const note = (t) => () => toast(t), later = note('Not part of this mockup');
const ask1 = (title, text, yes, t) => () => confirm(title, text, yes, note(t));
const G = 'General', C = 'Chat', V = 'Voice', M = 'Memory', D = 'Data controls', K = 'Account';

const LANGS = ['Automatic', 'English', '中文', '繁體中文', 'العربية', 'Босански', 'Dansk', 'Deutsch', 'Ελληνικά', 'Español', 'Català', 'Eesti keel', 'فارسی', 'Français', 'עברית', 'हिन्दी', 'Magyar', 'Հայերեն', 'Íslenska', 'Italiano', 'Norsk Bokmål', 'Norsk Nynorsk', 'Polski', 'Português Brasileiro', 'Português', 'Русский', 'Slovenčina', '日本語', 'ქართული', 'Čeština', 'Svenska', 'தமிழ்', '한국어', 'Lietuvių', 'Latviski', 'मराठी', 'Tiếng Việt', 'ไทย', 'Türkçe', 'Uyƣur tili', 'Nederlands', 'Indonesia', 'Suomi', 'Slovenščina', 'བོད་སྐད་', 'Українська'];
const OPTIONS = [
  'Appearance',
  ['theme', 'Theme', G, 'top', ['sel', 'Theme', 'theme', ['System', 'Light', 'Dark']], 'dark light colour appearance'],
  ['language', 'Language', G, 'top', ['sel', 'Language', 'lang', LANGS, 'Menus and buttons'], 'translation'],
  ['fontSize', 'Message Font Size', G, 'top', ['sel', 'Text size', 'font', ['Medium', 'Extra small', 'Small', 'Large', 'Extra large'], 'Messages in the chat'], 'font zoom'],
  'Messages',
  ['enterToSend', 'Press Enter to send messages', G, 'top', ['sw', 'Enter sends the message', 'enter', 'Off: Enter starts a new line'], 'return newline'],
  ['replyNotifications', 'Notify me when a reply arrives', G, 'top', ['sw', 'Tell me when an answer is ready', 'notify'], 'notifications desktop'],
  'Display',
  ['contrast', 'High contrast', G, 'more', ['sw', 'Stronger contrast', 'contrast'], 'high contrast theme accessibility'],
  ['maximizeChatSpace', 'Maximize chat space', G, 'more', ['sw', 'Chats use the whole width', 'wide'], 'wide'],
  ['uiScale', 'UI scale', G, 'more', ['sel', 'Size of buttons and menus', 'scale', ['100%', '90%', '110%', '125%']], 'zoom interface'],
  ['clockFormat', 'Clock Format', G, 'more', ['sel', 'Clock', 'clock', ['System', '24 hours', '12 hours']], 'time am pm'],
  ['weekStart', 'Week Starts On', G, 'more', ['sel', 'First day of the week', 'week', ['System', 'Monday', 'Sunday']], 'calendar'],
  ['showLia', 'Show Lia on the Welcome Screen', G, 'more', ['sw', 'Show the mascot in a new chat', 'lia'], 'lia'],
  'Alerts and browser window',
  ['replyNotificationSound', 'Play a sound for new replies', G, 'more', ['sw', 'Play a sound when an answer is ready', 'sound'], 'notifications'],
  ['unseenTabBadge', 'Show unread count in the tab title', G, 'more', ['sw', 'Number of new answers in the browser tab', 'notifyTab'], 'unread badge notifications'],
  ['chatTitleInTab', 'Display chat title in tab', G, 'more', ['sw', 'Name of the chat in the browser tab', 'titleTab', 'Turn off if others see your screen'], 'title'],
  ['sessionRailAutoOpen', 'Open the session rail when work starts', G, 'more', ['sw', 'Open the side panel when a long task starts', 'rail'], 'session rail subagents background'],
  'Messages',
  ['showThinking', 'Open Thinking Dropdowns by Default', C, 'top', ['sw', 'Show the thinking without a click', 'thoughts'], 'reasoning thoughts'],
  ['duringRunDefaultAction', 'While generating, Enter will', C, 'more', ['sel', 'Sending during an answer', 'whileBusy', ['Steer', 'Queue', 'Interrupt'], 'Guide the answer, wait for it or stop it'], 'enter generating'],
  ['pasteLongTextAsFile', 'Paste long text as a file', C, 'top', ['sw', 'Long pasted text becomes a file', 'paste'], 'clipboard attachment'],
  'Writing',
  ['saveDrafts', 'Save drafts locally', C, 'more', ['sw', 'Keep unsent messages in this browser', 'drafts'], 'draft'],
  ['atCommand', 'Toggle command "@" for switching endpoints, models, presets, etc.', C, 'more', ['sw', '“@” opens the list of models and agents', 'at'], 'command endpoints presets'],
  ['slashCommand', 'Toggle command "/" for selecting a prompt via keyboard', C, 'more', ['sw', '“/” opens the list of prompts', 'slash'], 'command'],
  ['plusCommand', 'Toggle command "+" for adding a multi-response setting', C, 'more', ['sw', '“+” adds a second model', 'plus'], 'command multi response compare'],
  ['autoSendPrompts', 'Send prompts immediately when selected', C, 'more', ['sw', 'Send a saved prompt as soon as I choose it', 'autosend'], ''],
  'Reading',
  ['autoScroll', 'Auto-Scroll to latest message on chat open', C, 'more', ['sw', 'Open chats at the newest message', 'autoscroll'], 'scroll'],
  ['latexParsing', 'Parsing LaTeX in messages (may affect performance)', C, 'more', ['sw', 'Show math formulas', 'latex', 'Turn off if prices with $ look wrong'], 'latex equations'],
  ['copyRichText', 'Copy messages as rich text', C, 'more', ['sw', 'Keep formatting when I copy', 'rich', 'For Word, Outlook and similar'], 'rich html markdown clipboard'],
  ['autoExpandTools', 'Auto-expand tool details', C, 'more', ['sw', 'Show what tools did without a click', 'tooldet'], 'expand details'],
  ['enableUserMsgMarkdown', 'Render user messages as markdown', C, 'more', ['sw', 'Format my own messages', 'mymd'], 'markdown'],
  'Copies and versions',
  ['forkSettings', 'Use default fork option', C, 'more', ['sel', 'What a copied chat contains', 'fork', ['Ask me every time', 'Only the messages I see', 'Also other versions of them', 'Everything']], 'fork branch'],
  ['alwaysMakeProd', 'Always make new prompt versions production', C, 'more', ['sw', 'Use new versions of my prompts at once', 'prod'], 'production'],
  'Dictation',
  ['speechToText', 'Speech to Text', V, 'top', ['sw', 'Speak instead of typing', 'stt'], 'speech to text stt microphone'],
  ['languageSTT', 'Speech-to-text language', V, 'top', ['sel', 'Language I speak', 'sttLang', LANGS], 'dictation stt'],
  'Reading aloud',
  ['textToSpeech', 'Text to Speech', V, 'top', ['sw', 'Read answers aloud when I ask', 'tts'], 'text to speech tts'],
  ['voice', 'Voice', V, 'top', ['sel', 'Voice', 'voice', ['Default', 'Calm', 'Clear']], 'tts'],
  'More about dictation',
  ['autoSendText', 'Auto send text', V, 'more', ['sel', 'Send after I stop speaking', 'autotext', ['Never', 'After 3 seconds', 'After 5 seconds', 'After 10 seconds']], 'auto send'],
  ['engineSTT', 'Speech-to-text engine', V, 'more', ['sel', 'Who turns speech into text', 'sttEngine', ['This browser', 'The server']], 'engine external'],
  ['autoTranscribeAudio', 'Auto transcribe audio', V, 'more', ['sw', 'Notice by itself when I stop speaking', 'autostt'], 'transcribe'],
  ['decibelValue', 'Decibel threshold', V, 'more', ['sel', 'My surroundings', 'db', ['Normal', 'Quiet', 'Noisy']], 'decibel microphone noise'],
  'More about reading aloud',
  ['automaticPlayback', 'Autoplay Latest Message', V, 'more', ['sw', 'Read every new answer aloud', 'autoplay'], 'autoplay'],
  ['playbackRate', 'Playback rate', V, 'more', ['sel', 'Speed', 'rate', ['Normal', 'Slower', 'Faster', 'Fastest']], 'playback rate'],
  ['engineTTS', 'Text-to-speech engine', V, 'more', ['sel', 'Who reads aloud', 'ttsEngine', ['This browser', 'The server']], 'engine external'],
  ['cloudBrowserVoices', 'Use cloud-based voices', V, 'more', ['sw', 'Also show voices that need the internet', 'cloud'], 'cloud'],
  ['deleteCache', 'Delete cache', V, 'more', ['btn', 'Saved readings on this device', 'Delete', note('Saved readings deleted')], 'cache tts'],
  'Memory',
  ['referenceSavedMemories', 'Reference saved memories', M, 'top', ['sw', 'Remember things about me', 'memory', 'Used in new chats'], 'personalization'],
  'What it remembers',
  ['savedMemories', 'Memories', M, 'top', ['many', 'What it remembers', () => facts()], 'instructions personalization saved'],
  'Chats and files',
  ['manageFiles', 'Manage files', D, 'top', ['btn', 'My files', 'Open', () => { closeAll(); location.hash = 'files'; }], 'uploads storage'],
  ['sharedLinks', 'Shared chats', D, 'top', ['btn', 'Links I shared', 'Open', () => dialog('Links I shared', CHATS.filter((c) => c.link).map((c) => `<div class="ln"><span class="gap trunc">${esc(c.n)}</span></div>`).join('') || '<p class="muted">You have not shared any chat yet.</p>', '<button class="btn" data-x>Close</button>')], 'shared links'],
  ['archivedChats', 'Archived chats', D, 'top', ['btn', 'Archived chats', 'Open', () => archive()], 'restore history'],
  'Privacy',
  ['defaultTemporaryChat', 'Temporary Chat by default', D, 'top', ['sw', 'Do not save new chats', 'temp', 'Every new chat is temporary'], 'temporary privacy history'],
  ['clearChats', 'Delete all chats', D, 'top', ['btn', 'Delete all chats', '<span class="bad">Delete</span>', ask1('Delete all chats?', 'You cannot undo this.', 'Delete', 'This mockup keeps its sample chats')], 'clear history'],
  'More about chats',
  ['importConversations', 'Import conversations', D, 'more', ['btn', 'Bring chats from another app', 'Choose a file', () => pickFiles(() => toast('Import started')), 'ChatGPT, Claude and others'], 'import'],
  ['archiveAllChats', 'Archive all chats', D, 'more', ['btn', 'Archive all chats', 'Archive', ask1('Archive all chats?', 'You find them later under Archived chats.', 'Archive', 'All chats would be archived')], 'bulk'],
  ['analyticsConsent', 'Allow analytics', D, 'more', ['sw', 'Allow usage statistics', 'analytics'], 'analytics cookies tracking privacy'],
  'Keys',
  ['providerApiKeys', 'Provider API keys', D, 'more', ['btn', 'My keys for AI models', 'Add', later], 'api provider openai'],
  ['revokeKeys', 'Revoke all provider API keys', D, 'more', ['btn', 'Remove all my keys', 'Remove', ask1('Remove all keys?', 'Models that need your own key stop working.', 'Remove', 'Keys removed')], 'revoke api'],
  ['agentApiKeys', 'Agent API keys', D, 'more', ['btn', 'Keys to use my agents in other programs', 'Create', later], 'api remote'],
  'Running code',
  ['defaultStatefulWorkspace', 'Default stateful workspace', D, 'more', ['sw', 'New agents keep their files between chats', 'stateful'], 'stateful workspace sandbox'],
  ['codeEnvironments', 'Code environments', D, 'more', ['btn', 'My own machines for code', 'Manage', later], 'environment vm sandbox'],
  'You',
  ['avatar', 'Avatar', K, 'top', ['btn', 'Profile', 'Change', (b, again) => formDialog('Profile', [['in', 'Name', 'name'], ['btn', 'Picture', 'Choose', () => pickFiles(() => toast('Picture changed'))]], ME, 'Save', (v) => { if (!v.name.trim()) return false; setTimeout(() => { again(); toast('Saved'); }); }), () => ME.name], 'picture photo'],
  ['displayName', 'Display name', K, 'with', ['btn', 'Profile'], 'name', 'avatar'],
  ['changeEmail', 'Email address', K, 'top', ['btn', 'E-mail', 'Change', () => formDialog('E-mail', [['in', 'New e-mail', 'mail']], {}, 'Continue', note('A message with a code was sent')), 'sample@example.com'], 'email address'],
  ['twoFactor', 'Two-factor authentication', K, 'top', ['btn', 'Two-step sign-in', 'Turn on', later, 'A code from your phone'], 'two factor 2fa security password'],
  'Accounts and usage',
  ['integrations', 'Integrations', K, 'top', ['btn', 'Connected accounts', 'Open', () => linked(), 'GitHub, Slack, Discord and others'], 'integrations github linear slack discord webhook langfuse background sign-in'],
  ['tokenCredits', 'Token balance', K, 'top', ['btn', 'Usage', 'Details', () => dialog('Usage', '<dl><dt>Used</dt><dd>318K tokens</dd><dt>Left</dt><dd>182K tokens</dd></dl><p class="muted">New tokens arrive on 1 January.</p>', '<button class="btn" data-x>Close</button>'), '182K tokens left'], 'credits balance limit'],
  ['deleteAccount', 'Delete account', K, 'top', ['btn', 'Delete the account', '<span class="bad">Delete</span>', ask1('Delete the account?', 'Your chats, files and agents are removed. You cannot undo this.', 'Delete', 'This is only a mockup')], 'remove'],
  'Signing in',
  ['passkeys', 'Passkeys', K, 'more', ['btn', 'Sign in without a password', 'Add', later, 'Passkeys'], 'webauthn security key'],
  ['backupCodes', 'Backup codes', K, 'more', ['btn', 'Codes in case I lose my phone', 'Create', later], 'backup 2fa'],
  'Other',
  ['autoRefill', 'Auto-refill', K, 'more', ['btn', 'When new tokens arrive', 'Details', note('500K tokens on the first day of each month')], 'refill balance'],
  ['about', 'About', K, 'more', ['btn', 'Version and technical details', 'Open', later], 'about build diagnostics'],
];
const ACCOUNTS = [...[['GitHub', 'Code changes and events'], ['Linear', 'Events'], ['Slack', 'Chat with agents'], ['Discord', 'Chat with agents'], ['Webhooks', 'Events from other apps']].map(([n, t]) => ['btn', n, 'Connect', note(n + ' opens its own sign-in page'), t]), ['btn', 'Work while I am away', 'Set up', later, 'Agents can use my account in the background'], ['btn', 'Langfuse', 'Connect', later, 'Sends traces for analysis']];
const linked = () => formDialog('Connected accounts', [['p', 'Accounts for events, code changes and channels. Tools for the chat are under Plugins.'], ...ACCOUNTS], {}, '', undefined, 'big1');
const ME = { name: 'Sample account' };
const MEMORIES = ['Teaches statistics to first-year students', 'Prefers short answers'];
const fact = (title, x, main, put, again) => formDialog(title, [['in', 'Fact or wish', 'x', 'For example: answer briefly']], { x }, main, (v) => { if (!v.x?.trim()) return false; put(v.x.trim()); again(); });
const facts = () => [...MEMORIES.map((m, i) => ['btn', esc(m), 'Change', (b, again) => openMenu(b, [{ n: 'Change', i: 'pencil', run: () => fact('Change', m, 'Save', (x) => { MEMORIES[i] = x; }, again) }, { n: 'Remove', i: 'trash-2', run: () => { MEMORIES.splice(i, 1); again(); } }]), '', 'menu']), ['btn', MEMORIES.length ? 'Something else' : 'Nothing yet', 'Add', (b, again) => fact('Remember this', '', 'Add', (x) => MEMORIES.push(x), again)]];

const ICON = { [G]: 'settings', [C]: 'message-square', [V]: 'mic', [M]: 'brain', [D]: 'database', [K]: 'user' }, GROUPS = Object.keys(ICON), THEMES = [['System', 'monitor'], ['Light', 'sun'], ['Dark', 'moon']];

const LEAD = { [G]: 'Look, language and sending', [C]: 'How you write and read', [V]: 'Dictation and reading aloud', [M]: 'What the chat knows about you', [D]: 'Your chats, files and keys', [K]: 'Profile, security and usage' };
const isChanged = ([t, , k, a]) => (t === 'sw' ? !!SET[k] !== !!DEFAULTS[k] : t === 'sel' && (SET[k] ?? a[0]) !== a[0]);
const closeAll = () => document.querySelectorAll('dialog').forEach((d) => d.close());
const theme = (t = '') => { root.classList.toggle('dark', /dark/i.test(t) || (!/light/i.test(t) && matchMedia('(prefers-color-scheme:dark)').matches)); };

function sections(g, place) {
  const out = []; let title = '';
  for (const o of OPTIONS) { if (typeof o === 'string') { title = o; continue; } if (o[2] !== g || o[3] !== place) continue; if (out.at(-1)?.[0] !== title) out.push([title, []]); out.at(-1)[1].push(o); }
  return out;
}
const hidden = (g) => sections(g, 'more').flatMap((s) => s[1]), changedIn = (g) => hidden(g).filter((o) => isChanged(o[4])).length;
const moreText = (g) => `Show ${hidden(g).length} more${changedIn(g) ? `, ${changedIn(g)} changed` : ''}`;
function settings(tab) {
  if (tab === 'Integrations') { const s = settings(K); linked(); return s; }
  const phone = isPhone(), GL = phone ? [[K], [G, C, V, M, D]] : [[G, C, V, M, D, K]];
  const item = (n) => `<button type="button" class="sgr" data-s="${n}">${phone && n === K ? `<span class="face">SA</span><span class="tx">${esc(ME.name)}<small>sample@example.com</small></span>` : `${ic(ICON[n])}<span class="tx">${n}</span>`}<span class="val"></span>${phone ? ic('chevron-right', 's') : ''}</button>`;
  const d = dialog('Settings', `<div class="sside">${phone ? '<h2 class="pt" tabindex="-1">Settings</h2>' : ''}<label class="find">${ic('search', 's')}<input placeholder="Search" aria-label="Search settings"></label><nav class="glist" aria-label="Groups">${GL.map((l) => `<div class="scard">${l.map(item).join('')}</div>`).join('')}</nav><div class="res" hidden></div></div><div class="spane"></div>`, '', 'sett');
  const side = qs('.sside', d), pane = qs('.spane', d), list = qs('.glist', d), res = qs('.res', d), find = qs('.find input', d), h = qs('.dh h2', d);
  const back = Object.assign(document.createElement('button'), { type: 'button', className: 'ib sback', innerHTML: ic('chevron-left'), onclick: () => { const g = at; go(null); qs(`[data-s="${g}"]`, list)?.focus({ preventScroll: true }); } }); back.setAttribute('aria-label', 'Back'); h.before(back);
  let at, draws, place; const open = new Set();
  const counts = () => { if (phone) for (const b of list.querySelectorAll('[data-s]')) qs('.val', b).textContent = changedIn(b.dataset.s) ? `${changedIn(b.dataset.s)} changed` : ''; const m = qs('.showm span', pane); if (m && !open.has(at)) m.textContent = moreText(at); };
  const changed = (k) => { if (k === 'font') root.style.setProperty('--msg', { 'Extra small': '13px', Small: '14px', Large: '18px', 'Extra large': '20px' }[SET.font] ?? '16px'); if (k === 'scale') root.style.setProperty('--ui', parseInt(SET.scale) / 100); if (k === 'wide') root.classList.toggle('wide1', SET.wide); if (k === 'contrast') root.classList.toggle('contrast', SET.contrast); counts(); };
  const themeRow = () => `<div class="set"><span>Theme</span><span class="seg3" role="radiogroup" aria-label="Theme">${THEMES.map(([n, i]) => `<button type="button" role="radio" data-theme="${n}" aria-label="${n}" title="${n}" aria-checked="${(SET.theme ?? 'System') === n}" tabindex="${(SET.theme ?? 'System') === n ? 0 : -1}">${ic(i, 's')}</button>`).join('')}</span></div>`;
  const rows = (o) => { const r = o[4]; return r[0] === 'many' ? r[2]() : r[2] === 'theme' ? [['html', themeRow()]] : [r]; };
  function card(title, options) {
    const s = document.createElement('section'); s.innerHTML = `<h3>${title}</h3><div class="scard form"></div>`; const box = s.lastChild;
    draws.push(form(box, () => options.flatMap(rows), SET, changed));
    let n = 0; for (const o of options) { const i = n; n += rows(o).length; place.set(o[0], () => qs(`[data-f="${i}"]`, box) ?? qs('[aria-checked=true]', box)); }
    return s;
  }
  function draw(g) {
    at = g; draws = []; place = new Map(); pane.replaceChildren(...sections(g, 'top').map(([t, l]) => card(t, l))); if (phone) pane.insertAdjacentHTML('afterbegin', `<h2 class="pt" tabindex="-1">${g}</h2><p class="pl">${LEAD[g]}</p>`); const more = sections(g, 'more');
    if (more.length) {
      const fold = Object.assign(document.createElement('div'), { className: 'fold' }), b = Object.assign(document.createElement('button'), { type: 'button', className: 'showm', innerHTML: `<span></span>${ic('chevron-down', 's')}` });
      fold.append(document.createElement('div')); fold.firstChild.append(...more.map(([t, l]) => card(t, l)));
      const put = (v) => { open[v ? 'add' : 'delete'](g); fold.classList.toggle('open', v); fold.firstChild.inert = !v; b.setAttribute('aria-expanded', v); qs('span', b).textContent = v ? 'Show less' : moreText(g); };
      b.onclick = () => put(!open.has(g)); put(open.has(g)); pane.append(b, fold); 
    }
    pane.scrollTop = 0;
  }
  
  function go(g) {
    clear(); if (g) draw(g); d.classList.toggle('sub1', !!g); if (phone) { side.inert = !!g; pane.inert = !g; }
    list.querySelectorAll('[data-s]').forEach((b) => (b.dataset.s === g && !phone ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); counts();
  }
  const clear = () => { find.value = ''; res.hidden = true; list.hidden = false; pane.classList.remove('off'); };
  
  function jump(id) { const f = OPTIONS.find((x) => x[0] === id), o = f[3] === 'with' ? OPTIONS.find((x) => x[0] === f[6]) : f; id = o[0]; if (o[3] === 'more') open.add(o[2]); go(o[2]); const el = place.get(id)(), row = el.closest('.set') ?? el; row.classList.add('hit'); setTimeout(() => { row.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }, phone ? 340 : 0); }
  find.oninput = () => {
    const words = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return clear();
    const hits = OPTIONS.filter((o) => Array.isArray(o) && words.every((w) => [o[4][1], o[1], o[5], ...(o[4][0] === 'sel' ? o[4][3] : [])].join(' ').toLowerCase().includes(w)));
    list.hidden = true; res.hidden = false; res.innerHTML = hits.length ? `<div class="scard">${hits.map((o) => `<button type="button" class="sgr" data-at="${o[0]}"><span class="tx">${o[4][1]}<small>${o[2]}</small></span></button>`).join('')}</div>` : '<p class="muted">Nothing found</p>';
    announce(`${hits.length} found`);
  };
  find.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); qs('[data-at]', res)?.click(); } if (e.key === 'Escape' && find.value) { e.preventDefault(); clear(); } };
  d.addEventListener('click', (e) => {
    
    const row = e.target.closest('.spane .set'); if (row && !e.target.closest('button')) return qs('[aria-haspopup=listbox]', row)?.click();
    const b = e.target.closest('[data-s],[data-at],[data-theme]'); if (!b) return;
    if (b.dataset.s) { go(b.dataset.s); if (phone) qs('.pt', pane).focus({ preventScroll: true }); }
    if (b.dataset.at) jump(b.dataset.at);
    if (b.dataset.theme) { SET.theme = b.dataset.theme; theme(SET.theme); draws[0](); qs('[data-theme][aria-checked=true]', pane).focus(); }
  });
  d.addEventListener('keydown', (e) => { const i = [...(e.target.closest('.seg3')?.children ?? [])].indexOf(e.target), s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (i >= 0 && s) { e.preventDefault(); e.target.parentElement.children[(i + s + 3) % 3].click(); } });
  if (!phone || GROUPS.includes(tab)) go(GROUPS.includes(tab) ? tab : G); else go(null);
  (phone ? qs(d.classList.contains('sub1') ? '.spane .pt' : '.sside .pt', d) : qs('[aria-current]', list)).focus({ preventScroll: true });
  return { d, find, go, jump };
}
function archive() {
  const d = dialog('Archived chats', '<div class="form"></div>', '<button class="btn" data-x>Close</button>'); let draw;
  draw = form(qs('.form', d), () => { const l = CHATS.filter((c) => c.archived); return l.length ? l.map((c) => ['btn', esc(c.n), 'Restore', () => { c.archived = false; drawSide(); draw(); }]) : [['p', 'No archived chats.']]; }, {});
}
