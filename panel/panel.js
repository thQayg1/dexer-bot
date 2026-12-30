/* Panel: logowanie przez Discord. Token zostaje w tej karcie przeglądarki i trafia tylko do discord.com oraz do API DeXera (data-api), które go sprawdza. */
{
  const { client, invite, api } = document.body.dataset;
  const asked = new URLSearchParams(location.search).get('l');
  if (Object.hasOwn(PANEL_TEXT, asked ?? '')) localStorage.lang = asked;
  const lang = [localStorage.lang, ...navigator.languages.map((x) => x.slice(0, 2))].find((x) => Object.hasOwn(PANEL_TEXT, x ?? '')) ?? 'en';
  const T = PANEL_TEXT[lang];
  const app = document.getElementById('app');
  // Nazwy serwerów to cudzy tekst: wszystko idzie przez textContent, nigdy jako HTML.
  const el = (tag, cls, text, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; n.append(...kids); return n; };
  const btn = (text, cls, f) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
  const when = (d, opts = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) => new Date(d).toLocaleString(lang, opts);
  document.documentElement.lang = lang;
  T.foot.forEach((x, n) => { document.querySelector('body > footer').children[n].textContent = x; });
  for (const a of document.querySelectorAll('.langs a')) if (a.lang === lang) a.setAttribute('aria-current', 'true');

  const login = () => {
    const state = crypto.randomUUID();
    sessionStorage.state = state;
    location.href = `https://discord.com/oauth2/authorize?${new URLSearchParams({ client_id: client, response_type: 'token', redirect_uri: location.origin + location.pathname, scope: 'identify guilds', state })}`;
  };
  const welcome = (msg) => app.replaceChildren(el('h1', '', T.h), ...(msg ? [el('p', 'msg', msg)] : []), el('p', '', T.intro), el('div', 'go', '', btn(T.login, 'btn', login)), el('small', '', T.safe));
  const logout = async () => {
    const token = sessionStorage.token;
    sessionStorage.clear();
    history.replaceState(null, '', location.pathname);
    welcome();
    await fetch('https://discord.com/api/v10/oauth2/token/revoke', { method: 'POST', body: new URLSearchParams({ client_id: client, token }) }).catch(() => {});
  };
  const get = async (url, body) => {
    const headers = { Authorization: `Bearer ${sessionStorage.token}`, ...(body && { 'Content-Type': 'application/json' }) };
    const r = await fetch(url, { headers, ...(body && { method: 'POST', body: JSON.stringify(body) }), signal: AbortSignal.timeout(body ? 90000 : 12000) }).catch(() => { throw new Error('offline'); });
    if (r.status === 401) { sessionStorage.clear(); throw new Error('expired'); }
    if (body && !r.ok && r.status < 500) throw new Error((await r.json().catch(() => ({}))).error ?? 'fail');
    if (!r.ok) throw new Error({ 404: 'missing', 429: 'busy' }[r.status] ?? 'offline');
    return r.json();
  };
  const manages = (g) => g.owner || (BigInt(g.permissions) & 0x28n) !== 0n; // Administrator albo Zarządzanie serwerem
  /** Najpierw API DeXera; gdy komputer z botem jest wyłączony, sama lista serwerów prosto z Discorda. */
  const load = async () => {
    if (api) try { return await get(`${api}/me`); } catch (e) { if (e.message !== 'offline') throw e; }
    const d = 'https://discord.com/api/v10/users/@me';
    const [me, all] = await Promise.all([get(d), get(`${d}/guilds`)]);
    return { name: me.global_name ?? me.username, servers: all.filter(manages).map((g) => ({ ...g, bot: null })), offline: true };
  };

  let run = 0; // odpowiedź ze starego widoku nie może nadpisać nowego
  const view = async (build) => {
    const mine = ++run;
    app.replaceChildren(el('p', 'dim', T.wait));
    let out;
    try { out = await build(); } catch (e) {
      if (mine !== run) return;
      if (e.message === 'expired') return welcome(T.expired);
      out = [el('p', 'msg', { missing: T.missing, busy: T.busy }[e.message] ?? T.fail), el('div', 'go', '', btn(T.retry, 'btn', route), home())];
    }
    if (mine === run) { app.replaceChildren(...out); scrollTo(0, 0); }
  };
  const home = () => { const a = el('a', 'link', T.back); a.href = '#'; return a; };
  const pic = (g) => {
    if (!g.icon) return el('span', 'pic', [...g.name][0] ?? '?');
    const i = el('img', 'pic'); i.alt = ''; i.src = `https://cdn.discordapp.com/icons/${g.id}/${encodeURIComponent(g.icon)}.png?size=96`; return i;
  };
  const row = (g) => {
    const a = el('a', g.bot ? 'btn' : 'btn alt', g.bot ? T.open : T.add);
    a.href = g.bot ? `#s=${g.id}` : `${invite}&guild_id=${encodeURIComponent(g.id)}&disable_guild_select=true`;
    a.setAttribute('aria-label', `${g.bot ? T.open : T.addL}: ${g.name}`);
    const name = el('span', 'name', g.name);
    if (g.bot) name.append(el('small', '', [T.plans[g.bot.plan], `${T.score} ${g.bot.score}/100`, ...(g.bot.alerts ? [T.fix(g.bot.alerts)] : [])].join(' · ')));
    return el('li', '', '', pic(g), name, a);
  };
  const group = (title, list) => (list.length ? [...(title ? [el('h2', '', title)] : []), el('ul', 'servers', '', ...list.map(row))] : []);
  const referral = (r) => {
    const b = btn(T.ref[2], 'btn alt', () => navigator.clipboard.writeText(r.code).then(() => { b.textContent = T.ref[3]; }, () => {}));
    return el('section', '', '', el('h2', '', T.ref[0]), el('p', 'dim', T.ref[1](r.days)), el('div', 'copy', '', el('code', '', r.code), b), el('p', 'note', T.ref[4](r)));
  };
  const servers = () => view(async () => {
    const d = await load();
    const list = d.servers.sort((a, b) => a.name.localeCompare(b.name)), has = list.filter((g) => g.bot), rest = list.filter((g) => !g.bot);
    return [el('h1', '', T.h), el('p', 'dim', '', `${T.hi} ${d.name} `, btn(T.out, 'link', logout)),
      ...(d.offline && api ? [el('p', 'msg info', T.offline)] : []), ...(list.length ? [] : [el('p', '', T.none)]),
      ...group(T.has, has), ...group(d.offline ? '' : T.without, rest), ...(d.referral ? [referral(d.referral)] : [])];
  });

  const ring = (score) => {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), len = 2 * Math.PI * 50;
    svg.setAttribute('viewBox', '0 0 120 120');
    for (const [color, dash] of [['#2a35b8', len], ['#ffd23f', (len * score) / 100]]) {
      const c = document.createElementNS(NS, 'circle');
      for (const [k, v] of Object.entries({ cx: 60, cy: 60, r: 50, stroke: color, 'stroke-dasharray': `${dash} ${len + 20}` })) c.setAttribute(k, v);
      if (dash) svg.append(c);
    }
    const box = el('div', 'score', '', svg, el('b', '', String(score)));
    box.setAttribute('role', 'img'); box.setAttribute('aria-label', `${T.scoreL}: ${score} ${T.of}`);
    return box;
  };
  const rows = (list) => el('dl', '', '', ...list.map(([k, v, c]) => el('div', '', '', el('dt', '', k), el('dd', c ?? '', String(v)))));
  const block = (title, ...kids) => el('section', '', '', el('h2', '', title), ...kids);
  const tone = { ok: 'ok', partial: 'warn', off: 'bad', locked: '' };
  /** Krótka informacja na dole ekranu, czytana też przez czytniki. */
  const toast = el('p', 'toast'); toast.setAttribute('role', 'status'); document.body.append(toast);
  let hide = 0;
  const say = (text, bad) => { toast.textContent = text; toast.className = `toast on${bad ? ' bad' : ''}`; clearTimeout(hide); hide = setTimeout(() => { toast.className = 'toast'; }, 5000); };
  /** Wysyła zmianę; false = nie zapisano. */
  const send = async (url, body) => {
    try { return await get(url, body); } catch (e) {
      if (e.message === 'expired') { welcome(T.expired); return null; }
      say(T.err[e.message] ?? T.notSaved, true); return null;
    }
  };
  const settings = (id, d) => {
    const box = el('section', 'set');
    const save = async (key, value) => {
      const next = await send(`${api}/servers/${id}/settings`, { key, value });
      if (next) { d.settings = next; say(T.saved); }
      draw();
      box.querySelector(`[data-k="${key}"]`)?.focus();
    };
    const toggle = (key, [name, hint], on, { locked, off } = {}) => {
      const b = btn('', 'sw', async () => {
        if (key === 'auto' && !on && !confirm(T.sureAuto)) return;
        if (on && !key.startsWith('filters') && !confirm(T.sureOff(name))) return;
        b.disabled = true;
        await save(key, !on);
      });
      b.dataset.k = key; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on)); b.setAttribute('aria-label', name); b.disabled = locked || off;
      const label = el('span', 'name', name); const small = [hint, locked ? T.locked : ''].filter(Boolean).join(' · ');
      if (small) label.append(el('small', '', small));
      return el('li', locked || off ? 'dis' : '', '', label, b);
    };
    const draw = () => {
      const s = d.settings, off = !d.admin;
      const pick = el('select'); pick.id = 'ver'; pick.dataset.k = 'verification';
      for (const v of ['off', 'button', 'captcha']) { const o = el('option', '', T.ver[1][v] + (v === 'captcha' && !s.verification.captcha ? ` (${T.locked})` : '')); o.value = v; o.selected = v === s.verification.value; o.disabled = v === 'captcha' && !s.verification.captcha; pick.append(o); }
      pick.onchange = () => { if (pick.value === 'off' && !confirm(T.sureOff(T.ver[0]))) return draw(); pick.disabled = true; save('verification', pick.value); };
      const verL = el('label', 'name', T.ver[0]); verL.htmlFor = 'ver';
      // limit osób z białej listy; brak pola = bot starszy niż strona
      const extra = [];
      if (s.trustedLimit !== undefined) {
        const lim = el('select'); lim.id = 'lim'; lim.dataset.k = 'trustedLimit'; lim.disabled = off;
        for (const n of [...new Set([2, 4, 8, s.trustedLimit || 4])].sort((a, b) => a - b)) lim.append(new Option(T.trustL[2](n), n));
        lim.append(new Option(T.trustL[3], 0)); lim.value = s.trustedLimit;
        lim.onchange = () => { if (lim.value === '0' && !confirm(T.sureOff(T.trustL[0]))) return draw(); lim.disabled = true; save('trustedLimit', Number(lim.value)); };
        const l = el('label', 'name', T.trustL[0]); l.htmlFor = 'lim'; l.append(el('small', '', T.trustL[1]));
        extra.push(el('li', off ? 'dis' : '', '', l, lim));
      }
      const opened = box.querySelector('details:not(.words)')?.open;
      const filters = el('details', '', '', el('summary', '', `${T.filters}: ${s.filters.filter((f) => f.on).length} / ${s.filters.length}`), el('ul', 'sws', '', ...s.filters.map((f) => toggle(`filters.${f.key}`, [T.flt[f.key] ?? f.key], f.on))));
      filters.open = !!opened;
      const input = el('input'); input.id = 'word'; input.maxLength = 1500; input.setAttribute('aria-label', T.wordField); input.placeholder = T.wordField; input.dataset.k = 'words.add';
      const form = el('form', 'copy', '', input, el('button', 'btn alt', T.wordAdd));
      form.onsubmit = (e) => { e.preventDefault(); if (input.value.trim()) save('words.add', input.value); };
      const words = el('details', 'words', '', el('summary', '', `${T.words}: ${s.words.length}`), s.words.length ? el('ul', 'tags', '', ...s.words.map((w) => { const x = btn('×', '', () => save('words.remove', w)); x.setAttribute('aria-label', `${T.wordDel}: ${w}`); return el('li', '', w, x); })) : el('p', 'dim', T.wordNone), form);
      words.open = !!box.querySelector('.words')?.open;
      box.replaceChildren(el('h2', '', T.set), el('p', 'dim', `${off ? `${T.needAdmin} ` : ''}${T.logged}`), el('div', 'cols', '',
        el('ul', 'sws', '', toggle('auto', T.autoL, s.auto.on, { locked: s.auto.locked, off: off && !s.auto.on }), ...s.protection.map((p) => toggle(`protection.${p.key}`, T.prot[p.key] ?? [p.key], p.on, { locked: p.locked, off })), ...extra),
        el('div', '', '', el('ul', 'sws', '', el('li', '', '', verL, pick), toggle('automod', T.amL, s.automod), ...(s.escalate !== undefined ? [toggle('escalate', T.escL, s.escalate)] : [])), filters, words, el('ul', 'sws', '', toggle('bots', T.bots, s.bots), toggle('honeypot', T.trap, s.honeypot, { off })))));
    };
    draw();
    return box;
  };
  /** Biała lista i kanały logów: dane pobierane dopiero po pierwszym rozwinięciu. */
  const access = (id, d) => {
    const wl = el('details', '', '', el('summary', '', T.wl)), logs = el('details', '', '', el('summary', '', T.logs)), wlBox = el('div', 'fold'), logBox = el('div', 'fold');
    wl.append(wlBox); logs.append(logBox);
    let a, found = null, asked = '';
    const load = async () => { try { a = await get(`${api}/servers/${id}/access`); draw(); } catch (e) { if (e.message === 'expired') welcome(T.expired); else wlBox.replaceChildren(el('p', '', T.fail)), logBox.replaceChildren(el('p', '', T.fail)); } };
    const save = async (key, value) => { const ok = await send(`${api}/servers/${id}/settings`, { key, value }); if (ok) say(T.saved); await load(); return !!ok; };
    const trust = async (who, name) => { if (!confirm(T.wlSure(name))) return draw(); if (await save('whitelist.add', who)) { found = null; asked = ''; draw(); } };
    const draw = () => {
      const kids = [el('p', 'dim', T.wlHint)];
      kids.push(a.whitelist.length ? el('ul', 'tags', '', ...a.whitelist.map((w) => {
        const li = el('li', '', w.kind === 'role' ? `${w.name} (${T.role})` : w.name);
        if (d.admin) { const x = btn('×', '', () => { x.disabled = true; save('whitelist.remove', w.id); }); x.setAttribute('aria-label', `${T.wordDel}: ${w.name}`); li.append(x); }
        return li;
      })) : el('p', '', T.wlNone));
      if (d.admin) {
        const input = el('input'); input.id = 'who'; input.maxLength = 100; input.value = asked; input.placeholder = T.wlFind; input.setAttribute('aria-label', T.wlFind);
        const form = el('form', 'copy', '', input, el('button', 'btn alt', T.find));
        form.onsubmit = async (e) => {
          e.preventDefault(); asked = input.value.trim(); if (!asked) return;
          try { found = await get(`${api}/servers/${id}/members?q=${encodeURIComponent(asked)}`); draw(); } catch (err) { if (err.message === 'expired') welcome(T.expired); else say(T.err[err.message] ?? T.fail, true); }
        };
        kids.push(form);
        const have = new Set(a.whitelist.map((w) => w.id));
        if (found) kids.push(found.length ? el('ul', 'sws', '', ...found.map((m) => { const b = btn(T.wordAdd, 'btn alt', () => trust(m.id, m.name)); b.disabled = have.has(m.id); b.setAttribute('aria-label', `${T.wordAdd}: ${m.name}`); return el('li', '', '', el('span', 'name', m.name, el('small', '', m.tag)), b); })) : el('p', 'dim', T.wlNobody));
        const pick = el('select'); pick.id = 'role'; pick.setAttribute('aria-label', T.wlRole);
        pick.append(new Option(T.wlRole, ''), ...a.roles.filter((x) => !have.has(x.id)).map((x) => new Option(x.name, x.id)));
        pick.onchange = () => { if (pick.value) trust(pick.value, pick.selectedOptions[0].textContent); };
        kids.push(pick);
      }
      wlBox.replaceChildren(...kids);
      logBox.replaceChildren(el('p', 'dim', T.logsHint(a.logs.limit)), el('ul', 'sws', '', ...a.logs.set.map((x) => {
        const p = el('select'); p.id = `log-${x.key}`; p.dataset.k = `logs.${x.key}`;
        p.append(new Option(T.logsOff, ''), ...(x.hidden ? [new Option(T.logsHidden, '-')] : []), ...a.logs.channels.map((c) => new Option(`# ${c.name}`, c.id)));
        p.value = x.hidden ? '-' : (x.id ?? '');
        p.onchange = async () => { if (p.value === '-') return; p.disabled = true; await save(`logs.${x.key}`, p.value); document.getElementById(p.id)?.focus(); };
        const l = el('label', 'name', T.cat[x.key] ?? x.key); l.htmlFor = p.id;
        return el('li', '', '', l, p);
      })));
    };
    for (const x of [wl, logs]) x.addEventListener('toggle', () => { if (x.open && !a) { wlBox.replaceChildren(el('p', 'dim', T.wait)); logBox.replaceChildren(el('p', 'dim', T.wait)); load(); } });
    return el('section', 'access', '', el('div', 'cols', '', wl, logs));
  };
  const quick = (id, d) => {
    const hint = el('p', 'dim'), lock = btn('', 'btn'), copy = btn(T.copyNow, 'btn alt');
    const draw = () => { lock.textContent = d.locked ? T.lockOff : T.lockOn; lock.className = d.locked ? 'btn' : 'btn danger'; lock.disabled = !d.admin; hint.textContent = T.lockHint[+d.locked]; };
    lock.onclick = async () => {
      if (!d.locked && !confirm(T.lockSure)) return;
      lock.disabled = true; lock.textContent = T.working;
      const r = await send(`${api}/servers/${id}/lock`, { on: !d.locked });
      if (r) { d.locked = r.locked; say(T.lockDone[+d.locked]); }
      draw();
    };
    copy.onclick = async () => {
      copy.disabled = true; copy.textContent = T.working;
      const r = await send(`${api}/servers/${id}/snapshot`, {});
      if (r) say(T.copyDone(r));
      copy.disabled = false; copy.textContent = T.copyNow;
    };
    // Alarm: tylko właściciel i osoby z białej listy, jak na Discordzie
    const alarm = btn('', 'btn'), alarmHint = el('p', 'dim');
    const drawAlarm = () => { alarm.textContent = d.panic.on ? T.panicOff : T.panicOn; alarm.className = d.panic.on ? 'btn' : 'btn danger'; alarm.disabled = !d.panic.allowed; alarmHint.textContent = d.panic.allowed ? T.panicHint[+d.panic.on] : T.err.trusted; };
    alarm.onclick = async () => {
      if (!confirm(d.panic.on ? T.panicEnd : T.panicSure)) return;
      alarm.disabled = true; alarm.textContent = T.working;
      const r = await send(`${api}/servers/${id}/panic`, { on: !d.panic.on });
      if (r) { d.panic.on = r.panic; say(r.slow ? T.panicSlow : r.failed || r.above ? T.panicLeft(r.failed + r.above) : T.panicDone[+r.panic], !r.slow && r.failed + r.above > 0); }
      drawAlarm();
    };
    draw();
    if (d.panic) drawAlarm();
    return el('section', 'quick', '', el('h2', '', T.quick), el('div', 'cols', '', el('div', '', '', lock, hint), el('div', '', '', copy, el('p', 'dim', T.copyHint)), ...(d.panic ? [el('div', '', '', alarm, alarmHint)] : [])));
  };
  /** Słupki z 7 dni; liczba nad każdym słupkiem, więc wykres czyta się bez najeżdżania. */
  const bars = (title, days) => {
    const max = Math.max(1, ...days);
    return el('figure', 'bars', '', el('figcaption', '', `${title}: ${days.reduce((a, b) => a + b, 0)} ${T.total}`), el('ol', '', '', ...days.map((n, i) => {
      const bar = el('i'); bar.style.height = `${n ? Math.max(4, Math.round((n / max) * 110)) : 2}px`;
      return el('li', '', '', el('b', '', String(n)), bar, el('span', '', when(Date.now() - (6 - i) * 864e5, { weekday: 'short' })));
    })));
  };
  const caseRow = (id, c) => {
    const li = el('li'), name = el('span', 'name', `${T.types[c.type] ?? c.type}${c.who ? `: ${c.who}` : ''}`);
    const state = (undone) => [`#${String(c.n).padStart(4, '0')}`, when(c.at), undone ? T.reverted : c.dryRun ? T.dry : T.by[+c.automated]].join(', ');
    const small = el('small', '', state(c.reverted)); name.append(small);
    if (c.reason) name.append(el('small', '', c.reason));
    li.append(name);
    if (c.undo) {
      const b = btn(T.undo, 'btn alt', async () => {
        if (!confirm(T.sure(c.who))) return;
        b.disabled = true;
        const r = await send(`${api}/servers/${id}/cases/${c.n}/undo`, {});
        if (!r) { b.disabled = false; return; }
        b.remove(); small.textContent = state(true); say(r.undone ? T.undone : T.undoneMark);
      });
      b.setAttribute('aria-label', `${T.undo}: #${c.n}`);
      li.append(b);
    }
    return li;
  };
  const server = (id) => view(async () => {
    const d = await get(`${api}/servers/${id}`);
    const plan = T.plans[d.plan] + (d.expiresAt ? ` ${T.until} ${when(d.expiresAt, { day: 'numeric', month: 'long', year: 'numeric' })}` : '');
    return [home(), ...(d.raid ? [el('p', 'msg', T.raid)] : []),
      el('div', 'sum', '', ring(d.score), el('div', '', '', el('h1', '', d.name), el('p', '', T.verdict[d.score >= 80 ? 2 : d.score >= 45 ? 1 : 0]), el('p', '', T.plan(plan)))),
      el('div', 'cols', '',
        el('div', '', '', block(T.todo, el('ul', 'tips', '', ...d.tips.map((k) => el('li', '', T.tips[k] ?? k)))), block(T.day, rows(Object.entries(T.stats).map(([k, v]) => [v, d.stats[k] ?? 0])))),
        block(T.state, rows([
          [T.mode[0], d.mode === 'auto' ? T.mode[1] : T.mode[2], d.mode === 'auto' ? 'ok' : 'warn'],
          ...d.modules.map((m) => [T.mods[m.key] ?? m.key, T.why[m.reason] ?? T.st[m.state], tone[m.state]]),
          [T.automod, `${d.automod.on} / ${d.automod.all}`],
          [T.snap[0], T.snap[1][d.snapshot.state] + (d.snapshot.at ? `, ${when(d.snapshot.at)}` : ''), { none: 'bad', fresh: 'ok', stale: 'warn' }[d.snapshot.state]],
          ...(d.locks ? [[T.lock, d.locks, 'warn']] : []),
        ]))),
      quick(id, d),
      el('section', 'week', '', el('h2', '', T.week), el('div', 'cols', '', bars(T.chart[0], d.week.joins), bars(T.chart[1], d.week.blocked))),
      settings(id, d),
      access(id, d),
      block(T.recent, d.cases.length ? el('ul', 'servers', '', ...d.cases.map((c) => caseRow(id, c))) : el('p', 'dim', T.noCases(d.historyDays))),
      el('p', 'note', T.more)];
  });

  function route() {
    if (!sessionStorage.token) return welcome();
    const id = /^#s=(\d{17,20})$/.exec(location.hash)?.[1];
    if (id && api) server(id); else servers();
  }
  const back = new URLSearchParams(location.hash.slice(1) || location.search);
  const wanted = sessionStorage.state;
  sessionStorage.removeItem('state');
  addEventListener('hashchange', route);
  if (back.has('error') || back.has('access_token')) {
    history.replaceState(null, '', location.pathname); // token nie zostaje w historii
    if (back.has('error')) welcome(T.denied);
    // state chroni przed podsunięciem cudzego logowania
    else if (wanted && back.get('state') === wanted) { sessionStorage.token = back.get('access_token'); route(); } else welcome(T.bad);
  } else route();
}
