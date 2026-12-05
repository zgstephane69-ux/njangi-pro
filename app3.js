/* Njangi Pro 3/3 : actions et démarrage */
  /* ---------------- actions ---------------- */
  function copyFrom(id) {
    const area = document.getElementById(id); if (!area || !area.value) return;
    const fb = () => { area.focus(); area.select(); toast(t('copyFb')); };
    try { navigator.clipboard.writeText(area.value).then(() => toast(t('copied')), fb); } catch (e) { fb(); }
  }
  const curGroup = () => st.groups.find(g => g.id === st.gid);

  const actions = {
    async authMode() { st.authMode = st.authMode === 'login' ? 'signup' : 'login'; st.authErr = ''; st.authMsg = ''; render(); },
    async logout() { await sb.auth.signOut(); },
    async tab(id) { st.view = id; st.confirmDel = false; await refresh(); },
    async selGroup(id) { st.gid = id; st.confirmDel = false; await loadGroup(); render(); },
    async toggle(id) { const m = st.members.find(x => x.id === id); must(await sb.from('members').update({ paid: !m.paid }).eq('id', id)); await loadGroup(); render(); },
    async rmMember(id) { must(await sb.from('members').delete().eq('id', id)); await loadGroup(); render(); },
    async closeRound() {
      const g = curGroup(), n = st.members.length;
      if (!g || !n || st.members.some(m => !m.paid)) return;
      must(await sb.from('rounds_history').insert({ group_id: g.id, round: g.round + 1, who: st.members[g.round % n].name, total: Number(g.amount) * n }));
      must(await sb.from('members').update({ paid: false }).eq('group_id', g.id));
      must(await sb.from('groups').update({ round: g.round + 1 }).eq('id', g.id));
      await refresh();
    },
    async delGroup() { st.confirmDel = true; render(); },
    async delGroupNo() { st.confirmDel = false; render(); },
    async delGroupYes() { must(await sb.from('groups').delete().eq('id', st.gid)); st.gid = null; st.confirmDel = false; await refresh(); },
    async slot(id) { st.time = id; render(); },
    async cancelBk(id) { must(await sb.from('bookings').delete().eq('id', id)); await refresh(); },
    async confirmBk(id) {
      const b = st.bookings.find(x => x.id === id);
      st.msg = t('rMsg', b.client_name, b.service_name, longDate(b.date), b.time); render();
    },
    async rmService(id) { must(await sb.from('services').delete().eq('id', id)); await refresh(); },
    async copy(id) { copyFrom(id); },
    async reqSub(plan) { must(await sb.from('subscriptions').insert({ plan })); await loadSubs(); toast(t('saved')); render(); },
    async subOn(id) {
      const s = st.allSubs.find(x => x.id === id), now = Date.now();
      const same = st.allSubs.filter(x => x.user_id === s.user_id && x.plan === s.plan && x.status === 'active' && x.expires_at && new Date(x.expires_at).getTime() > now);
      const base = same.length ? new Date(Math.max(...same.map(x => new Date(x.expires_at).getTime()))) : new Date();
      base.setDate(base.getDate() + 30);
      must(await sb.from('subscriptions').update({ status:'active', expires_at: base.toISOString() }).eq('id', id));
      await refresh();
    },
    async subOff(id) { must(await sb.from('subscriptions').update({ status:'cancelled' }).eq('id', id)); await refresh(); }
  };

  const forms = {
    async auth(f) {
      const fd = new FormData(f), email = String(fd.get('email')).trim(), password = String(fd.get('password'));
      st.authErr = ''; st.authMsg = '';
      if (st.authMode === 'signup') {
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: String(fd.get('name') || '').trim() } } });
        if (error) { st.authErr = error.message; render(); return; }
        if (!data.session) { st.authMsg = t('confirmMail'); st.authMode = 'login'; render(); }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) { st.authErr = t('errAuth'); render(); }
      }
    },
    async newGroup(f) {
      const fd = new FormData(f);
      const row = must(await sb.from('groups').insert({ name: String(fd.get('name')).trim(), currency: String(fd.get('currency')), amount: Number(fd.get('amount')) }).select().single());
      st.gid = row.id; await refresh();
    },
    async addMember(f) {
      const name = String(new FormData(f).get('name')).trim(); if (!name) return;
      const pos = st.members.length ? Math.max(...st.members.map(m => m.position)) + 1 : 0;
      must(await sb.from('members').insert({ group_id: st.gid, name, position: pos })); await loadGroup(); render();
    },
    async newService(f) {
      const fd = new FormData(f);
      must(await sb.from('services').insert({ name: String(fd.get('name')).trim(), minutes: parseInt(fd.get('minutes'), 10) || 30, price: Number(fd.get('price')) || 0, currency: String(fd.get('currency')) }));
      await refresh();
    },
    async book(f) {
      if (!st.time) { toast(t('pick'), true); return; }
      const fd = new FormData(f), s = st.services.find(x => x.id === st.svc);
      const res = await sb.from('bookings').insert({ service_id: s ? s.id : null, service_name: s ? s.name : '', date: st.date, time: st.time, client_name: String(fd.get('name')).trim(), client_phone: String(fd.get('phone') || '').trim() });
      if (res.error) { if (res.error.code === '23505') { toast(t('taken'), true); await refresh(); return; } throw res.error; }
      toast(t('booked', String(fd.get('name')).trim(), st.time)); st.time = ''; await refresh();
    }
  };

  const changes = {
    async lang(el) { prefs.lang = el.value; lset('njp-app-prefs', prefs); render(); },
    async cur(el) { prefs.cur = el.value; lset('njp-app-prefs', prefs); render(); },
    async svc(el) { st.svc = el.value; },
    async date(el) { if (el.value) { st.date = el.value; st.time = ''; st.msg = ''; await refresh(); } },
    async amount(el) {
      const v = Number(el.value); if (!(v > 0)) return;
      must(await sb.from('groups').update({ amount: v }).eq('id', st.gid)); await refresh();
    }
  };

  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    try { await actions[b.dataset.act](b.dataset.id, b); } catch (err) { fail(err); }
  });
  document.addEventListener('submit', async e => {
    const f = e.target.closest('form[data-form]'); if (!f) return;
    e.preventDefault();
    try { await forms[f.dataset.form](f); } catch (err) { fail(err); }
  });
  document.addEventListener('change', async e => {
    const el = e.target.closest('[data-change]'); if (!el) return;
    try { await changes[el.dataset.change](el); } catch (err) { fail(err); }
  });

  /* ---------------- boot ---------------- */
  async function boot() {
    if (!configured) { render(); return; }
    sb.auth.onAuthStateChange((ev, s) => {
      if (ev === 'SIGNED_OUT') { st.session = null; resetData(); render(); }
      else if (ev === 'SIGNED_IN' && s && (!st.session || st.session.user.id !== s.user.id)) { st.session = s; setTimeout(afterLogin, 0); }
    });
    const { data } = await sb.auth.getSession();
    if (data && data.session) { st.session = data.session; await afterLogin(); } else { render(); }
  }
  boot();
