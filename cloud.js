/* Cloud accounts + save sync via Supabase REST (no SDK). The publishable key is safe in the browser; row-level security limits each user to their own row. */
const Cloud = (() => {
  const URL_ = 'https://wtpooncnyuoqwzwjuvfu.supabase.co';
  const KEY_ = 'sb_publishable_sXLcQQlIwUs_BzWIor5pBQ_HPHlQYId';
  const SK = 'sl-session';
  let session = null, timer = null, pending = null, status = 'idle', onStatus = () => {}, inflight = null;

  const setStatus = s => { status = s; onStatus(s); };
  const readSess = () => { try { return JSON.parse(localStorage.getItem(SK)); } catch { return null; } };
  const writeSess = s => { session = s; if (s) localStorage.setItem(SK, JSON.stringify(s)); else localStorage.removeItem(SK); };
  const toSess = j => ({ access: j.access_token, refresh: j.refresh_token, exp: Math.floor(Date.now() / 1000) + (j.expires_in || 3600), id: j.user.id, email: j.user.email });

  async function api(path, opt = {}, auth = false) {
    const h = Object.assign({ apikey: KEY_, 'Content-Type': 'application/json' }, opt.headers || {});
    if (auth) { await ensureFresh(); h.Authorization = 'Bearer ' + session.access; }
    const r = await fetch(URL_ + path, Object.assign({}, opt, { headers: h }));
    let j = null; try { j = await r.json(); } catch { /* empty body */ }
    if (!r.ok) { const e = new Error((j && (j.msg || j.error_description || j.message || j.error)) || 'Request failed'); e.status = r.status; throw e; }
    return j;
  }
  async function ensureFresh() {
    if (!session) throw new Error('Not signed in');
    if (session.exp - 60 > Date.now() / 1000) return;
    if (!inflight) inflight = api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: session.refresh }) })
      .then(j => writeSess(toSess(j))).catch(e => { if (e.status >= 400 && e.status < 500) writeSess(null); throw e; }).finally(() => { inflight = null; });
    await inflight;
  }

  return {
    get user() { return session; },
    get status() { return status; },
    async token() { await ensureFresh(); return session.access; },
    onStatus(fn) { onStatus = fn; },
    restore() { session = readSess(); return session; },
    async signIn(email, password) {
      const j = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) });
      writeSess(toSess(j)); return session;
    },
    async signUp(email, password) {
      const j = await api('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password }) });
      if (j && j.access_token) { writeSess(toSess(j)); return { session }; }
      return { confirm: true };
    },
    async reset(email) { await api('/auth/v1/recover', { method: 'POST', body: JSON.stringify({ email }) }); },
    async signOut() {
      try { await this.flush(); if (session) await api('/auth/v1/logout', { method: 'POST' }, true); } catch { /* ignore */ }
      writeSess(null); pending = null; clearTimeout(timer); setStatus('idle');
    },
    async pull() {
      const rows = await api(`/rest/v1/saves?user_id=eq.${session.id}&select=data,updated_at`, {}, true);
      return rows && rows[0] ? rows[0].data : null;
    },
    async push(data) {
      setStatus('syncing');
      try {
        await api('/rest/v1/saves?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: session.id, data, updated_at: new Date().toISOString() }) }, true);
        setStatus('synced'); return true;
      } catch (e) { setStatus(navigator.onLine ? 'error' : 'offline'); return false; }
    },
    async remove() { try { await api(`/rest/v1/saves?user_id=eq.${session.id}`, { method: 'DELETE' }, true); } catch { /* ignore */ } },
    queue(data) {
      if (!session) return;
      pending = data; setStatus('pending');
      clearTimeout(timer); timer = setTimeout(() => this.flush(), 1500);
    },
    async flush() {
      clearTimeout(timer);
      if (!session || !pending) return;
      const d = pending; pending = null;
      if (!(await this.push(d))) pending = pending || d;
    },
  };
})();
