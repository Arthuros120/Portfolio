class Component extends DCLogic {
  constructor(props) {
    super(props);
    let rm = false, sd = false;
    try {
      this.mq = window.matchMedia('(prefers-color-scheme: dark)'); sd = this.mq.matches;
      this.mqR = window.matchMedia('(prefers-reduced-motion: reduce)'); rm = this.mqR.matches;
      this.coarse = window.matchMedia('(pointer: coarse)').matches;
    } catch (e) {}
    /* sysRm : c'est le navigateur qui demande moins d'animations. reduced : la scène est fixe (navigateur ou bouton de la maquette).
       hint : personne n'a encore touché à la scène, la démonstration tourne. demo : son pointeur vient de cliquer.
       busy : le voilier est en route, les boutons attendent son arrivée. skyNight : il fait nuit dans le bandeau.
       wide : le texte de l'étape est posé dans le ciel, à côté du voilier. tight : la fenêtre est basse, le ciel aussi, les mots clés lui laissent la place.
       detail : l'étape dont la fiche est ouverte, sinon null. to : la halte visée. away : le voilier a quitté le port de départ, le nom y est resté.
       called : « Me contacter » a servi, il ne grossit plus.
       said : le port où une recommandation se dit, voilier amarré, sinon null. fit : l'étape dont la bulle a été mesurée. mini : la bulle entière n'y tient pas,
       il n'en reste que les guillemets. rec : laquelle des recommandations du port la bulle porte */
    this.state = { pos: 0, to: 0, theme: 'system', sysDark: sd, reduced: rm, sysRm: rm, hint: true, demo: false, busy: false, wide: false, tight: false, skyNight: sd, detail: null, away: false, called: false, said: null, open: null, heard: false, tease: false, fit: null, mini: false, rec: 0 };
    this.goal = 0;
    /* cinq rangées de vagues, du fond vers l'avant. RB : rangée du voilier et des ports, RM : rangée des bouées, au premier plan.
       PAR : part du défilement suivie par chaque rangée. Ce qui est loin glisse moins vite, c'est ce qui donne la profondeur */
    this.K = { N: 5, RB: 2, RM: 4,
      YF: [0.515, 0.565, 0.62, 0.73, 0.835],
      AMP: [5, 8, 13, 15, 17],
      LAM: [96, 136, 190, 236, 284],
      SH: [0.5, 0.56, 0.62, 0.64, 0.66],
      VEL: [-8, 14, -38, 26, -32],
      LEAN: [0, 0.15, 0.4, 0.42, 0.45],
      BOB: [1, 1.5, 2.5, 2.8, 3],
      PAR: [0.3, 0.55, 1, 1.08, 1.16]
    };
    this.tick = this.tick.bind(this);
    this.onScheme = (e) => { if (!this.dead) this.setState({ sysDark: !!e.matches }); };
    this.onMotion = (e) => { if (!this.dead) this.setState({ sysRm: !!e.matches, reduced: !!e.matches }); };
  }
  componentDidMount() {
    if (this.mq && this.mq.addEventListener) this.mq.addEventListener('change', this.onScheme);
    if (this.mqR && this.mqR.addEventListener) this.mqR.addEventListener('change', this.onMotion);
    this.boot();
  }
  componentDidUpdate() { this.boot(); this.sync(); this.follow(); this.focusDlg(); this.focusPort(); this.fitBub(); }
  /* le clavier ne perd pas sa place quand le port s'efface ou revient : du bouton du départ, le focus passe à la flèche suivante,
     et des flèches ou de la carte, il revient au bouton du départ. On attend que la page l'affiche : avant, la cible est encore cachée */
  focusPort() {
    const away = !!this.drawnAway; if (away === !!this.wasAway) return;
    this.wasAway = away;
    const a = document.activeElement; if (!a || !a.closest) return;
    const to = away ? (a.closest('.go, .id') ? '.arw.n' : '') : (a.closest('.arw, .mp') ? '.gob' : '');
    const el = to && document.querySelector(to); if (el) el.focus({ preventScroll: true });
  }
  /* la fiche d'une étape. opener : le bouton qui l'a ouverte. À l'ouverture, le focus va sur la fenêtre, comme sur le site ;
     à la fermeture, il revient à ce bouton. Ouverte depuis une recommandation (rec), elle se déroule jusqu'à elle */
  openAt(i, e, rec) {
    const o = e && e.currentTarget ? e.currentTarget : null;
    /* les guillemets posés au-dessus du quai doublent le lien du texte de l'étape : c'est à ce lien que le focus reviendra */
    this.opener = o && o.getAttribute && o.getAttribute('aria-hidden') === 'true' ? document.querySelector('.nrec') : o;
    this.toRec = !!rec; this.setState({ detail: i });
  }
  focusDlg() {
    const open = this.state.detail != null; if (open === !!this.wasOpen) return;
    this.wasOpen = open;
    if (open) { const go = () => { const d = document.querySelector('[data-dlg]'); if (d) { d.focus({ preventScroll: true }); const r = this.toRec && d.querySelector('[data-recs]'); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' }); } return !!d; }; if (!go()) requestAnimationFrame(go); return; }
    /* le lien des recommandations est recréé quand la page se redessine : s'il a changé, on reprend celui qui est affiché */
    let o = this.opener; this.opener = null;
    if (this.toRec && !(o && o.isConnected)) o = document.querySelector('.nrec');
    this.toRec = false;
    if (o && o.isConnected) o.focus({ preventScroll: true });
  }
  /* qui recommande, et où se tient sa tête dans la scène : une personne par recommandation. Au port, celle de la capitainerie puis ses collègues du quai ;
     à une bouée, la personne qui s'y agrippe. side : de quel côté du voilier elle se tient */
  spk(i) {
    const G = this.G, n = this.recsOf(i).length; if (!G || !n) return [];
    if (this.buoy(i)) { const g = this.grip(this.kinds[i]); if (!g) return []; const k = this.pinS() * 1.08, h = 29.5 * G.bs * 0.6, a = -g[2] * g[5], x = this.pinX(i) + (g[0] + g[2] * g[3]) * k + h * Math.sin(a); /* la bulle part de sa tête et s'étend à l'opposé du mât, qu'elle ne cache jamais */ return [{ x, y: G.base[this.K.RM] + g[4] * k - h * Math.cos(a), side: g[2], rt: g[2] < 0, by: true }]; }
    const pg = this.pierG(), first = this.kinds.indexOf('port') === i, at = first ? [-0.7, 0.66, 0.87] : [-0.7, 0.635, 0.79, 0.925], y = G.base[this.K.RB] + 2 + pg.top - 32 * G.bs * 0.6;
    return at.slice(0, n).map((a) => ({ x: this.pierX(i) + pg.L * a, y, side: a < 0 ? -1 : 1 }));
  }
  /* la petite bulle « ... » : au survol ou au focus, elle s'ouvre sur une invitation (en CSS) ; un clic, un appui ou Entrée ouvre la grande bulle de cette personne (open : son rang),
     que referment sa croix, Échap, un clic sur une autre personne ou le départ du voilier */
  bubTap(k) { this.setState({ open: this.state.open === k ? null : k, heard: true, tease: false }); }
  bubShut(back) { const k = this.state.open; if (k == null) return; this.setState({ open: null }); if (back && window.requestAnimationFrame) requestAnimationFrame(() => { const d = document.querySelectorAll('.bub.mini')[k]; if (d) d.focus({ preventScroll: true }); }); }
  bubKey(e) { if (e && e.key === 'Escape' && this.state.open != null) { e.stopPropagation(); this.bubShut(true); } }
  /* les recommandations d'une étape */
  recsOf(i) { const st = this.stops()[i]; return (st && st.recs) || []; }
  /* la grande bulle sort de la personne qui parle : posée au-dessus de sa tête, sa pointe sur elle. Elle s'étend du côté opposé au voilier, sans jamais passer sur le texte
     de l'étape. On la mesure une fois dans la page, encore cachée (fit retient laquelle). Si la place manque au-dessus, la fiche s'ouvre à sa place et un lien du texte la remplace (mini) */
  fitBub() {
    const s = this.state, G = this.G; if (!G || s.open == null) return;
    const key = s.pos + ':' + s.open; if (s.fit === key) return;
    const box = this.cv && this.cv.closest('.scene'), b = box && box.querySelector('[data-bub]'), a = this.spk(s.pos)[s.open]; if (!b || !a) return;
    const W = box.clientWidth, bw = Math.min(288, W - 16), put = (k, v) => box.style.setProperty('--' + k, Math.round(v) + 'px'); put('bw', bw);
    const h = b.offsetHeight, now = box.querySelector('.now'), lg = box.querySelector('.lg');
    const lo = G.wide ? G.tx1 + 8 : 8, bl = Math.max(lo, Math.min(W - 8 - bw, a.side < 0 ? a.x + 30 - bw : a.x - 30)), bt = a.y - 13 - (a.by ? 12 : 0) - h;
    const roof = G.wide ? (lg ? lg.offsetTop + lg.offsetHeight : 0) : (now ? now.offsetTop + now.offsetHeight : 0);
    if (bt < roof + 6 || a.x < bl + 14 || a.x > bl + bw - 14) { this.setState({ open: null, mini: true }); this.openAt(s.pos, null, true); return; }
    put('bl', bl); put('bt', bt); put('tl', a.x - bl);
    this.setState({ fit: key }); if (window.requestAnimationFrame) requestAnimationFrame(() => { if (!this.dead && b.isConnected) b.focus({ preventScroll: true }); });
  }
  componentWillUnmount() {
    this.dead = true;
    cancelAnimationFrame(this.raf); clearTimeout(this.bootT);
    if (this.ro) this.ro.disconnect();
    if (this.io) this.io.disconnect();
    if (this.cv) this.cv.__sea = null;
    if (this.mq && this.mq.removeEventListener) this.mq.removeEventListener('change', this.onScheme);
    if (this.mqR && this.mqR.removeEventListener) this.mqR.removeEventListener('change', this.onMotion);
  }
  dark() { const s = this.state; return s.theme === 'dark' || (s.theme === 'system' && s.sysDark); }

  /* ---------- les haltes du voyage, de la plus ancienne à aujourd'hui : un point de départ, les étapes reprises du CV, puis l'escale à venir.
     kind dit quel repère les marque en mer : start (le ponton du départ), job (job étudiant), school (formation), intern (stage) sont des bouées,
     biz (son entreprise) est une barque amarrée parmi les bouées, port (un vrai emploi) est un port où le voilier s'amarre, call est le port qui reste à construire.
     short est son titre court, sur la carte ; a et b bornent sa période en années décimales (b absent : un jalon, b à 0 : en cours) ;
     lane est la ligne que sa période suit en mer (0 emploi, 1 et 2 formation, 3 stage, 4 job étudiant ; l'entreprise prend la 1, libre depuis la fin du DUT) ; abroad signale une étape à l'étranger ;
     it, une étape où il fait de l'informatique : un Mac est alors posé sur le rouf du voilier ; back, le décor qui se lève au loin pour
     illustrer son secteur d'activité, ou l'école pour une formation ---------- */
  stops() {
    if (this.STOPS) return this.STOPS;
    const EDF = 'Énergie, distribution d’électricité (grand compte, groupe EDF)';
    return (this.STOPS = [
      { kind: 'start', cat: 'Départ', short: 'Départ', title: 'Port de départ', line: '', org: '', dates: '', from: '2020', a: 2020.5, lane: -1, place: '', tags: [] },
      { kind: 'job', cat: 'Job étudiant', short: 'Jules & John', title: 'Emploi étudiant en restauration rapide', org: 'Jules & John', dates: '09/2020 – 05/2022', from: '09/2020', a: 2020.667, b: 2022.375, lane: 4, place: 'Pornic',
        tags: ['Service', 'Coordination d’équipe'], sect: 'Restauration rapide', back: 'Food',
        sum: 'Premier emploi, tenu en parallèle des études\u00a0: en activité sans interruption depuis 2020.',
        more: ['Service en restauration rapide.', 'Coordination d’équipe en période d’affluence.'] },
      { kind: 'school', cat: 'Formation', short: 'Bac', title: 'Baccalauréat, spécialité informatique', org: 'Lycée La Colinière', dates: '2021', from: '2021', a: 2021.5, lane: 1, place: 'Nantes', tags: [], it: true, back: 'School',
        sum: 'Obtenu en 2021, avec la spécialité informatique.' },
      { kind: 'school', cat: 'Formation', short: 'DUT', title: 'DUT Informatique', org: 'IUT de Nantes', dates: '09/2021 – 06/2023', from: '09/2021', a: 2021.667, b: 2023.5, lane: 1, place: '', tags: ['Double cursus'], it: true, back: 'School',
        sum: 'Deux ans à l’IUT de Nantes, en double cursus avec le cycle d’ingénieur de Polytech Nantes.' },
      { kind: 'school', cat: 'Formation', short: 'Polytech', title: 'Formation d’ingénieur en informatique', org: 'Polytech Nantes', dates: '09/2021 – 10/2026', from: '09/2021', a: 2021.667, b: 2026.833, lane: 2, place: '', it: true, back: 'School',
        tags: ['Spécialité IDIA', 'Data', 'IA', 'Double cursus', 'Alternance'],
        sum: 'Cinq ans de formation d’ingénieur, spécialité IDIA (Data & IA)\u00a0: en double cursus avec le DUT, puis en alternance chez Enedis.',
        more: ['De 2021 à 2023, double cursus avec le DUT Informatique.', 'De 2023 à 2026, alternance chez Enedis.'] },
      { kind: 'job', cat: 'Job étudiant', short: 'Castorama', title: 'Emploi étudiant en magasin de bricolage', org: 'Castorama La Beaujoire', dates: '05/2022 – 08/2023', from: '05/2022', a: 2022.375, b: 2023.667, lane: 4, place: 'Nantes',
        tags: ['Conseil client', 'Identification des besoins'], sect: 'Grande distribution, bricolage', back: 'Diy',
        sum: 'Seize mois en magasin de bricolage, toujours en parallèle des études.',
        more: ['Conseil client.', 'Identification des besoins et proposition de solutions adaptées.'],
        recs: [{ by: 'Prénom Nom', role: 'Responsable de rayon, Castorama', letter: 'pdf', size: '96 Ko' }] },
      { kind: 'intern', cat: 'Stage', short: 'Isilog', title: 'Stagiaire Analyste-Programmeur', org: 'Isilog', dates: '04/2023 – 06/2023', from: '04/2023', a: 2023.25, b: 2023.5, lane: 3, place: 'Nantes', it: true,
        tags: ['Analyse des besoins', 'Conception', 'Tests', 'Maintenance applicative'], sect: 'Édition de logiciels ITSM', back: 'Soft',
        sum: 'Trois mois de stage chez un éditeur de logiciels ITSM, à concevoir et améliorer des fonctionnalités.',
        more: ['Analyse des besoins, conception et amélioration de fonctionnalités.', 'Correction d’anomalies, tests et maintenance applicative.'] },
      { kind: 'job', cat: 'Job étudiant', short: 'Intérim', title: 'Intérimaire magasinier en usine', org: 'Mission d’intérim', dates: '09/2023', from: '09/2023', a: 2023.667, b: 2023.75, lane: 4, place: '',
        tags: ['Magasinier', 'Industrie'], sect: 'Industrie', back: 'Plant',
        sum: 'Un mois de mission comme magasinier en usine, juste avant le début de l’alternance chez Enedis.' },
      { kind: 'port', cat: 'Emploi', short: 'Enedis', title: 'Apprenti Ingénieur Logiciel Data IA', org: 'Enedis', dates: '10/2023 – 09/2026', from: '10/2023', a: 2023.75, b: 2026.75, lane: 0, place: 'Nantes', it: true,
        tags: ['Alternance', 'Pilotage de MonOrga', 'Nuxt', 'TypeScript', 'AdonisJS', 'PostgreSQL'], sect: EDF, back: 'Grid',
        sum: 'Trois ans d’alternance, à piloter MonOrga\u00a0: une application web interne d’accès à l’organisation et aux contacts de près de 40\u00a0000 collaborateurs.',
        more: ['Recueil et analyse des besoins métier, traduction en fonctionnalités et suivi jusqu’au déploiement en production.',
          'Coordination des contributeurs et encadrement de développeurs, suivi des priorités.',
          'Tests et recette\u00a0: tests automatisés, validation avant mise en production.',
          'Accompagnement des utilisateurs et conduite du changement.',
          'Full-stack\u00a0: Nuxt, Vue.js, TypeScript, AdonisJS, PostgreSQL, API.',
          'Industrialisation\u00a0: Docker, GitLab CI/CD, AWS (ECS, ECR, RDS).'],
        /* les recommandations de l'étape, données d'exemple. q : la phrase courte. by : l'auteur tel qu'il choisit d'apparaître (nom complet, prénom et initiale,
           ou rien : son rôle seul). letter : 'pdf' s'il accepte que sa lettre soit publiée, 'ask' si elle s'obtient sur demande, rien s'il n'y a pas de lettre */
        recs: [{ q: 'Arthur a mené MonOrga du besoin à la mise en production, avec méthode et sang-froid.', by: 'Prénom Nom', role: 'Maître d’apprentissage, Enedis', letter: 'pdf', size: '120 Ko' },
          { q: 'Un coéquipier fiable : il explique, il documente et il livre ce qu’il a promis.', by: 'Prénom N.', role: 'Collègue de l’équipe MonOrga', letter: 'ask' }] },
      /* l'entreprise : son activité de DJ menée à son compte depuis janvier 2025 (date donnée le 14/12), en parallèle de Polytech et de l'alternance. Elle est toujours en cours, à rythme très réduit (son message du 14/12 au soir) : une période ouverte, comme le poste actuel */
      { kind: 'biz', cat: 'Entreprise', short: 'DJ', title: 'DJ et entrepreneur', org: 'À mon compte', dates: '01/2025 – aujourd’hui', from: '01/2025', a: 2025, b: 0, lane: 1, place: 'Nantes',
        tags: ['Prospection', 'Négociation', 'Gestion', 'Communication'], sect: 'Musique, événementiel', back: 'Club',
        sum: 'Derrière les platines, en parallèle de Polytech et de l’alternance chez Enedis : une activité de DJ menée comme une petite entreprise. Aujourd’hui, elle continue à un rythme très réduit.',
        more: ['Des scènes marquantes : le Warehouse à Nantes, le Prohibition pendant la Fête de la musique, l’after de Caballero & JeanJass.',
          'Jusqu’à trois dates certaines semaines, en plus des 35 heures chez Enedis et des cours.',
          'Côté entreprise : trouver des dates, démarcher, négocier les contrats, gérer les clients, la comptabilité et la communication.',
          'Ce que j’en retiens : prioriser, convaincre, gérer la pression et les imprévus, décider et persévérer.'] },
      { kind: 'intern', cat: 'Stage', short: 'Miami', title: 'Software Engineer Intern', org: 'LifespanningRx', dates: '08/2025 – 10/2025', from: '08/2025', a: 2025.583, b: 2025.833, lane: 3, place: 'Miami, États-Unis', abroad: true, it: true,
        tags: ['Stage en anglais', 'Marketplace', 'Conventions de code', 'Tests'], sect: 'Santé et bien-être', back: 'Miami',
        sum: 'Trois mois en immersion à Miami, en anglais\u00a0: développement d’une marketplace de réservation de prestations bien-être.',
        more: ['Analyse des besoins, développement de fonctionnalités, correction d’anomalies, tests.', 'Mise en place de conventions de code pour améliorer la qualité et la maintenabilité.'] },
      { kind: 'port', cat: 'Emploi', short: 'Chef de projet', title: 'Chef de projet', org: 'Enedis', dates: '11/2026 – aujourd’hui', from: '11/2026', a: 2026.833, b: 0, lane: 0, place: 'Nantes', it: true,
        tags: ['Pilotage de projets', 'Applications web internes'], sect: EDF, back: 'Grid',
        sum: 'Dans la continuité de mon alternance\u00a0: je pilote des projets d’applications web internes.',
        recs: [{ q: 'Avec lui, on sait toujours où en est le projet et ce qu’il reste à faire.', by: '', role: 'Responsable de pôle, Enedis' }] },
      /* la dernière halte n'est pas une étape : c'est un port encore à construire, celui de la personne qui lit */
      { kind: 'call', cat: 'Prochaine escale', short: 'Et vous\u00a0?', title: 'Et si je faisais escale chez vous\u00a0?', line: 'La suite du voyage reste à écrire.', org: '', dates: '', from: 'demain', lane: 0, place: '', it: true, back: 'Call', tags: ['Chef de projet technique', 'AMOA', 'Développeur full-stack'],
        sum: 'Je vise un poste de chef de projet technique, d’AMOA ou de développeur full-stack, auprès de grands comptes.' }
    ]);
  }
  /* le temps du voyage. Pour chaque halte, a est son début et end sa fin (un jalon finit quand il commence, un poste en cours ne finit pas),
     pt dit si c'est un jalon. n : le nombre d'étapes. En mer, les haltes se suivent à distance égale : le temps s'étire ou se resserre
     de l'une à l'autre. rank(t) dit où tombe une date entre deux haltes, et to où finit la période de chaque étape, en nombre de haltes
     (une période en cours file vers l'escale) */
  tl() {
    if (this.TL) return this.TL;
    const list = this.stops(), n = list.length - 2, d = new Date(), now = Math.max(2026.95, d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12);
    const rows = list.map((s) => s.kind === 'call' ? { a: now + 1.45, end: Infinity, pt: false, lane: s.lane }
      : { a: s.a, end: s.b == null ? s.a : s.b || Infinity, pt: s.b == null, lane: s.lane });
    const at = rows.map((r) => r.a);
    const rank = (t) => { let k = 0; for (let j = 1; j <= n; j++) if (at[j] <= t + 1e-6) k = j; return k >= n ? n : k + (t - at[k]) / (at[k + 1] - at[k]); };
    const to = rows.map((r, i) => { if (i < 1 || i > n || r.pt) return i; if (r.end === Infinity) return n + 0.62; const v = Math.max(i, rank(r.end)); return v > i && Math.abs(v - Math.round(v)) < 0.02 ? Math.round(v) - 0.13 : v; });
    return (this.TL = { now, rows, at, to, n });
  }
  /* ce qui se déroulait pendant l'étape i : les périodes qui croisent la sienne. Le départ et l'escale n'en ont pas */
  along(i) {
    const TL = this.tl(), R = TL.rows, me = R[i], out = []; if (!me || i < 1 || i > TL.n) return out;
    for (let j = 1; j <= TL.n; j++) { if (j === i) continue; const o = R[j]; if (o.a < (me.pt ? me.a + 0.001 : me.end) && me.a < (o.pt ? o.a + 0.001 : o.end)) out.push(j); }
    return out;
  }
  /* les périodes, telles que la carte les trace sous les noms des haltes. Chaque étape qui dure y tire un trait, de sa halte jusqu'à
     l'endroit où elle finit. Les traits se rangent sur la première ligne libre, en partant du haut : quatre lignes suffisent.
     st : où tombe le trait, et la part de la vague qu'on en garde. se : où tombe ce qui le finit. Un poste en cours file vers l'escale */
  mapPer() {
    if (this.MP) return this.MP;
    const TL = this.tl(), N = TL.n + 2, ends = [], out = [], pc = (v) => (v * 100).toFixed(2) + '%';
    for (let i = 1; i <= TL.n; i++) {
      const r = TL.rows[i]; if (r.pt) continue;
      let l = 0; while (ends[l] != null && ends[l] > i - 0.1) l++;
      const open = r.end === Infinity, to = open ? TL.n + 0.74 : TL.to[i], y = (3.5 + l * 5.5) + 'px'; ends[l] = open ? 99 : to;
      const a = (i + 0.5) / N, b = (to + 0.5) / N;
      out.push({ i, open, st: 'top:' + y + ';clip-path:inset(-3px ' + pc(1 - b) + ' -3px ' + pc(a) + ')', se: 'top:' + y + ';left:' + pc(b) });
    }
    return (this.MP = out);
  }
  frEl() { if (!this.fr || !this.fr.isConnected) this.fr = document.querySelector('[data-map]'); return this.fr; }
  /* sur un écran étroit, la carte défile : elle garde le voilier en vue */
  follow() {
    const el = this.frEl(), sc = el && el.closest('.mp-scroll'); if (!sc || this.fzPos === this.state.pos) return;
    this.fzPos = this.state.pos;
    if (sc.scrollWidth <= sc.clientWidth + 2) return;
    const x = ((this.state.pos + 0.5) / this.stops().length) * el.clientWidth;
    sc.scrollTo({ left: Math.max(0, x - sc.clientWidth * 0.5), behavior: this.state.reduced ? 'auto' : 'smooth' });
  }

  /* ---------- outils ---------- */
  hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  smooth(q) { q = q < 0 ? 0 : q > 1 ? 1 : q; return q * q * (3 - 2 * q); }
  ease(q) { const s = q * q * (3 - 2 * q); return s + (1 - Math.pow(1 - q, 3) - s) * 0.55; }
  /* du monde vers l'écran. f : part du défilement suivie par le plan (1 pour le voilier) */
  sx(xw, f) { return this.G.fx + (xw - this.S.cam) * (f == null ? 1 : f); }
  /* un rectangle aux coins arrondis, avec un simple rectangle pour les navigateurs qui ne savent pas faire */
  rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); }
  /* palette du site, et rien d'autre : sky (primary) et slate (neutral), de jour et de nuit.
     Entre les deux, le temps d'un coucher ou d'un lever de soleil, chaque couleur glisse de l'une à l'autre */
  pal() {
    if (!this.PAL) {
      this.PAL = {
        light: { sky: ["#f9fcff", "#f0f8ff", "#dcf0ff"], sun: "#ffffff", ring: "#a3d0f3", star: "#ffffff",
          sea: ["#d8eefe", "#c7e6fe", "#b3defd", "#9fd5fc", "#88cbfb"], seaLo: ["#e6f4ff", "#d8eefe", "#c9e7fe", "#b7dffd", "#5fbbf8"], cap: "#ffffff", capA: 0.95,
          coast: "#bdd1e3", isle: "#97b0c9", isle2: "#667c94", mill: "#97aac0",
          lh: "#506177", lhBand: "#ffffff", lhCap: "#0f172b", lhLight: "#00a6f4", lhOff: "#90a1b9", beam: "#00a6f4", beamA: 0.16,
          hull: "#0f172b", sail: "#00a6f4", jib: "#9dd4fc", win: "#b1ddfd", coat: "#00a6f4", head: "#0f172b", hat: "#00a6f4", hat2: "#0069a8", flag: "#00a6f4",
          shade: "#0f172b", shadeA: 0.14, foam: "#ffffff", wind: "#3072a3", windA: 0.7,
          pin: "#ffffff", pinTx: "#0f172b", pinOn: "#00a6f4", pinOnTx: "#0f172b", band: "#cad5e2", lamp: "#90a1b9",
          pier: "#ffffff", pierTop: "#cad5e2", pile: "#62748e", ghost: "#0084d1", rope: "#51647e", ropeA: 0.8,
          crew: ["#45556c", "#90a1b9", "#62748e", "#314158"], cloud: "#e3f1fd", gull: "#62748e", farSail: "#ffffff", farJib: "#e6eff8", farHull: "#7b90a9",
          city: ["#cbdaea", "#aabdd2"], palm: "#7f95ae", sign: "#ffffff", haze: 0.44, whale: "#4d6583", fish: "#3d9be2", fishA: 0.42, fishJ: "#506177",
          mac: "#0f172b", mac2: "#90a1b9", macScr: "#ffffff", macTx: "#0084d1", macDot: "#90a1b9" },
        dark: { sky: ["#101b30", "#122138", "#152b45"], sun: "#e2e8f0", ring: "#275d81", star: "#ffffff",
          sea: ["#162e48", "#183a58", "#1b486a", "#1c567c", "#1d6590"], seaLo: ["#14263f", "#162f4a", "#183a58", "#1a4466", "#1a4364"], cap: "#e2e8f0", capA: 0.5,
          coast: "#253a54", isle: "#375370", isle2: "#5c758d", mill: "#3c516b",
          lh: "#cad5e2", lhBand: "#45556c", lhCap: "#ffffff", lhLight: "#00bcff", lhOff: "#62748e", beam: "#74d4ff", beamA: 0.22,
          hull: "#ffffff", sail: "#00bcff", jib: "#1d638d", win: "#00bcff", coat: "#00bcff", head: "#ffffff", hat: "#00bcff", hat2: "#0084d1", flag: "#00bcff",
          shade: "#020618", shadeA: 0.3, foam: "#e2e8f0", wind: "#94d3f9", windA: 0.85,
          pin: "#0f172b", pinTx: "#ffffff", pinOn: "#00bcff", pinOnTx: "#0f172b", band: "#45556c", lamp: "#62748e",
          pier: "#62748e", pierTop: "#90a1b9", pile: "#3b4d66", ghost: "#00bcff", rope: "#a9b8cc", ropeA: 0.8,
          crew: ["#90a1b9", "#cad5e2", "#62748e", "#a9b8cc"], cloud: "#182d48", gull: "#90a1b9", farSail: "#4d6a88", farJib: "#35506e", farHull: "#9fb1c6",
          city: ["#1e324c", "#2a425f"], palm: "#476180", sign: "#74d4ff", haze: 0.46, whale: "#4a6482", fish: "#2f7fb0", fishA: 0.5, fishJ: "#cad5e2",
          mac: "#0f172b", mac2: "#90a1b9", macScr: "#dff2fe", macTx: "#0069a8", macDot: "#62748e" }
      };
      const rgb = (v) => typeof v === 'string' ? [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)] : Array.isArray(v) ? v.map(rgb) : v;
      this.RGB = { light: {}, dark: {} };
      for (const t of ['light', 'dark']) for (const k in this.PAL[t]) this.RGB[t][k] = rgb(this.PAL[t][k]);
    }
    const n = this.S ? this.S.nE : (this.dark() ? 1 : 0);
    if (n <= 0.002) return this.PAL.light;
    if (n >= 0.998) return this.PAL.dark;
    if (this.mixN === n) return this.mixP;
    /* une couleur qui s'assombrit perd son rouge d'abord et son bleu en dernier : entre le jour et la nuit, le ciel et la mer
       passent par l'heure bleue au lieu de virer au gris. Une couleur qui s'éclaircit (la coque, les bouées) glisse tout droit */
    const A = this.RGB.light, B = this.RGB.dark, out = {}, nr = Math.pow(n, 0.6), nb = Math.pow(n, 1.6);
    const mx = (a, b) => {
      if (typeof a === 'number') return a + (b - a) * n;
      if (typeof a[0] !== 'number') return a.map((v, j) => mx(v, b[j]));
      const dn = a[0] + a[1] + a[2] > b[0] + b[1] + b[2];
      return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * (dn ? nr : n)) + ',' + Math.round(a[1] + (b[1] - a[1]) * n) + ',' + Math.round(a[2] + (b[2] - a[2]) * (dn ? nb : n)) + ')';
    };
    for (const k in A) out[k] = mx(A[k], B[k]);
    this.mixN = n; this.mixP = out;
    return out;
  }

  /* ---------- canvas : branchement, taille, boucle ---------- */
  boot() {
    if (this.dead) return;
    if (this.cv && this.cv.isConnected) return;
    let cv = null;
    document.querySelectorAll('canvas[data-sea]').forEach((el) => { if (!cv && (!el.__sea || el.__sea === this || el.__sea.dead)) cv = el; });
    if (!cv) { clearTimeout(this.bootT); this.tries = (this.tries || 0) + 1; if (this.tries < 80) this.bootT = setTimeout(() => this.boot(), 100); return; }
    cv.__sea = this; this.cv = cv; this.ctx = cv.getContext('2d');
    if (this.ro) this.ro.disconnect();
    if (this.io) this.io.disconnect();
    if (window.ResizeObserver) { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(cv); }
    this.vis = true;
    if (window.IntersectionObserver) { this.io = new IntersectionObserver((en) => { this.vis = en[en.length - 1].isIntersecting; if (this.vis) this.kick(); }); this.io.observe(cv); }
    this.P2 = {
      main: new Path2D('M2 -131 L2 -43.5 L-44 -41.5 C-37 -73 -20 -108 2 -131 Z'),
      jib: new Path2D('M8 -119 L56 -23 C40 -22 22 -25 9 -31 C13 -60 12 -92 8 -119 Z'),
      hull: new Path2D('M-52 -17 C-30 -11 20 -11 58 -23 C52 -8 34 8 6 10 C-20 12 -42 8 -49 -4 Z'),
      cabin: new Path2D('M-20 -12 L-17 -25 Q-16.5 -27 -14 -27 L15 -27 Q18.5 -27 20 -24.5 L26 -12 Z'),
      /* les bouées partagent le même flotteur. Formation : une tourelle, sa coiffe et un feu sous son toit */
      float: new Path2D('M-20 -1 a7 7 0 0 1 7 -7 h26 a7 7 0 0 1 7 7 a7 7 0 0 1 -7 7 h-26 a7 7 0 0 1 -7 -7 Z'),
      can: new Path2D('M-12.5 -8 L-9 -35.4 Q-8.5 -39 -5 -39 L5 -39 Q8.5 -39 9 -35.4 L12.5 -8 Z'),
      cap: new Path2D('M-9.43 -32 L-9 -35.4 Q-8.5 -39 -5 -39 L5 -39 Q8.5 -39 9 -35.4 L9.43 -32 Z'),
      roof: new Path2D('M-5.6 -52.4 L0 -58 L5.6 -52.4 Z'),
      /* job étudiant : un bidon trapu, coiffé d'un fanion. Stage : un cône, coiffé d'un voyant */
      drum: new Path2D('M-13 -8 L-13 -30.5 Q-13 -34 -9.5 -34 L9.5 -34 Q13 -34 13 -30.5 L13 -8 Z'),
      drumCap: new Path2D('M-13 -27.5 L-13 -30.5 Q-13 -34 -9.5 -34 L9.5 -34 Q13 -34 13 -30.5 L13 -27.5 Z'),
      cone: new Path2D('M-13.8 -8 L-2.4 -42 Q0 -46.6 2.4 -42 L13.8 -8 Z'),
      coneCap: new Path2D('M-5.75 -32 L-2.4 -42 Q0 -46.6 2.4 -42 L5.75 -32 Z'),
      /* l'entreprise : une barque. Sa coque, son liston, et sa carène sombre, de la couleur des flotteurs */
      skiff: new Path2D('M-23.5 -19.5 L24.5 -21.5 Q23.5 -8 15.5 2.5 Q13.8 4.6 11 4.6 L-15.5 4.6 Q-19.6 4.6 -20.6 0.6 Z'),
      skiffCap: new Path2D('M-23.5 -19.5 L24.5 -21.5 L24.05 -17.4 L-22.9 -15.4 Z'),
      skiffKeel: new Path2D('M-21.05 -2.5 L18.8 -2.5 Q17.4 0.2 15.5 2.5 Q13.8 4.6 11 4.6 L-15.5 4.6 Q-19.6 4.6 -20.6 0.6 Z'),
      /* le pointeur de la démonstration */
      cursor: new Path2D('M0 0 L0 16.5 L4.4 12.6 L7.3 19 L9.9 17.8 L7.1 11.6 L12.6 11.4 Z')
    };
    this.resize();
  }
  resize() {
    const cv = this.cv; if (!cv) return;
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    const K = this.K, dpr = Math.min(2, window.devicePixelRatio || 1), old = this.G;
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    /* le haut de la scène. Sur grand écran (wide), elle commence sous la carte et le texte se pose dans le ciel, à côté du voilier.
       Sinon le haut du ciel est réservé au texte (zone) et la scène se joue dessous : c'est la feuille de style qui décide, la scène s'y adapte */
    const box = cv.closest('.scene'), mm = box && box.querySelector('[data-mm]'), sky = box && box.querySelector('[data-sky]');
    const mmB = mm ? mm.offsetTop + mm.offsetHeight + 4 : 0, zone = sky ? sky.offsetHeight : 0, wide = !!sky && !zone, top = zone || mmB, Hs = H - top;
    /* la taille du voilier suit la largeur de la fenêtre, puis sa hauteur : dans un bandeau plus haut, il grandit un peu pour garder sa place de vedette */
    const len = Math.min(this.clamp(W * 0.16, 100, 185 + this.clamp((Hs - 526) * 0.3, 0, 30)), (Hs * K.YF[K.RB] - 18) / 1.382), u = len / 164, us = 0.55 + 0.45 * u;
    this.kinds = this.stops().map((s) => s.kind);
    /* les étapes menées à l'étranger */
    this.abr = this.stops().map((s, i) => (s.abroad ? i : -1)).filter((i) => i >= 0);
    /* le monde : une halte tous les D pixels. La vue reste centrée (fx) sur la halte en cours. D garde la longueur de deux pontons :
       deux ports voisins ne se chevauchent jamais. Au repos, les bouées voisines s'arrêtent nettement dans le bandeau quand il est assez large,
       hors champ sinon : jamais derrière une flèche */
    const dIn = 0.431 * W - 86, dMin = len * 2.05, D = dIn >= dMin ? Math.min(460, dIn) : Math.max(dMin, 0.431 * W + 21), bx = [];
    for (let i = 0; i < this.kinds.length; i++) bx.push(i * D);
    const tight = wide && Hs < 500;
    /* la carte tient le haut du bandeau, au-dessus du voilier : la scène se joue sous elle, sur la hauteur Hs.
       ex : là où finit la période de chaque étape. lp : l'écart entre deux lignes de flotteurs. l0 et pl : la profondeur de la première
       ligne des bouées et de celle des ports, toutes sous le creux des vagues de leur rangée */
    const lp = this.clamp(Hs * 0.026, 7.5, 13);
    this.G = { W, H, top, Hs, dpr, len, u, us, wide, bs: len / 110, D, fx: W * 0.5, bx, ex: this.tl().to.map((v) => v * D), lp,
      base: K.YF.map((f) => top + Hs * f), A: K.AMP.map((a) => a * us), L: K.LAM.map((l) => l * us), bob: K.BOB.map((b) => b * us) };
    /* là où la démonstration vient cliquer : derrière le voilier, à mi-hauteur des voiles. L'étiquette s'y accroche.
       Sur un écran étroit, le soleil se lève à gauche : le clic se rapproche du voilier pour ne pas tomber dessus */
    this.G.hx = Math.max(34, this.G.fx - len * (wide ? 1.15 : 0.84)); this.G.hy = this.G.base[K.RB] - len * (wide ? 0.5 : 0.64);
    /* qui prend la parole au port : la personne postée près de la capitainerie. rx, ry : le haut de sa casquette quand le voilier est à quai */
    const pg = this.pierG(); this.G.rx = this.G.fx - pg.L * 0.7; this.G.ry = this.G.base[K.RB] + 2 + pg.top - 32 * this.G.bs * 0.6;
    /* la colonne que le texte de l'étape occupe dans le ciel : les étoiles la laissent libre. ix1 : jusqu'où va le nom, au port de départ */
    this.G.tx0 = wide ? Math.max(16, W / 2 - 624) - 14 : -1; this.G.tx1 = wide ? this.G.tx0 + Math.min(400, W * 0.31) + 28 : -1; this.G.ix1 = wide ? W / 2 - 98 : -1;
    /* les repères que la feuille de style attend : le clic de la démonstration (hx, hy), l'horizon (hz), la ligne d'eau du voilier (wy),
       le bas de la carte (mm) et le haut de la scène (st) */
    const band = cv.parentNode;
    if (band && band.style) for (const [k, v] of [['--hx', this.G.hx], ['--hy', this.G.hy], ['--hz', this.G.base[0]], ['--wy', this.G.base[K.RB]]]) band.style.setProperty(k, Math.round(v) + 'px');
    if (box && box.style) { if (mmB) box.style.setProperty('--mm', Math.round(mmB) + 'px'); box.style.setProperty('--st', Math.round(top) + 'px'); for (const v of ['rx', 'ry']) box.style.setProperty('--' + v, Math.round(this.G[v]) + 'px'); }
    this.G.l0 = this.G.A[K.RM] + this.G.bob[K.RM] + (lp >= 11 ? 8 : 6); this.G.pl = this.G.A[K.RB] + this.G.bob[K.RB] + 5;
    /* la rangée des bouées remonte s'il le faut : ses quatre lignes de flotteurs tiennent toujours au-dessus du bord du bandeau.
       ps : dans une fenêtre basse, les bouées rapetissent un peu pour ne pas toucher la coque */
    this.G.base[K.RM] = Math.min(this.G.base[K.RM], H - (this.G.l0 + 3 * lp + Math.max(6.2, lp * 0.62) + 7));
    this.G.ps = wide ? this.clamp(Hs / 520, 0.85, 1) : 1;
    this.G.far = this.lay();
    if (!this.S) {
      this.S = { t: 3, x: bx[this.state.pos], cam: bx[this.state.pos], y: null, ph: [0, 40, 90, 150, 20], gale: 0, galeT: 0, spin: 0, ang: 0, angV: 0, pit: 0, face: 1, faceT: 1, sq: 0, idle: 9, v: 0, prog: 0, acc: 0, move: null, queue: [], gusts: [], parts: [], pop: [], night: 0, nightT: 0, nE: 0, hs: null, hm: null, moor: 0, demo: null, demoT: null,
        gr: this.grow(this.state.pos), grT: this.grow(this.state.pos), gpT: -9, gpD: 1, lean: 0, til: 0, look: 1, wav: 0, hail: 3.9, crewAt: null, crewT: -99, byeAt: null, byeT: -99, aw: 0, fish: null, fishT: 9, whale: null, whaleT: 9,
        bw: 0, bwE: 0, bwT: 0, bwD: 1, bwK: 1, bwX: 0, acc2: 0, splash: [], mac: 0, macT: 0, grad: 0, gradT: 0 };
      this.S.mac = this.S.macT = this.stops()[this.state.pos].it ? 1 : 0;
      this.S.grad = this.S.gradT = this.kinds[this.state.pos] === 'school' ? 1 : 0;
      this.S.prog = this.clamp(this.S.cam / bx[bx.length - 1], 0, 1);
      this.S.night = this.S.nightT = this.S.nE = this.wantNight();
    } else if (old && old.W === W && old.D === D) this.S.y = null;
    /* la largeur a changé : les haltes ne sont plus aux mêmes endroits, le voilier est reposé à la sienne. Si seule la hauteur bouge,
       une traversée en cours continue */
    else { const S = this.S; S.move = null; S.queue = []; S.x = S.cam = bx[this.goal]; S.y = null; S.parts = []; S.gusts = []; S.splash = []; S.whale = null; S.bw = S.bwE = 0; }
    const patch = {};
    if (!this.S.move && !this.S.queue.length && this.state.pos !== this.goal) patch.pos = this.goal;
    if (this.state.wide !== wide) patch.wide = wide;
    if (this.state.tight !== tight) patch.tight = tight;
    /* la fenêtre a changé de taille : la bulle de recommandation sera mesurée de nouveau */
    if (this.state.fit != null) patch.fit = null;
    if (patch.pos != null || patch.wide != null || patch.tight != null || patch.fit === null) this.setState(patch);
    if (this.state.reduced || !this.raf) { this.update(0); this.paint(); }
    this.kick();
  }
  /* il fait jour en thème clair et nuit en thème sombre, d'un bout à l'autre : le voyage ne change pas l'heure */
  wantNight() { return this.dark() ? 1 : 0; }
  /* le temps qui passe, c'est le marin qui le montre : il grandit à chaque étape. 0 au départ, 1 à la dernière */
  grow(i) { const n = this.kinds ? this.kinds.length - 2 : 10; return this.clamp(i / Math.max(1, n), 0, 1); }
  /* la mise en place des lointains, calée sur le voilier pour que rien ne passe derrière ses voiles. La côte de départ se tient à droite :
     son phare près du bord (près de l'astre quand le texte tient le ciel de gauche), ses éoliennes à sa gauche. Elle glisse à peine sur
     tout le trajet (sh). Sur téléphone, les éoliennes s'effacent. Sur un écran très large, tout reste dans la largeur du contenu de la page.
     stage : la scène où se lèvent les décors des secteurs. À droite d'abord, entre les voiles et la côte de départ ; si la place y manque,
     à gauche du voilier. full : le décor entier (250 de large), sinon son cœur (150). u : son échelle.
     lhB : là où passe le phare quand la côte de départ est laissée loin derrière, pendant l'étape à l'étranger.
     isl : là où restent les îles des périodes qui durent encore, plus petites (u) et un peu plus haut (up). Quand la scène est à droite
     du voilier, c'est son sillage, à gauche, juste avant ses voiles et sans toucher au texte ni à l'astre : l'île ne bouge pas, c'est le
     voilier qui passe devant elle (glide), et elle recule encore un peu à chaque étape (cr). Quand la scène est à gauche, sur tablette
     et téléphone, la place manque derrière le voilier : une île ne se montre qu'à sa halte et isl reste nul (choix validé le 14/12),
     ce qui dure encore se lit sur les lignes en mer et sur la mini-carte */
  lay() {
    const G = this.G, us = G.us, wide = G.wide, mills = G.W >= 560, r = 10 + 28 * Math.min(1, G.u), half = Math.min(G.W / 2, 640);
    const sunX = wide ? G.fx + half - r - 24 : Math.max(r + 22, G.fx - half * 0.66);
    const lh = wide ? sunX - r - 30 * us : G.fx + half - 26 * us, sh = Math.min(26 * us, half * 0.05);
    const fit = (x0, av, side) => { const uf = Math.min(us, av / 250), full = uf >= us * 0.76; return { x0, u: full ? uf : Math.min(us, av / 150), full, side }; };
    const xr = G.fx + G.len * 0.29 + 30 * us, right = fit(xr, lh - sh - (mills ? 118 : 14) * us - 12 * us - xr, 1);
    let stage = right;
    if (!wide && !right.full) { const left = fit(8, G.fx - G.len * 0.36 - 8, -1); if (left.full || left.u > right.u) stage = left; }
    if (stage.u < 0.3) stage = null;
    let isl = null; const xw = G.fx - G.len * 0.47 - 14 * us;
    if (stage && stage.side > 0) {
      const x0 = wide ? G.tx1 : sunX + r + 8, u = Math.min(0.55 * stage.u, (xw - x0) / 190);
      if (u >= 0.25) isl = { x: xw - 150 * u, u, glide: true, cr: Math.min(70 * us, xw - 150 * u - x0) };
    }
    if (isl) isl.up = 12 * stage.u;
    /* à l'étranger, le phare de la côte de départ vient se ranger entre le sillage et les voiles */
    const lhB = !stage || stage.side < 0 ? null : isl && isl.glide ? xw + 5 * us : G.fx - G.len * 0.5 - 34 * us;
    return { r, sunX, sh, lh, lhB, mills: mills ? [[-52 * us, 56], [-100 * us, 44]] : [], stage, isl };
  }
  kick() {
    if (this.dead || !this.S || !this.G) return;
    if (this.state.reduced) { const S = this.S; S.ang = S.angV = S.sq = 0; S.parts = []; S.gusts = []; S.splash = []; S.demo = null; S.bw = S.bwE = 0; if (!S.move && !S.queue.length) S.x = this.G.bx[this.goal]; S.cam = S.x; this.update(0); this.paint(); return; }
    if (this.raf || this.state.detail != null) return;
    this.last = 0; this.raf = requestAnimationFrame(this.tick);
  }
  tick(now) {
    if (this.dead || !this.cv || !this.cv.isConnected) { this.raf = 0; return; }
    const S = this.S, calm = !S.move && !S.queue.length && !S.gusts.length && !S.parts.length && !S.demo && S.gale < 0.05 && S.night === S.nightT && Math.abs(S.x - S.cam) < 0.6 && !S.wav && !S.bw && S.gr === S.grT && S.t - S.gpT > 0.8 && !S.splash.length && S.mac === S.macT && S.grad === S.gradT;
    this.odd = !this.odd;
    if (calm && this.odd && this.last) { this.raf = requestAnimationFrame(this.tick); return; }
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016; this.last = now;
    this.update(dt); this.paint();
    this.raf = (!this.state.reduced && this.vis !== false && this.state.detail == null) ? requestAnimationFrame(this.tick) : 0;
  }
  sync() {
    const S = this.S; if (!S || !this.G) return;
    if (this.state.reduced && (S.move || S.queue.length)) {
      S.move = null; S.queue = []; S.x = S.cam = this.G.bx[this.goal]; S.face = S.faceT = 1;
      if (this.state.pos !== this.goal) { this.setState({ pos: this.goal }); return; }
    }
    this.kick();
  }
  /* hauteur de la mer (rangée i) à l'abscisse x de l'écran */
  surf(i, x) {
    const G = this.G, S = this.S, k = this.K.SH[i], T = 6.283185307;
    let m = ((x - S.ph[i] + S.cam * this.K.PAR[i]) / G.L[i]) * T; const n = Math.floor(m / T + 0.5); m -= n * T;
    let th = m + k * Math.sin(m);
    for (let j = 0; j < 4; j++) th -= (th - k * Math.sin(th) - m) / (1 - k * Math.cos(th));
    const ct = Math.cos(th);
    return G.base[i] + Math.sin(S.t * 0.9 + i * 1.7) * G.bob[i] - G.A[i] * (1 + S.gale * 0.35) * ct * (ct > 0 ? this.cm(i, n) : 1) - (i === this.K.RB && S.bwE > 0.01 ? this.lift(x) : 0);
  }
  /* la grosse vague des longues traversées. bwH : sa hauteur. lift : ce dont elle soulève la mer sous le voilier, à l'abscisse x */
  bwH() { const G = this.G, S = this.S; return S.bwE * (2 * G.A[this.K.RB] + G.len * (0.27 + 0.17 * S.bwK)); }
  lift(x) { const G = this.G, S = this.S, u = (x - this.sx(S.bwX) - S.bwD * G.len * 0.25) / (G.len * 1.05); return S.bwE * G.len * 0.05 * S.bwK * Math.exp(-u * u); }
  /* chaque crête enfle et retombe à son rythme : c'est ce qui rend la mer agitée */
  cm(i, n) { return 0.6 + 0.8 * (0.5 + 0.5 * Math.sin(this.S.t * (0.9 + 0.13 * i) + n * 2.399 + i * 1.3)); }
