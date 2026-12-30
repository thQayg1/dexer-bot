/* Panel: logowanie przez Discord. Token zostaje w tej karcie przeglądarki i trafia tylko do discord.com oraz do API DeXera (data-api), które go sprawdza. */
{
  const { client, invite, api } = document.body.dataset;
  const pl = (localStorage.lang ?? navigator.language).startsWith('pl');
  const T = pl ? {
    h: 'Twoje serwery', intro: api ? 'Zaloguj się przez Discord, żeby sprawdzić ochronę swoich serwerów albo dodać na nie DeXera.' : 'Zaloguj się przez Discord, żeby zobaczyć serwery, którymi zarządzasz, i dodać na nie DeXera.', safe: 'Widzimy tylko Twoją nazwę i listę serwerów. Nie widzimy hasła ani wiadomości. Panel niczego nie zmienia na serwerze.', login: 'Zaloguj przez Discord', out: 'Wyloguj', add: 'Dodaj', addL: 'Dodaj DeXera', open: 'Otwórz', hi: 'Zalogowano jako', none: 'Nie zarządzasz żadnym serwerem na tym koncie.', wait: 'Wczytuję…', retry: 'Spróbuj ponownie', back: 'Wszystkie serwery',
    expired: 'Logowanie wygasło. Zaloguj się jeszcze raz.', denied: 'Logowanie zostało anulowane.', bad: 'Nie udało się potwierdzić logowania. Spróbuj jeszcze raz.', fail: 'Nie udało się wczytać danych. Spróbuj za chwilę.', busy: 'Za dużo zapytań naraz. Odczekaj minutę i spróbuj ponownie.', missing: 'Nie ma tu DeXera albo nie zarządzasz już tym serwerem.', offline: 'DeXer teraz nie odpowiada, więc nie widać, na których serwerach już jest. Możesz go dodać mimo to.',
    has: 'Z DeXerem', without: 'Bez DeXera', score: 'ochrona', fix: (n) => `do poprawy: ${n}`, plans: { basic: 'Basic', premium: 'Premium', pro: 'Pro' }, plan: (x) => `Plan ${x}`, until: 'do', scoreL: 'Wynik ochrony', of: 'na 100',
    verdict: ['Ochrona jest słaba. Zacznij od listy „Co poprawić”.', 'Podstawy działają, ale są luki do zamknięcia.', 'Serwer jest dobrze chroniony.'], raid: 'Trwa raid. Sprawdź serwer na Discordzie.',
    todo: 'Co poprawić', state: 'Stan ochrony', day: 'Ostatnie 24 godziny', recent: 'Ostatnie sprawy', noCases: (d) => `Brak spraw z ostatnich ${d} dni.`, more: 'Szczegóły i cofanie kar są na Discordzie w /cases, a ustawienia w /config.',
    mode: ['Tryb', 'Działa sam', 'Tylko zgłasza'], mods: { antiRaid: 'Anti-Raid', antiNuke: 'Anti-Nuke', logs: 'Logi' }, st: { ok: 'Działa', partial: 'Częściowo', off: 'Wyłączone', locked: 'Od planu Premium' }, why: { dryRun: 'Tylko zgłasza', noPerm: 'Brak uprawnień', sharedLogs: 'Jeden wspólny kanał', fewLogs: 'Mało kanałów' },
    automod: 'Filtry AutoMod', ver: ['Weryfikacja', { off: 'Wyłączona', button: 'Przycisk', captcha: 'Captcha' }], snap: ['Kopia serwera', { none: 'Brak', fresh: 'Aktualna', stale: 'Nieaktualna', manual: 'Ręczna' }], lock: 'Aktywne blokady',
    stats: { joins: 'Nowe osoby', blocked: 'Zablokowane wiadomości', actions: 'Akcje DeXera', simulated: 'Zgłoszone bez akcji', falsePositives: 'Cofnięte' },
    tips: { role: 'Przesuń rolę DeXera na samą górę listy ról.', perms: 'Dodaj DeXerowi brakujące uprawnienia: /setup.', logs: 'Ustaw kanały logów: /config.', snapshot: 'Zrób świeżą kopię serwera: /snapshot.', mode: 'Włącz automatyczne akcje: /trust.', protection: 'Włącz Anti-Raid i Anti-Nuke: /protection.', premium: 'Premium dodaje Anti-Raid, Anti-Nuke i przywracanie serwera: /premium.', pro: 'Pro dodaje ocenę zagrożenia i oddaje członkom ich role: /premium.' },
    types: { ban: 'Ban', kick: 'Wyrzucenie', mute: 'Wyciszenie', warn: 'Ostrzeżenie', lockdown: 'Blokada serwera', nuke: 'Atak na serwer', raid: 'Raid', honeypot: 'Kanał-pułapka' }, dry: 'tylko zgłoszone', reverted: 'cofnięte', by: ['ręcznie', 'automatycznie'],
    ref: ['Darmowe Premium za polecenie', (d) => `Daj ten kod właścicielowi innego serwera. Gdy kupi plan, dostaniesz ${d} dni Premium.`, 'Kopiuj kod', 'Skopiowano', (r) => `Poleceni: ${r.invited}. Kupili: ${r.bought}. Nagrody do odebrania: ${r.ready}${r.ready ? ' (odbierz komendą /referral)' : ''}.`],
  } : {
    h: 'Your servers', intro: api ? 'Log in with Discord to check how well your servers are protected, or to add DeXer to them.' : 'Log in with Discord to see the servers you manage and add DeXer to them.', safe: 'We only see your name and server list. We never see your password or messages. The panel changes nothing on your server.', login: 'Log in with Discord', out: 'Log out', add: 'Add', addL: 'Add DeXer', open: 'Open', hi: 'Logged in as', none: 'You do not manage any servers with this account.', wait: 'Loading…', retry: 'Try again', back: 'All servers',
    expired: 'Your login has expired. Please log in again.', denied: 'The login was cancelled.', bad: 'We could not confirm the login. Please try again.', fail: 'We could not load the data. Try again in a moment.', busy: 'Too many requests at once. Wait a minute and try again.', missing: 'DeXer is not here, or you no longer manage this server.', offline: 'DeXer is not responding right now, so we cannot show which servers already have it. You can still add it.',
    has: 'With DeXer', without: 'Without DeXer', score: 'protection', fix: (n) => `to fix: ${n}`, plans: { basic: 'Basic', premium: 'Premium', pro: 'Pro' }, plan: (x) => `Plan: ${x}`, until: 'until', scoreL: 'Protection score', of: 'out of 100',
    verdict: ['Protection is weak. Start with the "What to improve" list.', 'The basics work, but there are gaps to close.', 'This server is well protected.'], raid: 'A raid is happening now. Check the server on Discord.',
    todo: 'What to improve', state: 'Protection status', day: 'Last 24 hours', recent: 'Latest cases', noCases: (d) => `No cases in the last ${d} days.`, more: 'See details and undo punishments on Discord with /cases. Settings are under /config.',
    mode: ['Mode', 'Acts on its own', 'Reports only'], mods: { antiRaid: 'Anti-Raid', antiNuke: 'Anti-Nuke', logs: 'Logs' }, st: { ok: 'Working', partial: 'Partly', off: 'Off', locked: 'From Premium' }, why: { dryRun: 'Reports only', noPerm: 'Missing permissions', sharedLogs: 'One shared channel', fewLogs: 'Few channels' },
    automod: 'AutoMod filters', ver: ['Verification', { off: 'Off', button: 'Button', captcha: 'Captcha' }], snap: ['Server copy', { none: 'None', fresh: 'Up to date', stale: 'Out of date', manual: 'Manual' }], lock: 'Active lockdowns',
    stats: { joins: 'New members', blocked: 'Blocked messages', actions: 'DeXer actions', simulated: 'Reported, no action', falsePositives: 'Undone' },
    tips: { role: 'Move the DeXer role to the very top of the role list.', perms: 'Give DeXer the missing permissions: /setup.', logs: 'Set up log channels: /config.', snapshot: 'Make a fresh copy of the server: /snapshot.', mode: 'Turn on automatic actions: /trust.', protection: 'Turn on Anti-Raid and Anti-Nuke: /protection.', premium: 'Premium adds Anti-Raid, Anti-Nuke and server restore: /premium.', pro: 'Pro adds the threat score and gives members their roles back: /premium.' },
    types: { ban: 'Ban', kick: 'Kick', mute: 'Timeout', warn: 'Warning', lockdown: 'Lockdown', nuke: 'Server attack', raid: 'Raid', honeypot: 'Trap channel' }, dry: 'reported only', reverted: 'undone', by: ['manual', 'automatic'],
    ref: ['Free Premium for a referral', (d) => `Give this code to the owner of another server. When they buy a plan, you get ${d} days of Premium.`, 'Copy code', 'Copied', (r) => `Referred: ${r.invited}. Bought: ${r.bought}. Rewards to claim: ${r.ready}${r.ready ? ' (claim with /referral)' : ''}.`],
  };
  const app = document.getElementById('app');
  // Nazwy serwerów to cudzy tekst: wszystko idzie przez textContent, nigdy jako HTML.
  const el = (tag, cls, text, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; n.append(...kids); return n; };
  const btn = (text, cls, f) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
  const when = (d, opts = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) => new Date(d).toLocaleString(pl ? 'pl' : 'en', opts);
  document.documentElement.lang = pl ? 'pl' : 'en';
  if (pl) ['DeXer nie jest powiązany z Discord Inc.', 'Discord', 'Polityka prywatności', 'Regulamin'].forEach((x, n) => { document.querySelector('footer').children[n].textContent = x; });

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
  const get = async (url) => {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${sessionStorage.token}` }, signal: AbortSignal.timeout(12000) }).catch(() => { throw new Error('offline'); });
    if (r.status === 401) { sessionStorage.clear(); throw new Error('expired'); }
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
  const server = (id) => view(async () => {
    const d = await get(`${api}/servers/${id}`);
    const plan = T.plans[d.plan] + (d.expiresAt ? ` ${T.until} ${when(d.expiresAt, { day: 'numeric', month: 'long', year: 'numeric' })}` : '');
    return [home(), ...(d.raid ? [el('p', 'msg', T.raid)] : []),
      el('div', 'sum', '', ring(d.score), el('div', '', '', el('h1', '', d.name), el('p', '', T.verdict[d.score >= 80 ? 2 : d.score >= 45 ? 1 : 0]), el('p', '', T.plan(plan)))),
      el('div', 'cols', '',
        block(T.todo, el('ul', 'tips', '', ...d.tips.map((k) => el('li', '', T.tips[k] ?? k)))),
        block(T.state, rows([
          [T.mode[0], d.mode === 'auto' ? T.mode[1] : T.mode[2], d.mode === 'auto' ? 'ok' : 'warn'],
          ...d.modules.map((m) => [T.mods[m.key] ?? m.key, T.why[m.reason] ?? T.st[m.state], tone[m.state]]),
          [T.automod, `${d.automod.on} / ${d.automod.all}`], [T.ver[0], T.ver[1][d.verification], d.verification === 'off' ? '' : 'ok'],
          [T.snap[0], T.snap[1][d.snapshot.state] + (d.snapshot.at ? `, ${when(d.snapshot.at)}` : ''), { none: 'bad', fresh: 'ok', stale: 'warn' }[d.snapshot.state]],
          ...(d.locks ? [[T.lock, d.locks, 'warn']] : []),
        ])),
        block(T.day, rows(Object.entries(T.stats).map(([k, v]) => [v, d.stats[k] ?? 0]))),
        block(T.recent, d.cases.length ? rows(d.cases.map((c) => [`#${String(c.n).padStart(4, '0')} ${T.types[c.type] ?? c.type}`, [when(c.at), c.reverted ? T.reverted : c.dryRun ? T.dry : T.by[+c.automated]].join(', ')])) : el('p', 'dim', T.noCases(d.historyDays)))),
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
