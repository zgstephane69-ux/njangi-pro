/* Njangi Pro 2/3 : écrans */
  /* ---------------- views ---------------- */
  function header() {
    return `<div class="top">
      <div class="brand"><i aria-hidden="true"></i>Njangi Pro</div>
      <div class="tools">
        <select class="sel" data-change="lang" aria-label="${esc(t('langLbl'))}"><option value="fr"${prefs.lang==='fr'?' selected':''}>Français</option><option value="en"${prefs.lang==='en'?' selected':''}>English</option></select>
        <select class="sel" data-change="cur" aria-label="${esc(t('curLbl'))}">${CURS.map(c => `<option value="${c}"${prefs.cur===c?' selected':''}>${c === 'XAF' ? 'FCFA' : c}</option>`).join('')}</select>
        ${st.session ? `<button class="btn btn-ghost btn-sm" data-act="logout" type="button">${esc(t('logout'))}</button>` : ''}
      </div></div>`;
  }

  function authHtml() {
    const su = st.authMode === 'signup';
    return `${header()}<div class="auth card stack">
      <h1>${esc(su ? t('signup') : t('login'))}</h1>
      ${st.authMsg ? `<div class="notice">${esc(st.authMsg)}</div>` : ''}
      ${st.authErr ? `<div class="notice err">${esc(st.authErr)}</div>` : ''}
      <form class="stack" data-form="auth">
        ${su ? `<div class="field"><label for="a-name">${esc(t('fullName'))}</label><input class="inp" id="a-name" name="name" type="text" required maxlength="60" autocomplete="name"></div>` : ''}
        <div class="field"><label for="a-email">${esc(t('email'))}</label><input class="inp" id="a-email" name="email" type="email" required autocomplete="email"></div>
        <div class="field"><label for="a-pass">${esc(t('password'))}</label><input class="inp" id="a-pass" name="password" type="password" required minlength="6" autocomplete="${su ? 'new-password' : 'current-password'}"></div>
        <button class="btn btn-primary" type="submit">${esc(su ? t('doSignup') : t('doLogin'))}</button>
      </form>
      <button class="btn btn-ghost btn-sm" type="button" data-act="authMode">${esc(su ? t('haveAcct') : t('noAcct'))}</button>
    </div>`;
  }

  function lockedHtml() {
    return `<div class="card stack"><p>${esc(t('locked'))}</p><div><button class="btn btn-primary" type="button" data-act="tab" data-id="subscription">${esc(t('goSub'))}</button></div></div>`;
  }

  function tontineHtml() {
    if (!hasAccess('tontine')) return lockedHtml();
    const g = st.groups.find(x => x.id === st.gid);
    const create = `<div class="card stack"><h3>${esc(t('newGroup'))}</h3>
      <form class="stack" data-form="newGroup">
        <div class="field"><label for="g-name">${esc(t('gName'))}</label><input class="inp" id="g-name" name="name" type="text" required maxlength="40"></div>
        <div class="two">
          <div class="field"><label for="g-cur">${esc(t('gCur'))}</label><select class="sel" id="g-cur" name="currency">${CURS.map(c => `<option value="${c}"${prefs.cur===c?' selected':''}>${c === 'XAF' ? 'FCFA' : c}</option>`).join('')}</select></div>
          <div class="field"><label for="g-amount">${esc(t('gAmount'))}</label><input class="inp num" id="g-amount" name="amount" type="number" min="1" step="any" inputmode="decimal" required></div>
        </div>
        <button class="btn btn-primary" type="submit">${esc(t('create'))}</button>
      </form></div>`;
    const picker = st.groups.length
      ? `<div class="chips">${st.groups.map(x => `<button class="gbtn" type="button" data-act="selGroup" data-id="${x.id}" aria-pressed="${x.id === st.gid}">${esc(x.name)}</button>`).join('')}</div>`
      : `<p class="hint">${esc(t('noGroups'))}</p>`;
    if (!g) return `<div class="stack">${picker}${create}</div>`;

    const cur = g.currency, amt = Number(g.amount), n = st.members.length;
    const unpaid = st.members.filter(m => !m.paid), paidN = n - unpaid.length;
    const pot = amt * n, got = amt * paidN, who = n ? st.members[g.round % n].name : '—';
    const pct = n ? Math.round(paidN / n * 100) : 0;
    const hint = n === 0 ? t('tCloseNone') : unpaid.length ? t('tCloseWait', unpaid.length) : t('tCloseReady', st.members[(g.round + 1) % n].name);
    const msg = unpaid.length ? t('msgPend', g.name, g.round + 1, money(amt, cur), unpaid.map(m => m.name).join(', '), who, money(pot, cur)) : t('msgDone', g.name, g.round + 1, who, money(pot, cur));
    return `<div class="stack">${picker}
      <div class="cols">
        <div class="stack">
          <div class="card stack">
            <h2>${esc(g.name)}</h2>
            <div class="field"><label for="t-amount">${esc(t('gAmount'))} (${esc(cur === 'XAF' ? 'FCFA' : cur)})</label><input class="inp num" id="t-amount" type="number" min="1" step="any" value="${amt}" data-change="amount" inputmode="decimal"></div>
            <div class="stats">
              <div class="stat"><span class="label">${esc(t('tPot', g.round + 1))}</span><b class="num">${esc(money(pot, cur))}</b></div>
              <div class="stat"><span class="label">${esc(t('tRecv'))}</span><b>${esc(who)}</b></div>
              <div class="stat"><span class="label">${esc(t('tColl'))}</span><b class="num">${esc(money(got, cur))}</b></div>
              <div class="stat"><span class="label">${esc(t('tRem'))}</span><b class="num">${esc(money(pot - got, cur))}</b></div>
            </div>
            <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
            <div class="chips">${unpaid.map(m => `<span class="chip late">${esc(t('tLate', m.name, money(amt, cur)))}</span>`).join('') || (n ? `<span class="chip">${esc(t('tAllPaid'))}</span>` : '')}</div>
            <button class="btn btn-primary" type="button" data-act="closeRound"${n > 0 && unpaid.length === 0 ? '' : ' disabled'}>${esc(t('tClose'))}</button>
            <p class="hint">${esc(hint)}</p>
          </div>
          <div class="card stack"><h3>${esc(t('reminder'))}</h3>
            <textarea class="msg" id="msg-t" readonly aria-label="${esc(t('reminder'))}">${esc(msg)}</textarea>
            <div class="acts"><button class="btn btn-sun btn-sm" type="button" data-act="copy" data-id="msg-t">${esc(t('copy'))}</button></div>
          </div>
        </div>
        <div class="stack">
          <div class="card stack"><h3>${esc(t('members'))}</h3>
            <ul class="list">${st.members.map((m, i) => `
              <li class="item"><div class="who"><strong>${esc(m.name)}</strong><small>${i === g.round % n ? esc(t('recvNow')) : esc(t('pass', i + 1))}</small></div>
              <div class="acts"><span class="chip ${m.paid ? '' : 'late'}">${esc(m.paid ? t('paid') : t('pend'))}</span>
              <button class="btn btn-ghost btn-sm" type="button" data-act="toggle" data-id="${m.id}">${esc(m.paid ? t('undo') : t('mark'))}</button>
              <button class="btn btn-ghost btn-sm" type="button" data-act="rmMember" data-id="${m.id}" aria-label="${esc(t('remove'))} ${esc(m.name)}">${esc(t('remove'))}</button></div></li>`).join('') || `<li class="hint">${esc(t('noMembers'))}</li>`}</ul>
            <form data-form="addMember" style="display:flex;gap:8px;flex-wrap:wrap">
              <input class="inp" name="name" type="text" required maxlength="40" placeholder="${esc(t('newMember'))}" aria-label="${esc(t('newMember'))}" style="flex:1 1 160px;width:auto">
              <button class="btn btn-ghost" type="submit">${esc(t('add'))}</button>
            </form>
          </div>
          <div class="card stack"><h3>${esc(t('history'))}</h3>
            <ul class="list">${st.history.map(h => `<li class="item"><div class="who"><strong>${esc(t('roundN', h.round))}</strong><small>${esc(t('got', h.who, money(h.total, cur)))}</small></div><span class="chip">${esc(t('done'))}</span></li>`).join('') || `<li class="hint">${esc(t('noHist'))}</li>`}</ul>
          </div>
          <div class="card stack">
            ${st.confirmDel
              ? `<div class="acts"><button class="btn btn-danger btn-sm" type="button" data-act="delGroupYes">${esc(t('delSure'))}</button><button class="btn btn-ghost btn-sm" type="button" data-act="delGroupNo">${esc(t('cancel'))}</button></div>`
              : `<div><button class="btn btn-ghost btn-sm" type="button" data-act="delGroup">${esc(t('delGroup'))}</button></div>`}
          </div>
        </div>
      </div>${create}</div>`;
  }

  function reservationsHtml() {
    if (!hasAccess('reservations')) return lockedHtml();
    const taken = new Set(st.bookings.map(b => b.time));
    const svcForm = `<div class="card stack"><h3>${esc(t('services'))}</h3>
      <ul class="list">${st.services.map(s => `<li class="item"><div class="who"><strong>${esc(s.name)}</strong><small>${esc(s.minutes)} min · ${esc(money(s.price, s.currency))}</small></div><div class="acts"><button class="btn btn-ghost btn-sm" type="button" data-act="rmService" data-id="${s.id}" aria-label="${esc(t('remove'))} ${esc(s.name)}">${esc(t('remove'))}</button></div></li>`).join('')}</ul>
      <form class="stack" data-form="newService">
        <div class="field"><label for="s-name">${esc(t('sName'))}</label><input class="inp" id="s-name" name="name" type="text" required maxlength="40"></div>
        <div class="three">
          <div class="field"><label for="s-min">${esc(t('sMin'))}</label><input class="inp num" id="s-min" name="minutes" type="number" min="5" step="5" value="30" required></div>
          <div class="field"><label for="s-price">${esc(t('sPrice'))}</label><input class="inp num" id="s-price" name="price" type="number" min="0" step="any" value="0" required></div>
          <div class="field"><label for="s-cur">${esc(t('gCur'))}</label><select class="sel" id="s-cur" name="currency">${CURS.map(c => `<option value="${c}"${prefs.cur===c?' selected':''}>${c === 'XAF' ? 'FCFA' : c}</option>`).join('')}</select></div>
        </div>
        <button class="btn btn-ghost" type="submit">${esc(t('add'))}</button>
      </form></div>`;
    if (!st.services.length) return `<div class="stack"><div class="notice">${esc(t('noServices'))}</div>${svcForm}</div>`;
    return `<div class="cols">
      <div class="stack"><div class="card stack">
        <div class="two">
          <div class="field"><label for="r-service">${esc(t('rService'))}</label><select class="sel" id="r-service" data-change="svc">${st.services.map(s => `<option value="${s.id}"${s.id === st.svc ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
          <div class="field"><label for="r-date">${esc(t('rDate'))}</label><input class="inp" id="r-date" type="date" value="${esc(st.date)}" data-change="date"></div>
        </div>
        <div class="field"><span class="label">${esc(t('rSlots'))}</span><div class="slots" role="group">${HOURS.map(h => `<button class="slot num" type="button" data-act="slot" data-id="${h}" aria-pressed="${st.time === h}"${taken.has(h) ? ' disabled' : ''}>${h}</button>`).join('')}</div></div>
        <form class="stack" data-form="book">
          <div class="two">
            <div class="field"><label for="r-name">${esc(t('rName'))}</label><input class="inp" id="r-name" name="name" type="text" required maxlength="60"></div>
            <div class="field"><label for="r-phone">${esc(t('rPhone'))}</label><input class="inp num" id="r-phone" name="phone" type="tel" inputmode="tel" maxlength="24"></div>
          </div>
          <button class="btn btn-primary" type="submit">${esc(t('book'))}</button>
        </form></div>${svcForm}</div>
      <div class="stack">
        <div class="card stack"><h3>${esc(t('appts', longDate(st.date)))}</h3>
          <ul class="list">${st.bookings.map(b => `<li class="item"><div class="who"><span><strong class="num">${esc(b.time)}</strong> · ${esc(b.client_name)}</span><small>${esc(b.service_name)}${b.client_phone ? ' · ' + esc(b.client_phone) : ''}</small></div>
            <div class="acts"><button class="btn btn-ghost btn-sm" type="button" data-act="confirmBk" data-id="${b.id}">${esc(t('conf'))}</button>
            <button class="btn btn-ghost btn-sm" type="button" data-act="cancelBk" data-id="${b.id}" aria-label="${esc(t('cancel'))} ${esc(b.client_name)}">${esc(t('cancel'))}</button></div></li>`).join('') || `<li class="hint">${esc(t('noAppts'))}</li>`}</ul></div>
        <div class="card stack"><h3>${esc(t('confH'))}</h3>
          <textarea class="msg" id="msg-r" readonly aria-label="${esc(t('confH'))}">${esc(st.msg)}</textarea>
          <div class="acts"><button class="btn btn-sun btn-sm" type="button" data-act="copy" data-id="msg-r">${esc(t('copy'))}</button></div></div>
      </div></div>`;
  }

  function subscriptionHtml() {
    const email = st.session.user.email || '';
    const plans = ['tontine', 'reservations', 'pack'];
    const pendingFor = p => st.subs.some(s => s.plan === p && s.status === 'pending');
    return `<div class="stack">
      <div class="three">${plans.map(p => `<div class="card stack"><h3>${esc(t('plan')[p])}</h3>
        <div class="price num">${esc(money(PRICES[prefs.cur][p]))}<small>${esc(t('per')[p])}</small></div>
        <button class="btn ${p === 'pack' ? 'btn-primary' : 'btn-ghost'}" type="button" data-act="reqSub" data-id="${p}"${pendingFor(p) ? ' disabled' : ''}>${esc(pendingFor(p) ? t('requested') : t('request'))}</button></div>`).join('')}</div>
      <div class="card stack"><h3>${esc(t('payH'))}</h3>
        <p>${esc(t('pay', CFG.PAY_NUMBER || '', CFG.PAY_LABEL || 'Mobile Money'))}</p>
        <div><a class="btn btn-sun" target="_blank" rel="noopener" href="https://wa.me/${esc(CFG.WHATSAPP || '')}?text=${encodeURIComponent(t('waText', email))}">${esc(t('wa'))}</a></div></div>
      <div class="card stack"><h3>${esc(t('subH'))}</h3>
        <ul class="list">${st.subs.map(s => `<li class="item"><div class="who"><strong>${esc(t('plan')[s.plan])}</strong><small>${s.status === 'active' && s.expires_at ? esc(t('active', shortDate(s.expires_at))) : esc(t('st')[s.status])}</small></div><span class="chip ${s.status === 'active' ? '' : 'late'}">${esc(t('st')[s.status])}</span></li>`).join('') || `<li class="hint">${esc(t('noSubs'))}</li>`}</ul></div></div>`;
  }

  function adminHtml() {
    if (!st.profile || !st.profile.is_admin) return '';
    return `<div class="card stack"><h3>${esc(t('adminH'))}</h3>
      <ul class="list">${st.allSubs.map(s => `<li class="item"><div class="who"><strong>${esc((s.profiles && (s.profiles.full_name || s.profiles.email)) || '—')}</strong>
        <small>${esc((s.profiles && s.profiles.email) || '')} · ${esc(t('plan')[s.plan])}${s.status === 'active' && s.expires_at ? ' · ' + esc(t('until', shortDate(s.expires_at))) : ''}</small></div>
        <div class="acts"><span class="chip ${s.status === 'active' ? '' : 'late'}">${esc(t('st')[s.status])}</span>
        <button class="btn btn-primary btn-sm" type="button" data-act="subOn" data-id="${s.id}">${esc(t('act30'))}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-act="subOff" data-id="${s.id}">${esc(t('off'))}</button></div></li>`).join('') || `<li class="hint">${esc(t('adminNone'))}</li>`}</ul></div>`;
  }

  function shell() {
    const tabs = [['tontine', t('tabT')], ['reservations', t('tabR')], ['subscription', t('tabS')]];
    if (st.profile && st.profile.is_admin) tabs.push(['admin', t('tabA')]);
    const body = st.view === 'tontine' ? tontineHtml() : st.view === 'reservations' ? reservationsHtml() : st.view === 'subscription' ? subscriptionHtml() : adminHtml();
    const name = st.profile && st.profile.full_name ? st.profile.full_name : (st.session.user.email || '');
    return `${header()}<p class="hint" style="margin-bottom:12px">${esc(t('hello', name))}</p>
      <nav class="tabs" aria-label="Navigation">${tabs.map(([k, l]) => `<button class="tab" type="button" data-act="tab" data-id="${k}"${st.view === k ? ' aria-current="page"' : ''}>${esc(l)}</button>`).join('')}</nav>${body}`;
  }

  function render() {
    const app = $('#app'); document.documentElement.lang = prefs.lang;
    if (!configured) { app.innerHTML = `${header()}<div class="notice err">${esc(t('notSetup'))}</div>`; return; }
    app.innerHTML = st.session ? shell() : authHtml();
  }
