/* Logowanie przez Discord bez serwera: token zostaje w tej karcie przeglądarki i trafia tylko do discord.com. */
{
  const { client, invite } = document.body.dataset;
  const pl = (localStorage.lang ?? navigator.language).startsWith('pl');
  const T = pl
    ? { h: 'Twoje serwery', intro: 'Zaloguj się przez Discord, żeby zobaczyć serwery, którymi zarządzasz, i dodać na nie DeXera.', safe: 'Zobaczymy tylko Twoją nazwę i listę serwerów. Nie widzimy hasła ani wiadomości, a logowanie zostaje w tej karcie.', login: 'Zaloguj przez Discord', out: 'Wyloguj', add: 'Dodaj DeXera', hi: 'Zalogowano jako', none: 'Nie zarządzasz żadnym serwerem na tym koncie.', wait: 'Wczytuję serwery…', expired: 'Logowanie wygasło. Zaloguj się jeszcze raz.', denied: 'Logowanie zostało anulowane.', bad: 'Nie udało się potwierdzić logowania. Spróbuj jeszcze raz.', fail: 'Discord teraz nie odpowiada. Spróbuj za chwilę.', note: 'Jeśli DeXer już jest na serwerze, ponowne dodanie tylko odświeży mu uprawnienia. Ustawienia zmienisz na Discordzie komendą /config.' }
    : { h: 'Your servers', intro: 'Log in with Discord to see the servers you manage and add DeXer to them.', safe: 'We only see your name and server list. We never see your password or messages, and the login stays in this tab.', login: 'Log in with Discord', out: 'Log out', add: 'Add DeXer', hi: 'Logged in as', none: 'You do not manage any servers with this account.', wait: 'Loading servers…', expired: 'Your login has expired. Please log in again.', denied: 'The login was cancelled.', bad: 'We could not confirm the login. Please try again.', fail: 'Discord is not responding right now. Try again in a moment.', note: 'If DeXer is already on a server, adding it again only refreshes its permissions. Change settings on Discord with /config.' };
  const app = document.getElementById('app');
  const el = (tag, cls, text, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; n.append(...kids); return n; };
  const btn = (text, cls, f) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
  document.documentElement.lang = pl ? 'pl' : 'en';

  const login = () => {
    const state = crypto.randomUUID();
    sessionStorage.state = state;
    location.href = `https://discord.com/oauth2/authorize?${new URLSearchParams({ client_id: client, response_type: 'token', redirect_uri: location.origin + location.pathname, scope: 'identify guilds', state })}`;
  };
  const welcome = (msg) => app.replaceChildren(el('h1', '', T.h), ...(msg ? [el('p', 'msg', msg)] : []), el('p', '', T.intro), el('div', 'go', '', btn(T.login, 'btn', login)), el('small', '', T.safe));
  const logout = async () => {
    const token = sessionStorage.token;
    sessionStorage.clear();
    welcome();
    await fetch('https://discord.com/api/v10/oauth2/token/revoke', { method: 'POST', body: new URLSearchParams({ client_id: client, token }) }).catch(() => {});
  };
  const get = async (path) => {
    const r = await fetch(`https://discord.com/api/v10${path}`, { headers: { Authorization: `Bearer ${sessionStorage.token}` } });
    if (r.status === 401) { sessionStorage.clear(); throw new Error('expired'); }
    if (!r.ok) throw new Error('fail');
    return r.json();
  };
  const manages = (g) => g.owner || (BigInt(g.permissions) & 0x28n) !== 0n; // Administrator albo Zarządzanie serwerem

  const servers = async () => {
    app.replaceChildren(el('h1', '', T.h), el('p', '', T.wait));
    try {
      const [me, all] = await Promise.all([get('/users/@me'), get('/users/@me/guilds')]);
      const list = all.filter(manages).sort((a, b) => a.name.localeCompare(b.name));
      app.replaceChildren(el('h1', '', T.h), el('p', 'who', '', `${T.hi} ${me.global_name ?? me.username} `, btn(T.out, 'link', logout)),
        ...(list.length ? [el('ul', 'servers', '', ...list.map((g) => {
          const a = el('a', 'btn', T.add); a.href = `${invite}&guild_id=${encodeURIComponent(g.id)}&disable_guild_select=true`;
          a.setAttribute('aria-label', `${T.add}: ${g.name}`);
          let pic = el('span', 'pic', [...g.name][0] ?? '?');
          if (g.icon) { pic = el('img', 'pic'); pic.alt = ''; pic.src = `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=96`; }
          return el('li', '', '', pic, el('strong', '', g.name), a);
        })), el('p', 'note', T.note)] : [el('p', '', T.none)]));
    } catch (e) { welcome(e.message === 'expired' ? T.expired : T.fail); }
  };

  const back = new URLSearchParams(location.hash.slice(1) || location.search);
  history.replaceState(null, '', location.pathname); // token nie zostaje w historii
  const wanted = sessionStorage.state;
  sessionStorage.removeItem('state');
  if (back.has('error')) welcome(T.denied);
  else if (back.has('access_token')) {
    // state chroni przed podsunięciem cudzego logowania
    if (wanted && back.get('state') === wanted) { sessionStorage.token = back.get('access_token'); servers(); } else welcome(T.bad);
  } else if (sessionStorage.token) servers();
  else welcome();
}
