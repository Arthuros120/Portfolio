  /* ---------- simulation ---------- */
  update(dt) {
    const S = this.S, G = this.G, K = this.K, st = this.state, rm = st.reduced;
    S.t += dt;
    S.galeT = Math.max(0, S.galeT - dt * 0.5); S.gale += (S.galeT - S.gale) * Math.min(1, dt * 4);
    S.spin += dt * (0.5 + 2.4 * S.gale);
    for (let i = 0; i < K.N; i++) S.ph[i] += K.VEL[i] * G.us * (1 + S.gale * 0.9) * dt;
    if (!S.move && S.queue.length && S.t >= S.queue[0].at) this.begin(S.queue.shift());
    const m = S.move, home = G.bx[this.goal], idle = !m && !S.queue.length; let v = 0;
    if (m) {
      m.t += dt;
      const q = Math.min(1, m.t / m.T), nx = m.from + (m.to - m.from) * this.ease(q);
      v = dt > 0 ? (nx - S.x) / dt : 0; S.x = nx; S.idle = 0;
      while (m.marks.length && m.dir * (S.x - m.marks[0].x) >= -3) { const k = m.marks.shift(); this.reach(k.i, m.marks.length > 0 && m.chain, m.dir); }
      /* longue traversée : la grosse vague suit le voilier, puis le dépasse quand il ralentit */
      if (m.chain) S.bwX = S.x + m.dir * G.len * (-0.8 + 1.3 * this.smooth((q - 0.66) / 0.34));
      S.bwT = m.chain && q < 0.78 ? 1 : 0;
      if (q >= 1) { S.move = null; S.x = m.to; if (!S.queue.length) S.hail = S.t + 0.15; }
    } else {
      S.idle += dt; S.bwT = 0;
      if (S.bw > 0) S.bwX += S.bwD * G.len * 0.9 * dt;
      let nx = S.x;
      if (S.demo && S.demo.hit && !this.quay(this.goal)) {
        /* la risée de la démonstration pousse le voilier de quelques mètres, puis il revient à sa bouée.
           À quai, il reste amarré : il gîte sous la risée, sans plus */
        const q = (S.t - S.demo.t0 - 0.95) / 1.7, b = q <= 0 || q >= 1 ? 0 : q < 0.3 ? this.smooth(q / 0.3) : 1 - this.smooth((q - 0.3) / 0.7);
        nx = home + G.D * 0.085 * b;
      } else if (idle && S.x !== home) nx = Math.abs(home - S.x) < 0.3 ? home : S.x + (home - S.x) * Math.min(1, dt * 6);
      if (nx !== S.x) { v = dt > 0 ? (nx - S.x) / dt : 0; S.x = nx; }
    }
    S.v = v;
    S.bw += this.clamp(S.bwT - S.bw, -dt * 1.9, dt * 2.6); S.bwE = this.smooth(S.bw);
    if (S.bwE > 0.5 && m && dt > 0) {
      /* des embruns s'envolent de sa crête */
      S.acc2 += dt * 14; const H = this.bwH(), d = S.bwD;
      while (S.acc2 > 1 && S.parts.length < 40) { S.acc2 -= 1; S.parts.push({ k: 0, x: S.bwX + d * H * 0.42 + (Math.random() - 0.5) * G.len * 0.3, y: G.base[K.RB] + G.A[K.RB] - H + 3, vx: d * (30 + 70 * Math.random()) * G.u + v * 0.2, vy: -(40 + 80 * Math.random()) * (0.6 + 0.4 * G.u), r: 1.3 + 1.6 * Math.random(), life: 0, max: 0.4 + 0.4 * Math.random() }); }
    }
    const want = m ? m.dir : (S.idle > 0.9 && !S.queue.length ? 1 : S.faceT); S.faceT = want;
    S.face += this.clamp(want - S.face, -dt * 5.5, dt * 5.5);
    const sp = this.clamp(v / (G.len * 1.4), -1, 1);
    S.angV += ((sp * 0.075 - S.ang) * 42 - S.angV * 5.2) * dt; S.ang += S.angV * dt;
    S.sq += (0 - S.sq) * Math.min(1, dt * 6);
    /* la vue suit le voilier avec un temps de retard, puis se recentre sur l'étape : c'est le décor qui défile */
    if (dt > 0) { S.cam += (S.x - S.cam) * (1 - Math.exp(-dt * 3.4)); S.cam = this.clamp(S.cam, S.x - G.W * 0.15, S.x + G.W * 0.05); }
    S.prog = this.clamp(S.cam / G.bx[G.bx.length - 1], 0, 1);
    /* jour et nuit suivent le thème du site. Quand on en change, night glisse de 0 (jour) à 1 (nuit) en une seconde et demie :
       le soleil plonge, la palette vire, la lune se lève. Au fil du voyage, l'astre monte simplement dans le ciel */
    const nt = this.wantNight(); S.nightT = nt;
    if (S.night !== nt) { const d = rm ? 1 : dt / 1.6; S.night = nt > S.night ? Math.min(nt, S.night + d) : Math.max(nt, S.night - d); S.nE = this.smooth(S.night); }
    const hs = S.prog, hm = 0.3 + 0.7 * S.prog, hk = rm || S.hs == null ? 1 : Math.min(1, dt * 4);
    S.hs = S.hs == null ? hs : S.hs + (hs - S.hs) * hk; S.hm = S.hm == null ? hm : S.hm + (hm - S.hm) * hk;
    /* la carte suit le voilier : le sien y glisse d'une halte à l'autre pendant la traversée */
    const mp = (this.clamp(S.x / G.D, 0, G.bx.length - 1) + 0.5) / G.bx.length, fr = this.frEl();
    if (fr && (fr !== this.frOn || Math.abs(mp - this.frMp) > 0.0002)) { this.frOn = fr; this.frMp = mp; fr.style.setProperty('--mp', mp.toFixed(4)); }
    /* le port de départ : son enseigne, le nom, et son bouton tiennent au quai. Ils défilent avec le ponton quand le voilier s'éloigne
       et s'effacent à mesure ; passé la moitié du trajet, ils laissent la place à la carte et aux flèches. Animations réduites : rien ne défile */
    const pc = this.clamp((S.cam - G.bx[0]) / G.D, 0, 1), gone = pc >= 0.5;
    this.port(rm ? 0 : -pc * G.D, rm ? (gone ? 0 : 1) : 1 - this.smooth((pc - 0.08) / 0.42));
    if (gone !== st.away) this.setState({ away: gone });
    /* le texte posé dans le ciel change de couleur au moment où le ciel bascule */
    if ((S.night > 0.5) !== st.skyNight) this.setState({ skyNight: S.night > 0.5 });
    const x = this.sx(S.x), h = G.len * 0.3, a = dt > 0 ? Math.min(1, dt * 10) : 1;
    const y0 = (this.surf(K.RB, x - h) + this.surf(K.RB, x) * 2 + this.surf(K.RB, x + h)) / 4 + 4.5 * G.bs;
    const sl = (this.surf(K.RB, x + h) - this.surf(K.RB, x - h)) / (2 * h);
    S.y = S.y == null ? y0 : S.y + (y0 - S.y) * a;
    S.pit += (Math.atan(sl) * 0.55 - S.pit) * a;
    if (m && dt > 0) {
      S.acc += dt * (3 + 20 * Math.abs(sp));
      const d = S.face >= 0 ? 1 : -1;
      while (S.acc > 1 && S.parts.length < 40) {
        S.acc -= 1;
        if (Math.random() < 0.5) S.parts.push({ k: 0, x: S.x + d * 47 * G.bs, y: S.y - 3, vx: d * (20 + 70 * Math.random()) * G.u + v * 0.25, vy: -(60 + 90 * Math.random()) * (0.6 + 0.4 * G.u), r: 1.3 + 1.6 * Math.random(), life: 0, max: 0.45 + 0.4 * Math.random() });
        else S.parts.push({ k: 1, x: S.x - d * 50 * G.bs, r: 2.4 + 3 * Math.random(), life: 0, max: 0.9 + 0.7 * Math.random() });
      }
    }
    for (const q of S.parts) { q.life += dt; if (!q.k) { q.vy += 360 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } else q.x += K.VEL[K.RB] * G.us * dt * 0.5; }
    S.parts = S.parts.filter((q) => q.life < q.max);
    /* le marin. Sa taille suit l'étape : à chaque repère atteint il pousse d'un coup, avec un petit rebond (gpT : l'instant, gpD : le sens).
       Il se penche à contre-gîte, sa main suit la barre, il jette un œil derrière lui et salue en arrivant */
    const fc = S.face >= 0 ? 1 : -1, gt = this.grow(st.pos);
    if (gt !== S.grT) { S.gpT = S.t; S.gpD = gt > S.grT ? 1 : -1; S.grT = gt; }
    if (rm) { S.gr = gt; S.gpT = -9; S.lean = S.til = S.wav = 0; S.look = 1; }
    else if (dt > 0) {
      S.gr = Math.abs(gt - S.gr) < 0.002 ? gt : S.gr + (gt - S.gr) * Math.min(1, dt * 7);
      S.lean += (this.clamp(-S.ang * fc * 1.5, -0.3, 0.3) + Math.sin(S.t * 0.8) * 0.02 - S.lean) * Math.min(1, dt * 8);
      S.til += (this.clamp(S.angV * fc * 0.22, -0.4, 0.4) + Math.sin(S.t * 1.1) * 0.05 - S.til) * Math.min(1, dt * 10);
      /* devant le port qui reste à construire, il hèle la personne qui lit toutes les cinq secondes */
      if (idle && this.kinds[this.goal] === 'call' && S.t - S.hail > 5) S.hail = S.t;
      const hq = S.t - S.hail, hi = idle && hq >= 0 && hq < 1.15;
      S.wav = hi ? Math.min(1, S.wav + dt * 6) : Math.max(0, S.wav - dt * 5);
      const back = (S.demo && S.demo.hit && S.t - S.demo.t0 < 2.1) || (idle && S.idle > 4 && S.t % 11 < 1.2);
      S.look += this.clamp((back ? -1 : 1) - S.look, -dt * 7, dt * 7);
    }
    /* le Mac se pose sur le rouf, ou se range, à l'approche de l'étape */
    if (idle || Math.abs(S.x - home) < G.D * 0.45) S.macT = this.stops()[this.goal].it ? 1 : 0;
    if (S.mac !== S.macT) S.mac = rm ? S.macT : S.mac + this.clamp(S.macT - S.mac, -dt * 3.2, dt * 3.2);
    /* la toque de diplômé : il la coiffe à l'approche d'une formation, et reprend sa casquette en la quittant */
    if (idle || Math.abs(S.x - home) < G.D * 0.45) S.gradT = this.kinds[this.goal] === 'school' ? 1 : 0;
    if (S.grad !== S.gradT) S.grad = rm ? S.gradT : S.grad + this.clamp(S.gradT - S.grad, -dt * 3.2, dt * 3.2);
    if (S.splash.length) S.splash = S.splash.filter((q) => S.t - q.t0 < 1.5);
    /* arrivé : les boutons se réveillent */
    if (st.busy && idle) this.setState({ busy: false });
    /* au port et au ponton du départ, le voilier s'amarre une fois arrêté et tourné vers l'avant. Il largue tout dès que le vent se lève */
    const tied = idle && this.quay(this.goal) && Math.abs(S.x - home) < 1 && S.face > 0.9;
    S.moor = rm ? (tied ? 1 : 0) : tied && S.idle > 0.3 ? Math.min(1, S.moor + dt * 2.4) : Math.max(0, S.moor - dt * 7);
    /* les collègues saluent le voilier quand il s'amarre à leur quai, puis quand il en repart */
    if (tied && S.moor > 0.55) { if (S.crewAt !== this.goal) { S.crewAt = this.goal; S.crewT = S.t; } }
    else if (S.crewAt != null && !idle) { S.byeAt = S.crewAt; S.byeT = S.t; S.crewAt = null; }
    /* la recommandation : la personne postée près de la capitainerie prend la parole une fois le voilier amarré, et se tait dès qu'il repart */
    const say = this.recsOf(this.goal).length && ((tied && S.moor > 0.55) || (idle && this.buoy(this.goal) && Math.abs(S.x - home) < 1 && S.idle > 0.5)) ? this.goal : null;
    if (say !== st.said) {
      this.setState({ said: say, rec: 0, open: null, mini: false, tease: false }); clearTimeout(this.tzT);
      if (say != null) this.tzT = setTimeout(() => { if (this.dead || this.state.said !== say || this.state.open != null) return; this.setState({ tease: true }); this.tzT = setTimeout(() => { if (!this.dead) this.setState({ tease: false }); }, 4200); }, 900);
    }
    /* l'étranger : à l'approche de l'étape, la côte de départ s'éloigne. Elle rapetisse et passe derrière le voilier (aw, de 0 à 1) */
    let aw = 0; for (const j of this.abr) aw = Math.max(aw, 1 - Math.abs(S.cam / G.D - j));
    S.aw = this.smooth(aw);
    /* de temps en temps, quand le voilier est à l'arrêt, un poisson saute à l'écart de sa coque */
    if (rm) S.fish = null;
    else if (S.fish) { if (S.t - S.fish.t0 > 1.3) { S.fish = null; S.fishT = S.t + 7 + Math.random() * 8; } }
    else if (idle && dt > 0 && S.t > S.fishT) {
      const x = this.sx(S.x) + (Math.random() < 0.5 ? -1 : 1) * (G.len * 0.8 + Math.random() * Math.max(20, G.W * 0.5 - G.len * 0.8 - 70));
      if (x > 50 && x < G.W - 50) S.fish = { x, cam: S.cam, t0: S.t, d: Math.random() < 0.5 ? -1 : 1 }; else S.fishT = S.t + 1.5;
    }
    /* la baleine : au large, quand le voilier est à l'arrêt depuis un moment et que la démonstration est passée. Une fois sur deux, son petit la suit ;
       sur téléphone elle vient seule et nage moins loin, faute de place */
    if (rm) S.whale = null;
    else if (S.whale) { if (S.t - S.whale.t0 > 8) { S.whale = null; S.whaleT = S.t + 22 + Math.random() * 20; } }
    else if (idle && dt > 0 && S.idle > 1.2 && S.t > S.whaleT && !S.demo && (this.hinted || this.goal !== 0)) {
      const x = this.whaleAt();
      if (x == null) S.whaleT = S.t + 2;
      else { const small = G.W < 560; S.whaleN = (S.whaleN || 0) + 1; S.whale = { x, cam: S.cam, t0: S.t, d: x < this.sx(S.x) ? -1 : 1, calf: !small && S.whaleN % 2 === 1, v: small ? 3.6 : 8.5 }; }
    }
    /* la démonstration : au départ, tant que personne n'a touché à la scène, un pointeur vient cliquer derrière le voilier toutes les six secondes */
    const can = st.hint && !this.hinted && !rm && idle && this.goal === 0;
    if (!can) { S.demo = null; S.demoT = null; if (st.demo) this.setState({ demo: false }); }
    else if (!S.demo) { if (S.demoT == null) S.demoT = S.t + 3.4; else if (S.t >= S.demoT) S.demo = { t0: S.t, hit: false }; }
    else {
      const q = S.t - S.demo.t0;
      if (q >= 0.9 && !S.demo.hit) { S.demo.hit = true; this.puff(1, { x: G.hx, y: G.hy }); S.angV += this.quay(this.goal) ? 0.95 : 0.5; if (!st.demo) this.setState({ demo: true }); }
      else if (q >= 3.3) { S.demo = null; S.demoT = S.t + 3.2; }
      else if (q >= 2.85 && st.demo) this.setState({ demo: false });
    }
  }
  /* ce que le port de départ transmet à la feuille de style : son décalage (--px) et ce qu'il garde de visible (--pa) */
  port(px, pa) {
    const el = this.cv && this.cv.parentNode; if (!el || !el.style) return;
    const x = px.toFixed(1) + 'px', a = pa.toFixed(3);
    if (el !== this.ptEl || x !== this.ptX) el.style.setProperty('--px', x);
    if (el !== this.ptEl || a !== this.ptA) el.style.setProperty('--pa', a);
    this.ptEl = el; this.ptX = x; this.ptA = a; this.PA = pa;
  }
  begin(j) {
    const S = this.S, G = this.G, from = S.x, to = G.bx[j.to], dir = to >= from ? 1 : -1, marks = [];
    for (let k = dir > 0 ? 0 : G.bx.length - 1; k >= 0 && k < G.bx.length; k += dir) if (dir * (G.bx[k] - from) > 3 && dir * (to - G.bx[k]) >= 0) marks.push({ x: G.bx[k], i: k });
    S.move = { from, to, t: 0, T: j.T, dir, marks, chain: !!j.chain };
    if (j.chain) { if (S.bwD !== dir) S.bw = S.bwE = 0; S.bwD = dir; S.bwK = 0.6 + 0.4 * Math.min(1, (marks.length - 2) / 3); S.bwX = from - dir * this.G.len * 0.8; }
    S.faceT = dir; S.angV += dir * 1.05; S.sq = 1; S.galeT = 1;
  }
  reach(i, more, dir) {
    const S = this.S;
    S.pop[i] = S.t;
    if (more) this.puff(dir);
    if (this.state.pos !== i) this.setState({ pos: i });
  }
  /* du plus loin au plus près : ciel et nuages, côte et phare, goélands, mer du large et ses bateaux, îlots, pontons et collègues, voilier et amarres,
     puis les bouées au premier plan. Les lignes des périodes se posent sur la rangée de leur repère : celle du voilier pour les ports,
     la première pour les bouées, où passent aussi les poissons */
  paint() {
    const c = this.ctx, G = this.G, S = this.S; if (!c || !G || !S || S.y == null) return;
    c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); c.globalAlpha = 1;
    this.sky(c); this.far(c); this.birds(c);
    this.ships(c, 0); this.wave(c, 0); this.ploufs(c, 0); this.ships(c, 1); this.whale(c, 0); this.wave(c, 1); this.whale(c, 1); this.ploufs(c, 1);
    this.mid(c); this.swell(c);
    for (let i = 0; i < G.bx.length; i++) if (!this.buoy(i)) { this.pier(c, i); this.crew(c, i); }
    this.gusts(c); this.boat(c); this.moor(c);
    this.wave(c, 2); this.shade(c); this.foam(c); this.spans(c, 0); this.ploufs(c, 2);
    this.leap(c); this.dolphins(c); this.wave(c, 3); this.bottle(c); this.ploufs(c, 3);
    for (let i = 0; i < G.bx.length; i++) this.pin(c, i);
    this.wave(c, 4); this.rings(c); this.shoal(c); this.turtle(c); this.spans(c, 1); this.ploufs(c, 4);
    this.spray(c); this.demo(c);
  }

  /* ---------- mécanique : une risée = une étape ---------- */
  /* dès qu'on touche à la scène, la démonstration s'efface pour de bon */
  used() {
    this.hinted = true; if (this.S) this.S.demo = null;
    if (this.state.hint || this.state.demo) this.setState({ hint: false, demo: false });
  }
  jump(i) {
    const S = this.S; if (!S || !this.G) return;
    S.move = null; S.queue = []; this.goal = i; S.x = S.cam = this.G.bx[i]; S.face = S.faceT = 1; S.pop[i] = S.t; S.bw = S.bwE = 0;
    if (this.state.pos !== i || this.state.to !== i) this.setState({ pos: i, to: i }); else this.kick();
  }
  /* une risée : une étape, pas davantage. Tant que le voilier est en route, cliquer encore ne fait rien :
     on ne saute pas plusieurs étapes en martelant la scène ou le bouton */
  wind(dir, at) {
    const S = this.S, st = this.state, L = this.kinds ? this.kinds.length - 1 : 0; if (!S || !this.G) return;
    if (S.move || S.queue.length) return;
    const to = this.clamp(this.goal + dir, 0, L);
    if (st.reduced || this.vis === false) { this.jump(to); return; }
    this.puff(dir, at);
    /* au bout du voyage, la risée passe et le voilier s'incline, sans plus */
    if (to === this.goal) { S.angV += dir * 1.1; this.kick(); return; }
    this.goal = to;
    S.queue.push({ to, at: S.t + 0.26, T: 1.7 });
    this.setState({ busy: true, to });
    this.kick();
  }
  /* aller droit à une étape choisie, dans la liste ou sur un repère : le voilier passe par chaque repère, une risée après l'autre */
  goTo(i) {
    const S = this.S, st = this.state; if (!S || !this.G) return;
    if (st.reduced || this.vis === false) { this.jump(i); return; }
    if (i === this.goal) return;
    const n = Math.abs(i - this.goal), dir = i > this.goal ? 1 : -1, chain = n > 1;
    this.puff(dir);
    this.goal = i; S.queue = []; S.move = null;
    S.queue.push({ to: i, at: S.t + 0.26, T: chain ? Math.min(4.6, 1.2 + n * 0.42) : 1.7, chain });
    this.setState({ busy: true, to: i });
    this.kick();
  }
  renderVals() {
    const s = this.state, list = this.stops(), L = list.length - 1, N = L - 1, cur = list[s.pos] || list[0], atCall = cur.kind === 'call', atStart = cur.kind === 'start', isStep = !atCall && !atStart;
    /* ce que la page affiche : focusPort s'y fie, car l'état peut avoir une longueur d'avance sur l'affichage */
    this.drawnAway = s.away;
    /* ce qui se déroulait en parallèle de l'étape i, par titres courts */
    const parOf = (i) => this.along(i).map((j) => list[j].short).join(', '), chips = (st) => st.tags.map((t) => ({ t }));
    /* une recommandation, telle que la page l'écrit : la phrase entre guillemets, l'auteur comme il a choisi d'apparaître (sans nom, son rôle en tient lieu), la lettre.
       Dans la maquette, le lien vers la lettre ne mène nulle part : il n'y a pas encore de lettre. ask : ce que fait « Lettre sur demande » en plus de mener au contact */
    const recOf = (r, ask) => ({ q: r.q ? '« ' + r.q + ' »' : '', hasQ: !!r.q, noQ: !r.q, name: r.by || r.role, role: r.by ? r.role : '', hasRole: !!r.by,
      isPdf: r.letter === 'pdf', isAsk: r.letter === 'ask', pdfText: 'Lire la lettre (PDF' + (r.size ? ', ' + r.size : '') + ')', pdf: (e) => e.preventDefault(), ask: ask || (() => {}) });
    const recN = (n) => (n > 1 ? n + ' recommandations' : '1 recommandation');
    /* les cartes : une par étape, puis l'escale. Le départ n'en a pas. Au survol ou au clavier, chacune s'agrandit et montre son lieu,
       son résumé, ses périodes parallèles et ses mots clés */
    const steps = [];
    list.forEach((st, i) => {
      if (st.kind === 'start') return;
      const on = i === s.pos, call = st.kind === 'call', par = parOf(i);
      steps.push({ num: String(i), glyph: 'gl k-' + st.kind, cat: st.cat, title: st.title, org: st.org, dates: st.dates, line: st.line || '', isCall: call, isStep: !call,
        place: st.place, hasPlace: !!st.place, sum: st.sum || '', par, hasPar: !!par, tags: chips(st), hasTags: !call && st.tags.length > 0, tagsLabel: 'Mots clés', hasRecs: this.recsOf(i).length > 0, recsLabel: recN(this.recsOf(i).length),
        cls: (on ? 'on' : i < s.pos ? 'done' : 'todo') + (call ? ' call' : ''), current: on ? 'step' : 'false', pick: () => { this.used(); this.goTo(i); }, open: (e) => this.openAt(i, e) });
    });
    /* la fiche : tout ce que le CV dit de l'étape. Échap, la croix ou un clic à côté la referment ; la tabulation n'en sort pas */
    const d = s.detail != null ? list[s.detail] : null, dpar = d ? parOf(s.detail) : '', shut = () => { if (this.state.detail != null) this.setState({ detail: null }); };
    const modal = { open: !!d, glyph: 'gl' + (d ? ' k-' + d.kind : ''), cat: d ? d.cat : '', title: d ? d.title : '', org: d ? d.org : '', dates: d ? d.dates : '',
      place: d ? d.place : '', hasPlace: !!(d && d.place), sect: d && d.sect ? 'Secteur\u00a0: ' + d.sect : '', hasSect: !!(d && d.sect), sum: d ? d.sum || '' : '',
      more: d && d.more ? d.more.map((t) => ({ t })) : [], hasMore: !!(d && d.more && d.more.length), par: dpar, hasPar: !!dpar, tags: d ? chips(d) : [], hasTags: !!(d && d.tags.length),
      recs: d && d.recs ? d.recs.map((r) => recOf(r, shut)) : [], hasRecs: !!(d && d.recs && d.recs.length), recsTitle: d && d.recs && d.recs.length > 1 ? 'recommandations' : 'recommandation',
      close: shut, keep: (e) => e.stopPropagation(),
      key: (e) => {
        if (e.key === 'Escape') { e.stopPropagation(); shut(); return; }
        if (e.key !== 'Tab') return;
        const box = e.currentTarget, f = box.querySelectorAll('button, a[href]'), a = document.activeElement;
        if (!f.length) { e.preventDefault(); return; }
        if (e.shiftKey && (a === f[0] || a === box)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      } };
    /* la carte du voyage : une halte par repère, à distance égale comme en mer. Autour de l'étape affichée : ce qui s'est déroulé en parallèle (live)
       et ce qui est déjà derrière le voilier (past). yr : l'année, écrite à la première halte qui s'y ouvre */
    const TL = this.tl(), year = (st) => (String(st.from).match(/\d{4}/) || [''])[0];
    const side = new Set(atCall ? TL.rows.map((r, j) => (r.end === Infinity && j !== s.pos ? j : -1)) : this.along(s.pos));
    const map = { stops: list.map((st, i) => {
      const on = i === s.pos, live = !on && side.has(i), y = year(st), call = st.kind === 'call';
      return { cls: (on ? 'on' : live ? 'live' : '') + (i < s.pos ? ' past' : '') + (call ? ' call' : ''), glyph: 'gl k-' + st.kind, short: st.short,
        yr: y && (i === 0 || y !== year(list[i - 1])) ? y : '',
        sr: ', ' + st.cat.toLowerCase() + (st.dates ? ', ' + st.dates : '') + (live ? ', en parallèle de l’étape affichée' : ''),
        tip: st.title + (st.org ? ', ' + st.org : '') + (st.dates ? ', ' + st.dates : ''), current: on ? 'step' : 'false', pick: () => { this.used(); this.goTo(i); } };
    }),
      /* sous les noms, les périodes : le trait de l'étape affichée (on), ceux qui la croisent (li), les autres (mu) */
      per: this.mapPer().map((q) => ({ cls: (q.i === s.pos ? 'on' : side.has(q.i) ? 'li' : 'mu') + (q.open ? ' open' : ''), st: q.st, se: q.se })) };
    const par = parOf(s.pos);
    /* la section qui réunit toutes les recommandations : chacune renvoie à son étape */
    const recs = [];
    list.forEach((st, i) => (st.recs || []).forEach((r) => recs.push({ ...recOf(r), goText: 'Voir l’étape ' + i, goSr: ', ' + st.title + (st.org ? ', ' + st.org : ''), go: () => { this.used(); this.goTo(i); } })));
    /* la bulle du port : entière (full) tant que la mesure n'a pas dit qu'elle ne tient pas, sinon réduite à ses guillemets (mini). Elle ne se montre (on) qu'une fois
       mesurée, le voilier amarré */
    const rl = this.recsOf(s.pos), speaks = rl.length > 0 && s.said === s.pos && !s.mini, pts = speaks ? this.spk(s.pos) : [], rb = speaks && s.open != null ? rl[s.open] : null;
    const bub = { ...(rb ? recOf(rb) : {}), ...(rb && !rb.q ? { q: 'Lettre de recommandation' } : {}), full: !!rb, cls: rb && s.fit === s.pos + ':' + s.open ? 'on' : 'pre', many: false, hasAct: !!(rb && rb.letter),
      into: () => {}, out: () => {}, key: (e) => this.bubKey(e), shut: () => this.bubShut(true),
      spk: pts.map((a, k) => ({ cls: ((a.rt != null ? a.rt : a.side > 0) ? 'rt ' : '') + (a.by ? 'by ' : '') + (s.open === k ? 'gone' : (s.heard ? '' : 'call') + (k === 0 && s.tease && s.open == null ? ' tz' : '')),
        st: ((a.rt != null ? a.rt : a.side > 0) ? 'right:' + Math.round(this.G.W - a.x) + 'px;max-width:' + Math.round(a.x + (a.by ? -2 : 9)) : 'left:' + Math.round(a.x) + 'px;max-width:' + Math.round(this.G.W - a.x + (a.by ? -2 : 9))) + 'px;top:' + Math.round(a.y) + 'px', exp: s.open === k ? 'true' : 'false',
        tease: rl[k].q ? 'J’ai deux mots à te dire. Clique !' : 'J’ai une lettre pour toi. Clique !', label: 'Recommandation de ' + (rl[k].by || rl[k].role) + ', afficher', tap: () => this.bubTap(k), key: (e) => this.bubKey(e) })) };
    /* le contenu de la halte en cours, posé dans le ciel : nature, rang, titre, organisation, dates, lieu, mots clés. À l'escale, une phrase
       et le contact. Au port de départ, c'est le nom qui tient le ciel : ce texte s'efface (nowOff), et dès que le voilier y retourne */
    const nowOff = atStart || (s.to === 0 && s.busy);
    const now = { glyph: 'gl k-' + cur.kind, cat: cur.cat, rank: isStep ? 'étape ' + s.pos + ' sur ' + N : '', hasRank: isStep, title: cur.title, org: cur.org, dates: cur.dates, place: cur.place, hasPlace: !!cur.place,
      line: cur.line || '', hasLine: !isStep, par, hasPar: !!par, open: (e) => this.openAt(s.pos, e),
      /* sans bulle entière, un lien du texte mène à la recommandation, dans la fiche : étapes sans port, tablette, téléphone, fenêtre trop basse */
      hasRec: isStep && rl.length > 0 && s.mini, recLabel: recN(rl.length), openRec: (e) => this.openAt(s.pos, e, true),
      isCall: atCall, isStep, tags: cur.tags.map((t) => ({ t })), hasTags: cur.tags.length > 0, tagsLabel: atCall ? 'Postes recherchés' : 'Mots clés' };
    /* boutons du site : l'option choisie est pleine (neutral solid), les autres ont un simple contour */
    const seg = (on, off) => ({ on: on ? 'true' : 'false', isOn: on, cls: on ? 'solid' : off });
    const th = (val) => ({ pick: () => this.setState({ theme: val }), ...seg(s.theme === val, 'ghost') });
    const tap = this.coarse, off = (v) => (v ? 'true' : 'false');
    /* les flèches et le bouton du départ restent atteignables au clavier, mais grisés et sans effet tant que le voilier n'est pas arrivé.
       Le bouton du départ grossit puis reprend sa taille tant que personne n'a touché à la scène ; « Me contacter » aussi, jusqu'à ce qu'on s'en serve */
    const prev = () => { if (this.state.busy || this.state.pos === 0) return; this.used(); this.wind(-1); }, next = () => { if (this.state.busy || this.state.pos === L) return; this.used(); this.wind(1); };
    return {
      steps, now, map, modal, bub, recs,
      lead: (tap ? 'Touchez la scène\u00a0: le vent se lève là où vous touchez' : 'Cliquez dans la scène\u00a0: le vent se lève là où vous cliquez') + ' et pousse le voilier. Les flèches et la mini-carte mènent aussi d’une étape à l’autre.',
      sceneCls: (s.skyNight ? 'night' : 'day') + (s.busy ? ' busy' : '') + (s.away ? '' : ' port'), lgCls: s.wide ? 'inband' : '',
      nowCls: 'f' + (s.pos % 2) + ' inband' + (s.tight ? ' tight' : '') + (isStep ? ' isstep' : '') + (nowOff ? ' off' : ''),
      idCls: s.away ? 'gone' : '', goCls: s.hint ? 'grow' : '', callCls: atCall && !s.called ? 'grow' : '', onCall: () => { if (!this.state.called) this.setState({ called: true }); },
      showHint: s.hint && !s.reduced, hintCls: s.demo ? 'on' : '', hintText: tap ? 'Le vent se lève là où vous touchez.' : 'Le vent se lève là où vous cliquez.',
      showRm: s.reduced, rmText: s.sysRm ? 'Animations réduites par votre navigateur\u00a0: la scène reste fixe.' : 'Animations réduites\u00a0: la scène reste fixe.',
      thLight: th('light'), thDark: th('dark'), thSys: th('system'), rm: seg(s.reduced, 'out'),
      themeClass: this.dark() ? 't-dark' : 't-light', rmClass: s.reduced ? 'rm' : '',
      toggleReduced: () => this.setState({ reduced: !s.reduced }),
      live: (isStep ? 'Étape ' + s.pos + ' sur ' + N + ', ' : '') + cur.title + (cur.org ? ', ' + cur.org : '') + (cur.dates ? ', ' + cur.dates : '') + (isStep && rl.length ? ', ' + recN(rl.length) : ''),
      onSky: (e) => {
        this.used();
        if (!this.cv || !this.S || !this.G) { this.wind(1); return; }
        const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const hit = this.pick(x, y);
        /* dans l'eau, le clic fait aussi plouf, même pendant une traversée */
        if (hit < 0) this.plouf(x, y);
        /* le voilier est en route : on le laisse arriver */
        if (this.S.move || this.S.queue.length) return;
        if (hit >= 0 && hit !== this.goal) { this.goTo(hit); return; }
        if (x > this.sx(this.S.x)) this.wind(-1, { x, y }); else this.wind(1, { x, y });
      },
      prev, next, prevOff: off(s.busy || s.pos === 0), nextOff: off(s.busy || s.pos === L)
    };
  }
}
</script>
</body>
</html>
