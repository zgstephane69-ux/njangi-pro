/* Njangi Pro 1/3 : réglages, textes, données */
  const CFG = window.NJP_CONFIG || {};
  const configured = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
  const sb = configured ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lget = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const must = res => { if (res.error) throw res.error; return res.data; };

  /* ---------------- translations ---------------- */
  const D = {
    fr: {
      notSetup:"Configuration manquante : renseignez SUPABASE_URL et SUPABASE_ANON_KEY dans le fichier config.js.",
      login:'Connexion', signup:'Créer un compte', email:'E-mail', password:'Mot de passe (6 caractères minimum)', fullName:'Nom complet',
      doLogin:'Se connecter', doSignup:'Créer mon compte', noAcct:"Pas encore de compte ? Créer un compte", haveAcct:'Déjà un compte ? Se connecter',
      confirmMail:'Compte créé. Vérifiez votre boîte e-mail pour confirmer, puis connectez-vous.',
      logout:'Déconnexion', tabT:"Groupes d'épargne", tabR:'Réservations', tabS:'Abonnement', tabA:'Admin',
      locked:'Cet outil nécessite un abonnement actif.', goSub:"Voir l'abonnement",
      langLbl:'Langue', curLbl:'Devise', hello:n=>`Bonjour ${n}`,
      newGroup:'Nouveau groupe', gName:'Nom du groupe', gCur:'Devise', gAmount:'Cotisation par membre', create:'Créer', noGroups:"Aucun groupe. Créez le premier ci-dessus.",
      tPot:n=>`Cagnotte du tour ${n}`, tRecv:'Reçoit ce tour', tColl:'Collecté', tRem:'Reste à collecter',
      tClose:'Clôturer le tour', tCloseNone:'Ajoutez au moins un membre.', tCloseWait:n=>`Le tour se clôture quand les ${n} cotisation(s) restantes sont reçues.`,
      tCloseReady:n=>`La clôture remet les statuts à zéro et passe le tour à ${n}.`,
      tAllPaid:'Tout le monde a payé', tLate:(n,a)=>`${n} : reste ${a}`,
      members:'Membres', pass:n=>`Passage n° ${n}`, recvNow:'Reçoit ce tour', paid:'Payé', pend:'En attente', mark:'Marquer payé', undo:'Annuler', remove:'Retirer',
      noMembers:'Aucun membre. Ajoutez le premier ci-dessous.', newMember:'Nom du nouveau membre', add:'Ajouter',
      history:'Tours terminés', noHist:"Aucun tour terminé pour l'instant.", roundN:n=>`Tour ${n}`, got:(w,a)=>`${w} a reçu ${a}`, done:'Terminé',
      reminder:'Rappel pour le groupe', copy:'Copier le message', copied:'Message copié.', copyFb:'Sélectionné. Copiez avec le menu de votre appareil.',
      msgPend:(g,r,a,l,w,p)=>`Bonjour à tous. Rappel pour « ${g} », tour ${r} : la cotisation est de ${a}.\nPas encore reçu de : ${l}.\nCe tour, ${w} reçoit ${p}. Merci de régler dès aujourd'hui.`,
      msgDone:(g,r,w,p)=>`Bonjour à tous. Toutes les cotisations du tour ${r} de « ${g} » sont reçues. ${w} reçoit ${p}. Merci à tous.`,
      delGroup:'Supprimer ce groupe', delSure:'Confirmer la suppression', cancel:'Annuler',
      services:'Services', sName:'Nom du service', sMin:'Durée (minutes)', sPrice:'Prix', noServices:"Ajoutez d'abord un service pour prendre des rendez-vous.",
      rDate:'Date', rSlots:'Créneaux', rService:'Service', rName:'Nom du client', rPhone:'Téléphone', book:'Réserver le créneau',
      pick:"Choisissez d'abord un créneau.", taken:'Ce créneau vient d\'être pris. Choisissez-en un autre.', booked:(n,t)=>`Réservé : ${n} à ${t}.`,
      appts:d=>`Rendez-vous · ${d}`, noAppts:'Aucun rendez-vous ce jour.', conf:'Confirmation', confH:'Confirmation client',
      rMsg:(n,s,d,t)=>`Bonjour ${n}, votre rendez-vous (${s}) est confirmé le ${d} à ${t}. Merci d'arriver 5 minutes avant. En cas d'empêchement, prévenez-nous. À bientôt !`,
      subH:'Votre abonnement', plan:{tontine:"Groupe d'épargne", reservations:'Réservations', pack:'Pack complet'},
      per:{tontine:'par mois, par compte', reservations:'par mois, par compte', pack:'par mois'},
      request:'Demander ce plan', requested:'Demande envoyée', active:d=>`Actif jusqu'au ${d}`, st:{pending:'En attente de paiement', active:'Actif', expired:'Expiré', cancelled:'Annulé'},
      payH:'Comment payer', pay:(n,l)=>`Envoyez le montant du plan par ${l} au ${n}, puis envoyez la capture du paiement sur WhatsApp en indiquant votre e-mail. Votre accès est activé après vérification.`,
      wa:'Envoyer la preuve sur WhatsApp', waText:e=>`Bonjour, je viens de payer mon abonnement Njangi Pro. Mon e-mail : ${e}`,
      noSubs:'Aucune demande pour le moment.',
      adminH:'Abonnements des clients', adminNone:'Aucune demande.', act30:'Activer 30 jours', off:'Désactiver', until:d=>`jusqu'au ${d}`,
      errAuth:'E-mail ou mot de passe incorrect.', errGeneric:'Une erreur est survenue. Réessayez.', saved:'Enregistré.'
    },
    en: {
      notSetup:'Missing setup: fill in SUPABASE_URL and SUPABASE_ANON_KEY in the config.js file.',
      login:'Log in', signup:'Create an account', email:'Email', password:'Password (6 characters minimum)', fullName:'Full name',
      doLogin:'Log in', doSignup:'Create my account', noAcct:'No account yet? Create one', haveAcct:'Already have an account? Log in',
      confirmMail:'Account created. Check your email to confirm it, then log in.',
      logout:'Log out', tabT:'Savings circles', tabR:'Bookings', tabS:'Subscription', tabA:'Admin',
      locked:'This tool needs an active subscription.', goSub:'View subscription',
      langLbl:'Language', curLbl:'Currency', hello:n=>`Hello ${n}`,
      newGroup:'New group', gName:'Group name', gCur:'Currency', gAmount:'Contribution per member', create:'Create', noGroups:'No groups yet. Create the first one above.',
      tPot:n=>`Round ${n} pot`, tRecv:'Receives this round', tColl:'Collected', tRem:'Still to collect',
      tClose:'Close the round', tCloseNone:'Add at least one member.', tCloseWait:n=>`The round can close once the ${n} remaining contribution(s) are in.`,
      tCloseReady:n=>`Closing resets all statuses and moves the round to ${n}.`,
      tAllPaid:'Everyone has paid', tLate:(n,a)=>`${n}: ${a} due`,
      members:'Members', pass:n=>`Payout #${n}`, recvNow:'Receives this round', paid:'Paid', pend:'Pending', mark:'Mark paid', undo:'Undo', remove:'Remove',
      noMembers:'No members yet. Add the first one below.', newMember:'New member name', add:'Add',
      history:'Completed rounds', noHist:'No completed rounds yet.', roundN:n=>`Round ${n}`, got:(w,a)=>`${w} received ${a}`, done:'Done',
      reminder:'Group reminder', copy:'Copy message', copied:'Message copied.', copyFb:'Selected. Copy it with your device menu.',
      msgPend:(g,r,a,l,w,p)=>`Hello everyone. Reminder for "${g}", round ${r}: the contribution is ${a}.\nNot received yet from: ${l}.\nThis round, ${w} receives ${p}. Please pay today.`,
      msgDone:(g,r,w,p)=>`Hello everyone. All contributions for round ${r} of "${g}" are in. ${w} receives ${p}. Thank you all.`,
      delGroup:'Delete this group', delSure:'Confirm deletion', cancel:'Cancel',
      services:'Services', sName:'Service name', sMin:'Duration (minutes)', sPrice:'Price', noServices:'Add a service first to take bookings.',
      rDate:'Date', rSlots:'Time slots', rService:'Service', rName:'Client name', rPhone:'Phone', book:'Book this slot',
      pick:'Pick a time slot first.', taken:'That slot was just taken. Pick another one.', booked:(n,t)=>`Booked: ${n} at ${t}.`,
      appts:d=>`Appointments · ${d}`, noAppts:'No appointments this day.', conf:'Confirmation', confH:'Client confirmation',
      rMsg:(n,s,d,t)=>`Hello ${n}, your appointment (${s}) is confirmed for ${d} at ${t}. Please arrive 5 minutes early. If you cannot make it, let us know. See you soon!`,
      subH:'Your subscription', plan:{tontine:'Savings circle', reservations:'Bookings', pack:'Full pack'},
      per:{tontine:'per month, per account', reservations:'per month, per account', pack:'per month'},
      request:'Request this plan', requested:'Request sent', active:d=>`Active until ${d}`, st:{pending:'Awaiting payment', active:'Active', expired:'Expired', cancelled:'Cancelled'},
      payH:'How to pay', pay:(n,l)=>`Send the plan amount by ${l} to ${n}, then send the payment screenshot on WhatsApp with your email. Your access is activated after verification.`,
      wa:'Send proof on WhatsApp', waText:e=>`Hello, I just paid my Njangi Pro subscription. My email: ${e}`,
      noSubs:'No requests yet.',
      adminH:'Customer subscriptions', adminNone:'No requests.', act30:'Activate 30 days', off:'Deactivate', until:d=>`until ${d}`,
      errAuth:'Wrong email or password.', errGeneric:'Something went wrong. Please try again.', saved:'Saved.'
    }
  };
  const PRICES = { XAF:{tontine:2000,reservations:5000,pack:6000}, EUR:{tontine:3,reservations:8,pack:9}, USD:{tontine:3.5,reservations:9,pack:10}, GBP:{tontine:2.5,reservations:6.5,pack:8} };
  const CURS = ['XAF','EUR','USD','GBP'];
  const HOURS = ['08:00','09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00'];

  const prefs = lget('njp-app-prefs', { lang: (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en', cur: 'XAF' });
  if (!D[prefs.lang]) prefs.lang = 'en';
  if (!CURS.includes(prefs.cur)) prefs.cur = 'XAF';
  const t = (k, ...a) => { const v = D[prefs.lang][k]; return typeof v === 'function' ? v(...a) : v; };
  const loc = () => prefs.lang === 'fr' ? 'fr-FR' : 'en-GB';
  const money = (n, cur) => new Intl.NumberFormat(loc(), { style:'currency', currency: cur || prefs.cur,
    minimumFractionDigits: ((cur || prefs.cur) === 'XAF' || Number.isInteger(Number(n))) ? 0 : 2, maximumFractionDigits: (cur || prefs.cur) === 'XAF' ? 0 : 2 }).format(Number(n));
  const pad = n => String(n).padStart(2, '0');
  const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const longDate = s => new Date(s + 'T12:00:00').toLocaleDateString(loc(), { weekday:'long', day:'numeric', month:'long' });
  const shortDate = iso => new Date(iso).toLocaleDateString(loc(), { day:'numeric', month:'short', year:'numeric' });
  const tom = new Date(); tom.setDate(tom.getDate() + 1);

  const st = { session:null, profile:null, subs:[], view:'tontine', authMode:'login', authMsg:'', authErr:'',
    groups:[], gid:null, members:[], history:[], confirmDel:false,
    services:[], bookings:[], date:dstr(tom), time:'', svc:'', msg:'', allSubs:[] };

  function toast(m, err) {
    const el = $('#toast'); el.textContent = m; el.className = err ? 'err' : ''; el.style.display = 'block';
    clearTimeout(toast.h); toast.h = setTimeout(() => { el.style.display = 'none'; }, 3500);
  }
  function fail(e) { console.error(e); toast((e && e.message) ? e.message : t('errGeneric'), true); }

  /* ---------------- access ---------------- */
  function hasAccess(p) {
    const now = Date.now();
    return st.subs.some(s => s.status === 'active' && s.expires_at && new Date(s.expires_at).getTime() > now && (s.plan === p || s.plan === 'pack'));
  }

  /* ---------------- data loading ---------------- */
  async function loadProfile() { st.profile = must(await sb.from('profiles').select('*').eq('id', st.session.user.id).single()); }
  async function loadSubs() { st.subs = must(await sb.from('subscriptions').select('*').eq('user_id', st.session.user.id).order('created_at', { ascending:false })); }
  async function loadGroup() {
    if (!st.gid) { st.members = []; st.history = []; return; }
    st.members = must(await sb.from('members').select('*').eq('group_id', st.gid).order('position').order('created_at'));
    st.history = must(await sb.from('rounds_history').select('*').eq('group_id', st.gid).order('round', { ascending:false }));
  }
  async function loadViewData() {
    if (st.view === 'tontine' && hasAccess('tontine')) {
      st.groups = must(await sb.from('groups').select('*').order('created_at'));
      if (!st.groups.some(g => g.id === st.gid)) st.gid = st.groups[0] ? st.groups[0].id : null;
      await loadGroup();
    }
    if (st.view === 'reservations' && hasAccess('reservations')) {
      st.services = must(await sb.from('services').select('*').order('created_at'));
      if (!st.services.some(s => s.id === st.svc)) st.svc = st.services[0] ? st.services[0].id : '';
      st.bookings = must(await sb.from('bookings').select('*').eq('date', st.date).order('time'));
    }
    if (st.view === 'admin' && st.profile && st.profile.is_admin) {
      st.allSubs = must(await sb.from('subscriptions').select('*, profiles(email, full_name)').order('created_at', { ascending:false }));
    }
  }
  async function refresh() { try { await loadViewData(); } catch (e) { fail(e); } render(); }
  async function afterLogin() {
    try {
      await loadProfile(); await loadSubs();
      if (!hasAccess('tontine') && hasAccess('reservations')) st.view = 'reservations';
      else if (!hasAccess('tontine') && !hasAccess('reservations')) st.view = 'subscription';
      await loadViewData();
    } catch (e) { fail(e); }
    render();
  }
  function resetData() { Object.assign(st, { profile:null, subs:[], groups:[], gid:null, members:[], history:[], services:[], bookings:[], allSubs:[], view:'tontine', msg:'', time:'' }); }
