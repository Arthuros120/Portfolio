  /* ---------- ciel : un dégradé, des étoiles la nuit, le faisceau du phare, un astre ---------- */
  sky(c) {
    const G = this.G, S = this.S, p = this.pal(), T = 6.283185307, n = S.night, F = G.far, us = G.us;
    const hz = G.base[0] + 6, sk = hz - G.top, g = c.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, p.sky[0]); g.addColorStop(0.6, p.sky[1]); g.addColorStop(1, p.sky[2]);
    c.fillStyle = g; c.fillRect(0, 0, G.W, hz + 2);
    /* les étoiles s'allument une fois la nuit tombée. Elles laissent libres la mini-carte et la colonne du texte */
    const sa = this.clamp((n - 0.45) / 0.55, 0, 1);
    if (sa > 0) {
      c.fillStyle = p.star;
      for (let i = 0; i < 18; i++) {
        const x = this.hash(i * 3.1) * G.W, y = G.top + (0.08 + this.hash(i * 5.7 + 1) * 0.7) * sk;
        if (x > G.tx0 && x < G.tx1) continue;
        const free = x < G.ix1 ? 1 - (this.PA || 0) : 1; if (free < 0.02) continue;
        c.globalAlpha = sa * free * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(S.t * 0.9 + i * 2.1)));
        c.beginPath(); c.arc(x, y, 0.9 + this.hash(i + 9) * 0.9, 0, T); c.fill();
      }
      c.globalAlpha = 1;
    }
    /* le faisceau du phare, de nuit seulement : un aplat qui balaie lentement, sans halo. Il passe derrière l'astre et derrière la tour,
       et suit le phare quand la côte de départ s'éloigne */
    const ba = this.clamp((n - 0.6) / 0.4, 0, 1);
    if (ba > 0) {
      const H = this.homeAt(), ku = us * H.k, cs = this.state.reduced ? -0.9 : Math.cos(S.t * 0.8), bl = 221 * ku * Math.abs(cs), d = cs < 0 ? -1 : 1;
      if (bl > 10) {
        const bx = H.x, by = G.base[0] + 2 - 116.2 * ku;
        c.fillStyle = p.beam; c.globalAlpha = p.beamA * ba; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + d * bl, by - 3.9 * ku - bl * 0.12); c.lineTo(bx + d * bl, by + 3.9 * ku + bl * 0.12); c.closePath(); c.fill(); c.globalAlpha = 1;
      }
    }
    /* l'astre, là où ni le phare ni les éoliennes ne passent. Quand la nuit tombe, le soleil plonge sous l'horizon,
       puis la lune se lève à sa place. hs et hm : leur hauteur, de l'horizon (0) au plus haut du ciel (1) */
    const r = F.r, x = F.sunX, top = G.top + (G.W < 560 ? r + 30 : Math.max(r + 14, sk * 0.34)), under = hz + r + 8;
    /* sur tablette et téléphone, le décor de l'étape se lève à gauche du voilier, sous l'astre : il reste alors au-dessus des toits */
    const low = F.stage && F.stage.side < 0 ? Math.max(top, Math.min(hz - 4, hz - 92 * F.stage.u - r - 6)) : hz - 4;
    c.fillStyle = p.sun;
    if (n < 0.5) {
      const y0 = low + (top - low) * S.hs, y = y0 + (under - y0) * this.smooth(n * 2);
      c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); c.strokeStyle = p.ring; c.lineWidth = 1.25; c.stroke();
    } else {
      const y1 = low + (top - low) * S.hm, y = under + (y1 - under) * this.smooth(n * 2 - 1);
      c.save(); c.beginPath(); c.arc(x, y, r * 0.82, 0, T); c.clip();
      c.beginPath(); c.rect(x - r, y - r, r * 2, r * 2); c.arc(x + r * 0.36, y - r * 0.2, r * 0.7, 0, T); c.fill('evenodd');
      c.restore();
    }
    this.clouds(c);
  }

  /* ---------- au loin. La côte de départ : des collines pâles, deux éoliennes, le phare. Elle se tient à droite du voilier et glisse à peine
     sur tout le trajet : le phare est en vue dès le départ. Entre elle et les voiles, une scène : le décor du secteur de l'étape s'y lève
     à l'approche, et s'y recouche au départ, ou reste en vue dans le sillage du voilier tant que dure sa période. Rien d'autre ne disparaît. Pendant le
     stage mené à l'étranger, la côte de départ reste en vue,
     mais loin derrière : elle rapetisse et passe à gauche du voilier (aw, de 0 à 1), puis revient au retour ---------- */
  far(c) { const L = this.isles(); this.back(c, L, true); this.hills(c); this.back(c, L, false); this.home(c); }
  /* où se tient le phare de la côte de départ, et à quelle taille */
  homeAt() { const F = this.G.far, e = this.S.aw || 0, x = F.lh - F.sh * this.S.prog; return { x: F.lhB == null ? x : x + (F.lhB - x) * e, k: 1 - 0.4 * e }; }
  hill(c, x, hw, hh, y) { c.beginPath(); c.moveTo(x - hw, y + 6); c.bezierCurveTo(x - hw * 0.45, y - hh * 1.35, x + hw * 0.15, y - hh * 1.3, x + hw, y + 6); c.closePath(); c.fill(); }
  hills(c) {
    const G = this.G, us = G.us, hz = G.base[0] + 2, off = G.far.sh * this.S.prog;
    c.fillStyle = this.pal().coast;
    for (const [x0, w, h] of [[G.W * 0.08, 170, 13], [G.W * 0.33, 250, 14], [G.W * 0.47, 150, 12]]) this.hill(c, x0 - off, w * us * 0.5, h * us, hz);
  }
  /* une éolienne : son mât, ses trois pales. Elles tournent plus vite quand la risée passe */
  mill(c, x, y, hh, ph, w) {
    const ty = y - hh;
    c.lineWidth = 1.8 * w; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, ty); c.stroke();
    c.lineWidth = 1.5 * w; c.beginPath();
    for (let b = 0; b < 3; b++) { const a = this.S.spin + ph + b * 2.0943951; c.moveTo(x, ty); c.lineTo(x + Math.cos(a) * hh * 0.4, ty + Math.sin(a) * hh * 0.4); }
    c.stroke();
  }
  home(c) {
    const G = this.G, S = this.S, p = this.pal(), us = G.us, hz = G.base[0] + 2, F = G.far, H = this.homeAt();
    c.save(); c.translate(H.x, hz); c.scale(H.k, H.k);
    c.fillStyle = p.coast; this.hill(c, -6 * us, 150 * us, 20 * us, 0); this.hill(c, G.W * 0.235, 90 * us, 14 * us, 0);
    /* quand le phare vient se ranger près du sillage, ses éoliennes s'effacent : la place est aux îles que le voilier a dépassées */
    const ma = F.isl && F.isl.glide ? 1 - (S.aw || 0) : 1;
    if (ma > 0.01) { c.strokeStyle = p.mill; c.lineCap = 'round'; c.globalAlpha = ma; F.mills.forEach(([dx, h], i) => this.mill(c, dx, 0, h * us, i * 0.9, us)); c.globalAlpha = 1; }
    /* le phare. De jour, on ne voit pas son faisceau : sa lanterne lance un éclat bref, toutes les trois secondes.
       De nuit, elle reste allumée. Animations réduites : un feu fixe */
    const s = 1.3 * us;
    const rm = this.state.reduced, q = S.t % 3.2, fl = rm ? 1 : q < 0.08 ? q / 0.08 : q < 0.3 ? 1 : q < 0.52 ? (0.52 - q) / 0.22 : 0, lit = Math.max(S.nE, fl), ray = rm ? 0 : fl * (1 - S.nE);
    c.translate(0, -9 * us); c.scale(s, s);
    const hw = (y) => 9 + (3 * y) / 74;
    c.fillStyle = p.lh; c.beginPath(); c.moveTo(-9, 2); c.lineTo(-6, -74); c.lineTo(6, -74); c.lineTo(9, 2); c.closePath(); c.fill();
    c.fillStyle = p.lhBand;
    for (const [y0, y1] of [[-16, -30], [-46, -60]]) { c.beginPath(); c.moveTo(-hw(y0), y0); c.lineTo(-hw(y1), y1); c.lineTo(hw(y1), y1); c.lineTo(hw(y0), y0); c.closePath(); c.fill(); }
    c.fillStyle = p.lhCap; c.fillRect(-9.5, -77, 19, 3); c.fillRect(-5.5, -88, 11, 11); c.fillRect(-2, -8, 4, 10);
    c.beginPath(); c.moveTo(-7.5, -88); c.lineTo(0, -97); c.lineTo(7.5, -88); c.closePath(); c.fill();
    c.fillStyle = p.lhOff; c.fillRect(-3.4, -86, 6.8, 7);
    if (lit > 0.01) { c.globalAlpha = lit; c.fillStyle = p.lhLight; c.fillRect(-3.4, -86, 6.8, 7); c.globalAlpha = 1; }
    if (ray > 0.02) {
      /* l'éclat : trois traits nets de chaque côté de la lanterne */
      c.strokeStyle = p.lhLight; c.lineWidth = 1.6; c.lineCap = 'round'; c.globalAlpha = ray; c.beginPath();
      for (const a of [-0.42, 0, 0.42, 2.72, 3.14159, 3.56]) { const ca = Math.cos(a), sa = Math.sin(a), r1 = a === 0 || a > 3.1 && a < 3.2 ? 15.5 : 13.5; c.moveTo(ca * 9.5, -82.5 + sa * 9.5); c.lineTo(ca * r1, -82.5 + sa * r1); }
      c.stroke(); c.globalAlpha = 1;
    }
    c.restore();
  }

  /* ---------- à mi-distance : trois îlots, qui passent plus vite que la côte et plus lentement que les bouées.
     Au repos, un îlot tombe toujours à une demi-étape du voilier, jamais contre sa coque, et aucun ne voisine avec un port.
     Leur taille suit la place libre, et sur un écran trop étroit pour les loger proprement, on ne les dessine pas ---------- */
  mid(c) {
    const G = this.G, S = this.S, p = this.pal(), T = 6.283185307, f = 0.8, yb = G.base[this.K.RB] + 6 * G.us;
    const us = Math.min(G.us, (0.5 * f * G.D - G.len * 0.5 - 14 * G.us) / 66); if (us < 0.45) return;
    const X = (q) => G.fx + ((q + 0.5) * G.D - S.cam) * f, seen = (x) => x > -120 * us && x < G.W + 120 * us;
    const rock = (x, w, h) => {
      c.beginPath(); c.moveTo(x - w / 2, yb + 40);
      c.lineTo(x - w / 2, yb); c.bezierCurveTo(x - w * 0.42, yb - h * 1.25, x - w * 0.05, yb - h * 1.45, x + w * 0.12, yb - h * 0.95);
      c.bezierCurveTo(x + w * 0.3, yb - h * 0.9, x + w * 0.42, yb - h * 0.5, x + w / 2, yb); c.lineTo(x + w / 2, yb + 40); c.closePath(); c.fill();
    };
    /* une île basse et ses trois pins parasols, deux fois sur le trajet */
    let x = 0;
    for (const q of [1, 5]) {
      x = X(q); if (!seen(x)) continue;
      c.fillStyle = p.isle; rock(x, 128 * us, 10 * us);
      c.fillStyle = p.isle2; c.strokeStyle = p.isle2; c.lineWidth = 1.8 * us; c.lineCap = 'round';
      for (const [dx, h, lean, cw] of [[-27, 14, -2, 25], [2, 19, 1.5, 31], [29, 13, 3, 22]]) {
        const x0 = x + dx * us, y0 = yb - 9 * us, x1 = x0 + lean * us, y1 = y0 - h * us;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        c.beginPath(); c.ellipse(x1, y1 + 2.5 * us, cw * us * 0.5, cw * us * 0.3, 0, Math.PI, T); c.closePath(); c.fill();
      }
    }
    /* deux rochers */
    x = X(3);
    if (seen(x)) { c.fillStyle = p.isle; rock(x - 19 * us, 72 * us, 22 * us); rock(x + 35 * us, 46 * us, 12 * us); this.seal(c, x + 31 * us, yb - 13.6 * us, us * 0.95); }
    /* une pêcherie : la cabane sur pilotis des côtes de l'Atlantique, et son carrelet, le filet carré qu'on relève au bout d'une perche */
    x = X(2);
    if (seen(x)) {
      const fy = yb - 27 * us;
      c.strokeStyle = p.isle2; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 1.9 * us; c.beginPath();
      for (const [a, b] of [[-15, -18], [-5, -6], [5, 6], [15, 18]]) { c.moveTo(x + a * us, fy); c.lineTo(x + b * us, yb + 8); }
      c.moveTo(x - 15 * us, fy + 3 * us); c.lineTo(x + 6 * us, yb + 2);
      c.stroke();
      c.fillStyle = p.isle2; c.fillRect(x - 20 * us, fy - 1.2 * us, 40 * us, 2.6 * us);
      c.fillStyle = p.isle; c.fillRect(x - 13 * us, fy - 16 * us, 24 * us, 15 * us);
      c.fillStyle = p.isle2; c.beginPath(); c.moveTo(x - 17 * us, fy - 15.5 * us); c.lineTo(x - 1 * us, fy - 27 * us); c.lineTo(x + 15 * us, fy - 15.5 * us); c.closePath(); c.fill();
      c.fillRect(x - 3 * us, fy - 11 * us, 5 * us, 10 * us);
      /* le carrelet se balance à peine au bout de sa perche */
      const sw = this.state.reduced ? 0 : Math.sin(S.t * 0.9) * 1.6 * us, nx = x + 46 * us + sw, ny = yb - 22 * us, tx = x + 44 * us, ty = fy - 24 * us;
      c.lineWidth = 1.5 * us; c.beginPath(); c.moveTo(x + 11 * us, fy - 4 * us); c.lineTo(tx, ty); c.stroke();
      c.lineWidth = 1.1 * us; c.beginPath(); c.moveTo(tx, ty); c.lineTo(nx - 13 * us, ny); c.moveTo(tx, ty); c.lineTo(nx + 13 * us, ny);
      c.moveTo(nx - 13 * us, ny); c.lineTo(nx + 13 * us, ny); c.moveTo(nx - 13 * us, ny); c.quadraticCurveTo(nx, ny + 11 * us, nx + 13 * us, ny);
      c.moveTo(nx - 6 * us, ny); c.quadraticCurveTo(nx - 3 * us, ny + 5 * us, nx - 5 * us, ny + 5.6 * us); c.moveTo(nx + 6 * us, ny); c.quadraticCurveTo(nx + 3 * us, ny + 5 * us, nx + 5 * us, ny + 5.6 * us);
      c.stroke();
    }
    /* un rocher et sa balise : une perche, deux cônes */
    x = X(6);
    if (seen(x)) {
      c.fillStyle = p.isle; rock(x - 6 * us, 70 * us, 19 * us); rock(x + 32 * us, 38 * us, 10 * us);
      const bx = x - 4 * us, by = yb - 22 * us;
      c.strokeStyle = p.isle2; c.lineCap = 'round'; c.lineWidth = 2 * us; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - 25 * us); c.stroke();
      c.fillStyle = p.isle2; c.beginPath();
      for (const q of [0, 1]) { const y = by - (26 + q * 9) * us; c.moveTo(bx - 4.6 * us, y); c.lineTo(bx, y - 7.6 * us); c.lineTo(bx + 4.6 * us, y); c.closePath(); }
      c.fill();
      this.shag(c, x + 29 * us, yb - 11.4 * us, us * 0.95);
    }
  }

  /* ---------- la grosse vague des longues traversées : une seule crête, de la même famille que les autres.
     Elle se lève derrière le voilier, le porte de repère en repère, puis le dépasse et retombe à l'arrivée ---------- */
  swell(c) {
    const S = this.S, G = this.G, e = S.bwE; if (!(e > 0.01)) return;
    const p = this.pal(), R = this.K.RB, T = 6.283185307, d = S.bwD, H = this.bwH(), r = (G.len * 3) / T, k = 0.66;
    const xc = this.sx(S.bwX), yb = G.base[R] + G.A[R] + 2, hh = (th) => (1 + Math.cos(th)) / 2;
    const X = (th) => xc + d * (r * (th - k * Math.sin(th)) + H * 0.3 * Math.pow(hh(th), 3)), Y = (th) => yb - H * hh(th);
    const g = c.createLinearGradient(0, yb - H, 0, yb); g.addColorStop(0, p.sea[4]); g.addColorStop(0.75, p.sea[2]); g.addColorStop(1, p.sea[2]);
    c.beginPath(); c.moveTo(X(-Math.PI), yb + 30);
    for (let th = -Math.PI; th <= Math.PI + 0.001; th += 0.12) c.lineTo(X(th), Y(th));
    c.lineTo(X(Math.PI), yb + 30); c.closePath(); c.fillStyle = g; c.fill();
    /* sa crête blanchit, comme les moutons des autres rangées */
    c.fillStyle = p.cap; c.globalAlpha = p.capA * e; c.beginPath();
    for (let q = -1; q <= 1.001; q += 0.125) { const th = q * 0.9; c.lineTo(X(th), Y(th)); }
    for (let q = 1; q >= -1.001; q -= 0.125) { const th = q * 0.9; c.lineTo(X(th), Y(th) + (2 + H * 0.1) * (1 - q * q)); }
    c.closePath(); c.fill(); c.globalAlpha = 1;
  }

  /* ---------- une rangée de vagues : un aplat, un dégradé, quelques moutons ---------- */
  wave(c, i) {
    const G = this.G, S = this.S, K = this.K, p = this.pal(), T = 6.283185307;
    const L = G.L[i], r = L / T, k = K.SH[i], A = G.A[i] * (1 + S.gale * 0.35);
    const base = G.base[i] + Math.sin(S.t * 0.9 + i * 1.7) * G.bob[i], ph = S.ph[i] - S.cam * K.PAR[i], sg = K.VEL[i] > 0 ? 1 : -1, lean = K.LEAN[i] * A * sg;
    const n0 = Math.floor((-L * 1.3 - ph) / L), n1 = Math.ceil((G.W + L * 1.3 - ph) / L);
    const X = (th) => { const h = (1 + Math.cos(th)) / 2; return ph + r * (th - k * Math.sin(th)) + lean * this.cm(i, Math.floor(th / T + 0.5)) * h * h * h; };
    const Y0 = (th) => { const ct = Math.cos(th); return base - A * ct * (ct > 0 ? this.cm(i, Math.floor(th / T + 0.5)) : 1); };
    /* sous le voilier, la grosse vague soulève aussi cette rangée */
    const Y = i === K.RB && S.bwE > 0.01 ? (th) => Y0(th) - this.lift(X(th)) : Y0;
    const t0 = n0 * T - Math.PI, t1 = n1 * T + Math.PI, bot = G.H + 6;
    const lo = i + 1 < K.N ? G.base[i + 1] + G.A[i + 1] : G.H, g = c.createLinearGradient(0, base - A, 0, lo);
    g.addColorStop(0, p.sea[i]); g.addColorStop(1, p.seaLo[i]);
    c.beginPath(); c.moveTo(X(t0), bot);
    for (let th = t0; th <= t1; th += 0.16) c.lineTo(X(th), Y(th));
    c.lineTo(X(t1), bot); c.closePath(); c.fillStyle = g; c.fill();
    if (!i) return;
    /* moutons : un croissant blanc sur les crêtes qui enflent */
    c.fillStyle = p.cap;
    for (let n = n0; n <= n1; n++) {
      const w = this.clamp((this.cm(i, n) - 0.98) / 0.26, 0, 1); if (w < 0.04) continue;
      const tc = n * T, hgt = (1 + A * 0.2) * w;
      c.globalAlpha = p.capA * w; c.beginPath();
      for (let q = -1; q <= 1.001; q += 0.125) { const th = tc + q * 0.95; c.lineTo(X(th), Y(th)); }
      for (let q = 1; q >= -1.001; q -= 0.125) { const th = tc + q * 0.95; c.lineTo(X(th), Y(th) + hgt * (1 - q * q)); }
      c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
  }

  /* ---------- les décors. Un par secteur d'activité, et une école commune aux formations : il se lève derrière la mer du fond quand le
     voilier approche de l'étape. Deux étapes voisines qui partagent le même décor le gardent levé de l'une à l'autre. Tous tiennent dans
     la même scène, et dans les tons pâles des lointains : rien n'y dispute la vedette au voilier. Leurs enseignes sont blanches le jour
     et s'allument la nuit.
     Une île ne se recouche pas tant que dure la période de son étape. Elle ne bouge pas non plus : c'est le voilier qui repart et passe
     devant elle. Elle défile derrière ses voiles, de la scène jusqu'à son sillage, où elle reste en vue, plus petite et fondue dans le
     ciel ; elle y recule encore un peu à chaque étape, et ne s'y couche que quand la période finit ---------- */
  /* le plan des îles, tiré des dates. Pour chaque décor : les haltes où il tient la scène (at) ; les périodes qui le gardent en vue
     après leur halte (held : de quelle halte à quelle halte ; hard quand la halte suivante le ramène en scène ; et la halte où le voilier
     le quitte, la dernière des haltes voisines qui le partagent) ; son tour d'arrivée (ord, la halte de sa première période qui dure) */
  farPlan() {
    if (this.FP) return this.FP;
    const BK = this.stops().map((s) => s.back || ''), to = this.tl().to, N = BK.length, list = [], by = {};
    for (let j = 0; j < N; j++) {
      const K = BK[j]; if (!K) continue;
      if (!by[K]) list.push(by[K] = { K, at: [], held: [], ord: 0 });
      const k = by[K], H = Math.min(N - 1, Math.floor(to[j] + 1e-6));
      k.at.push(j);
      if (H > j) { if (!k.held.length) k.ord = j; let z = j; while (BK[z + 1] === K) z++; k.held.push([j, H, BK[H + 1] === K, z]); }
    }
    return (this.FP = { BK, list });
  }
  /* où en est chaque île, pour la position de la vue. near : ce qu'elle a de levé en scène, 1 à ses haltes et de l'une à l'autre quand
     elles se suivent. m : son plan, de 0 en scène à 1 dans le sillage. up : ce qu'elle a de levé. fw : ce qu'elle déploie de ses alentours,
     quand la scène les loge. age : le chemin fait depuis la halte où le voilier l'a quittée, en nombre de haltes.
     Dans le sillage (glide), m suit la vue : pendant tout le trajet qui suit sa halte, l'île défile derrière les voiles, et le voilier
     passe devant elle. Elle reste levée tant que dure une de ses périodes, puis se couche, en un tiers de trajet ; si la halte suivante
     ramène son décor en scène, elle se couche dans le sillage pendant qu'il se relève devant.
     Sans sillage (isl nul, sur tablette et téléphone), l'île ne se montre qu'à sa halte : elle se couche au départ et ne revient pas.
     Ses périodes se lisent en mer et sur la mini-carte.
     La liste est rangée dans l'ordre du dessin : le sillage d'abord, de la plus lointaine à la plus proche */
  isles() {
    const G = this.G, F = G.far, st = F.stage, I = F.isl, pos = this.S.cam / G.D, o = this.IL;
    if (o && o.pos === pos && o.F === F) return o.L;
    const L = [];
    if (st) {
      const P = this.farPlan(), i0 = Math.max(0, Math.floor(pos));
      for (const k of P.list) {
        let near = P.BK[i0] === k.K && P.BK[i0 + 1] === k.K ? 1 : 0, held = 0, z = -1;
        if (I && I.glide) {
          for (const [, b, hard, e] of k.held) if (pos > e) { const h = pos <= b ? 1 : this.smooth(1 - (pos - b) / (hard ? 0.5 : 0.3)); if (h > held) { held = h; z = e; } }
          /* l'île que le voilier vient de quitter n'est plus en scène : c'est elle qui défile. Une halte plus loin peut relever son décor devant */
          for (const i of k.at) if (held < 0.004 || i > z) near = Math.max(near, this.smooth((1 - Math.abs(pos - i)) * 2 - 1));
          if (held >= 0.004) L.push({ k, m: Math.min(1, pos - z), up: held, age: pos - z });
          if (near >= 0.004) L.push({ k, m: 0, up: near, age: 0 });
          continue;
        }
        for (const i of k.at) near = Math.max(near, this.smooth((1 - Math.abs(pos - i)) * 2 - 1));
        /* pas de sillage : l'île ne se montre qu'à sa halte ; elle se couche au départ et ne revient pas */
        if (near >= 0.004) L.push({ k, m: 0, up: near, age: 0 });
      }
      for (const e of L) { e.fw = st.full ? 1 - this.smooth(e.m * 2.5) : 0; e.rank = 0; if (e.m > 0) for (const q of L) if (q.m > 0 && q.k.ord > e.k.ord) e.rank += q.up * q.m; }
      L.sort((a, b) => (b.m > 0) - (a.m > 0) || b.age - a.age || a.k.ord - b.k.ord);
    }
    this.IL = { pos, F, L };
    return L;
  }
  /* les îles d'un des deux plans : le plus lointain (deep) se dessine avant les collines, l'autre après. De la scène à son sillage,
     l'île que le voilier dépasse rapetisse, monte un peu, pâlit. Une fois dans le sillage (age au-delà de 1), elle s'éloigne encore à
     chaque étape, de moins en moins (f) : toujours vers l'arrière, jamais vers le voilier */
  back(c, L, deep) {
    const G = this.G, st = G.far.stage, I = G.far.isl, y0 = G.base[0] + 7;
    for (const e of L) {
      if ((e.m > 0.5) !== deep) continue;
      const m = e.m; let s = st.u, x = st.x0, up = 0;
      if (m && I.glide) { const f = e.age > 1 ? 1 - Math.pow(0.5, e.age - 1) : 0; s = (st.u + (I.u - st.u) * m) * (1 - 0.34 * f); x = st.x0 + (I.x - st.x0) * m - I.cr * f; up = I.up * (m + 0.3 * f); }
      else if (m) { s = st.u + (I.u - st.u) * m; x = st.x0 + (I.x + e.rank * I.dx - st.x0) * m; up = I.up * m; }
      c.save(); c.translate(x, y0 - up + (1 - e.up) * 132 * s); c.scale(s, s);
      this.decor(c, e.k.K, e.fw, m, up / s);
      c.restore();
    }
  }
  /* les tons d'une île selon son plan. Devant (0) : ceux des lointains. Au second plan (1) : les mêmes, fondus dans le ciel de l'horizon
     (haze), et des fenêtres moins vives la nuit. Entre les deux : le temps qu'elle recule ou revienne */
  tones(p, m) {
    if (m < 0.004) return p.T0 || (p.T0 = { A: p.city[0], B: p.city[1], C: p.palm, sign: p.sign, coast: p.coast, mill: p.mill, lit: 1 });
    if (m > 0.996 && p.T1) return p.T1;
    const o = this.TN; if (o && o.p === p && o.m === m) return o.t;
    const f = m * p.haze, sky = this.rgbOf(p.sky[2]);
    const q = (v) => { const a = this.rgbOf(v); return 'rgb(' + Math.round(a[0] + (sky[0] - a[0]) * f) + ',' + Math.round(a[1] + (sky[1] - a[1]) * f) + ',' + Math.round(a[2] + (sky[2] - a[2]) * f) + ')'; };
    const t = { A: q(p.city[0]), B: q(p.city[1]), C: q(p.palm), sign: q(p.sign), coast: q(p.coast), mill: q(p.mill), lit: 1 - 0.5 * m };
    if (m > 0.996) p.T1 = t; else this.TN = { p, m, t };
    return t;
  }
  rgbOf(v) { return v.charAt(0) === '#' ? [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)] : v.match(/\d+/g).map(Number); }
  /* un décor, dessiné dans sa boîte : 150 de large pour son cœur, 250 avec ses alentours ; le sol à zéro, tout ce qui monte en négatif.
     A et B : les deux tons des lointains. C : le ton des détails. SG : le blanc des enseignes et des vitrines. Tous suivent le plan de
     l'île (tm). fw : ce que l'île déploie de ses alentours. La terre s'allonge d'abord (W), puis ce qui s'y tient se lève (ex).
     dig : ce dont la terre descend sous le sol, pour une île du second plan, qui se tient plus haut */
  decor(c, kind, fw, tm, dig) {
    const S = this.S, p = this.pal(), T = 6.283185307, rm = this.state.reduced, tn = this.tones(p, tm), A = tn.A, B = tn.B, C = tn.C, SG = tn.sign, nE = S.nE * tn.lit;
    const W = 150 + 100 * Math.min(1, fw * 2), ex = this.smooth(fw * 2 - 1);
    const ext = (fn) => { if (ex < 0.004) return; c.save(); if (ex < 0.996) { c.beginPath(); c.rect(-40, -260, 420, 260); c.clip(); c.translate(0, (1 - ex) * 104); } fn(); c.restore(); };
    const box = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const dome = (col, x, y, rx, ry) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, T); c.closePath(); c.fill(); };
    const poly = (col, q) => { c.fillStyle = col; c.beginPath(); c.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) c.lineTo(q[j], q[j + 1]); c.closePath(); c.fill(); };
    const line = (col, w, q) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) c.lineTo(q[j], q[j + 1]); c.stroke(); };
    const dot = (col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); };
    /* une fenêtre qui s'allume la nuit */
    const lit = (x, y, w, h) => { if (nE > 0.05) { c.globalAlpha = nE * 0.8; box(p.lhLight, x, y, w, h); c.globalAlpha = 1; } };
    /* le sol : une langue de terre de la couleur des collines. Tout le reste se pose dessus */
    const ground = () => { c.fillStyle = tn.coast; c.beginPath(); c.moveTo(-16, 8 + dig); c.lineTo(-16, 8); c.quadraticCurveTo(-10, -14, 6, -14); c.lineTo(W - 6, -14); c.quadraticCurveTo(W + 10, -14, W + 16, 8); c.lineTo(W + 16, 8 + dig); c.closePath(); c.fill(); c.translate(0, -14); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (kind === 'Food') {
      /* restauration rapide : un kiosque de bord de mer, son burger géant sur le toit, sa terrasse à parasols, des cabines de plage */
      ground();
      const fw = rm ? 0 : Math.sin(S.t * 5) * 1.3;
      box(C, 13, -46, 2, 46); poly(B, [15, -46, 30, -42 + fw, 15, -38]);
      box(B, 30, -27, 74, 27); box(C, 24, -32, 86, 5);
      box(SG, 44, -21, 46, 11); box(C, 41, -10, 52, 2.2);
      box(C, 58, -37, 2, 5); box(C, 76, -37, 2, 5);
      c.fillStyle = C; this.rr(c, 52, -43, 32, 6, [2, 2, 3, 3]); this.rr(c, 50, -49.6, 36, 4.6, 2.3);
      dome(C, 68, -53.6, 17, 12);
      c.strokeStyle = SG; c.lineWidth = 1.7; c.beginPath(); c.moveTo(51, -51.6);
      for (let k = 0; k < 6; k++) c.quadraticCurveTo(53.85 + k * 5.7, -51.6 + (k % 2 ? 1.5 : -1.5), 56.7 + k * 5.7, -51.6);
      c.stroke();
      for (const [x, y] of [[61, -59.4], [68, -62], [75, -59.4]]) dot(SG, x, y, 1);
      for (const [x, col, rx] of [[122, C, 11], [143, B, 10]]) { box(C, x - 0.8, -17, 1.6, 17); dome(col, x, -16.5, rx, 6.5); box(C, x - 6, -7.2, 12, 1.7); }
      ext(() => {
        [164, 186, 208].forEach((x, j) => { box(j % 2 ? B : A, x, -15, 16, 15); box(j % 2 ? A : B, x + 3.4, -15, 2.4, 15); box(j % 2 ? A : B, x + 10.2, -15, 2.4, 15); poly(C, [x - 2, -15, x + 8, -24, x + 18, -15]); });
        line(B, 2.2, [236, 0, 238, -27]); dome(B, 238, -24.5, 15, 9);
        c.strokeStyle = C; c.lineWidth = 1; c.beginPath(); c.moveTo(110, -31.5); c.quadraticCurveTo(141, -25, 172, -24); c.stroke();
        for (let j = 0; j < 5; j++) { const t = 0.14 + j * 0.18, u = 1 - t, x = u * u * 110 + 2 * t * u * 141 + t * t * 172, y = u * u * -31.5 + 2 * t * u * -25 + t * t * -24; poly(j % 2 ? SG : C, [x - 2.5, y, x + 2.5, y, x, y + 5.2]); }
      });
    } else if (kind === 'Diy') {
      /* bricolage : une grande surface, son fronton au marteau, des planches empilées, une échelle */
      ground();
      box(C, 2, -4.5, 20, 4.5); box(C, 3, -10, 18, 4.5); box(C, 5, -15.5, 14, 4.5);
      box(B, 26, -30, 112, 30); box(C, 26, -32.5, 112, 2.5); box(C, 59, -64.5, 46, 32);
      /* le marteau : sa table à gauche, sa panne fendue à droite, son manche. Il tient au milieu du fronton, de l'air tout autour */
      c.save(); c.translate(80.7, -46.4); c.rotate(0.72); c.scale(0.9, 0.9); c.fillStyle = SG;
      this.rr(c, -1.5, -8, 3, 19.5, 1.5); this.rr(c, -8.4, -11.6, 3, 7.2, 0.8); c.fillRect(-5.6, -10.4, 2.4, 4.8); this.rr(c, -3.4, -11, 6.2, 6, 0.8);
      c.beginPath(); c.moveTo(2.2, -11); c.quadraticCurveTo(7.6, -11.2, 9, -5.4); c.lineTo(7.7, -5); c.quadraticCurveTo(6.6, -8.4, 2.2, -7.6); c.closePath(); c.fill();
      c.restore();
      box(SG, 73, -13, 18, 13); box(C, 69, -16, 26, 2.4); box(C, 81.4, -13, 1.2, 13);
      box(A, 32, -21, 20, 6.5); lit(32, -21, 20, 6.5); box(A, 112, -21, 20, 6.5); lit(112, -21, 20, 6.5);
      c.strokeStyle = C; c.lineWidth = 1.4; c.beginPath(); c.moveTo(35.5, 0); c.lineTo(41, -23); c.moveTo(42, 0); c.lineTo(47.5, -23);
      for (let j = 1; j < 5; j++) { const t = j / 5; c.moveTo(35.5 + 5.5 * t, -23 * t); c.lineTo(42 + 5.5 * t, -23 * t); }
      c.stroke();
    } else if (kind === 'School') {
      /* formation : la même école pour les trois diplômes. Une façade à colonnes, des marches, une porte en arc, et au fronton la coiffe
         de diplômé ; un drapeau au faîte, deux ailes dont les fenêtres s'allument la nuit */
      ground();
      const fw = rm ? 0 : Math.sin(S.t * 4.4) * 1.2;
      for (const x0 of [8, 108]) {
        box(B, x0, -27, 34, 27); box(C, x0 - 2, -29.2, 38, 2.2);
        for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const x = x0 + 4 + k * 10, y = -23 + r * 10; box(A, x, y, 6, 5.5); if (this.hash(x * 0.37 + r * 2.1) > 0.45) lit(x, y, 6, 5.5); }
      }
      box(C, 35, -2.2, 80, 2.2); box(C, 38.5, -4.4, 73, 2.2);
      box(A, 42, -40, 66, 35.6);
      c.fillStyle = SG; this.rr(c, 69, -25, 12, 20.6, [6, 6, 0, 0]);
      for (const x of [45, 57, 88, 100]) { box(B, x, -38, 5, 33.6); box(C, x - 1.1, -40, 7.2, 2); box(C, x - 1.1, -6.4, 7.2, 2); }
      box(C, 39, -43.5, 72, 3.5); poly(C, [36.5, -43.5, 75, -69, 113.5, -43.5]);
      box(C, 74.2, -86, 1.6, 17.5); poly(B, [75.8, -86, 89, -82.5 + fw, 75.8, -79]);
      /* la coiffe de diplômé : le carré, la calotte, le gland qui pend */
      poly(SG, [62, -53.6, 75, -58.6, 88, -53.6, 75, -48.6]);
      c.fillStyle = SG; this.rr(c, 68.2, -51.4, 13.6, 5.6, [0, 0, 3, 3]);
      line(SG, 1.2, [84.5, -52.2, 84.5, -46.6]); box(SG, 83.5, -46.8, 2, 2.6);
    } else if (kind === 'Soft') {
      /* édition de logiciels : une tour de bureaux, une aile basse, et sur son toit un panneau qui parle le langage du code */
      ground();
      box(B, 24, -74, 46, 74); box(C, 46.2, -88, 1.6, 14); box(C, 54, -78, 10, 4);
      for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) { const x = 29 + k * 10, y = -68 + r * 8.4; box(A, x, y, 6, 4.4); if (this.hash(r * 4.3 + k * 1.7) > 0.52) lit(x, y, 6, 4.4); }
      box(A, 70, -34, 76, 34); box(B, 76, -27.5, 64, 4.6); box(B, 76, -18, 64, 4.6); lit(76, -27.5, 26, 4.6); lit(112, -18, 28, 4.6);
      box(SG, 102, -9.5, 12, 9.5);
      box(C, 96, -39, 2, 5); box(C, 122, -39, 2, 5); c.fillStyle = C; this.rr(c, 88, -58, 44, 19, 2.5);
      c.strokeStyle = SG; c.lineWidth = 2.3; c.beginPath();
      c.moveTo(99.5, -53); c.lineTo(94, -48.5); c.lineTo(99.5, -44); c.moveTo(106.8, -43.2); c.lineTo(113.2, -53.8); c.moveTo(120.5, -53); c.lineTo(126, -48.5); c.lineTo(120.5, -44);
      c.stroke();
    } else if (kind === 'Club') {
      /* musique : une scène de plein air. Son toit, ses projecteurs qui s'allument la nuit, deux murs d'enceintes, la table du DJ et,
         au fond, un grand disque en guise d'enseigne ; plus loin, le public et une guirlande de fanions */
      ground();
      box(C, 22, -6, 106, 6);
      for (const x of [5, 129]) { box(B, x, -36, 16, 36); dot(A, x + 8, -26.5, 4.4); dot(A, x + 8, -12.5, 5.8); }
      box(B, 34, -62, 82, 56); box(C, 28, -68, 94, 6); poly(C, [28, -68, 75, -81, 122, -68]);
      box(C, 30, -62, 2.6, 56); box(C, 117.4, -62, 2.6, 56);
      for (const x of [46, 65.5, 84.5, 104]) { box(C, x - 2.2, -62, 4.4, 5); lit(x - 2.2, -62, 4.4, 5); }
      dot(SG, 75, -39, 14.5); dot(C, 75, -39, 5); dot(SG, 75, -39, 1.4);
      c.strokeStyle = C; c.lineWidth = 0.9; c.beginPath(); c.arc(75, -39, 10.4, 0, T); c.stroke();
      box(A, 55, -18, 40, 12); box(C, 52, -20.4, 46, 2.6); lit(58, -14.5, 34, 3);
      ext(() => {
        for (const [x, col] of [[160, C], [171, B], [183, C], [195, B], [206, C]]) { dot(col, x, -12.6, 2.7); c.fillStyle = col; this.rr(c, x - 2.9, -9.4, 5.8, 9.4, [2, 2, 0, 0]); }
        box(C, 233, -40, 1.8, 40);
        c.strokeStyle = C; c.lineWidth = 1; c.beginPath(); c.moveTo(122, -66); c.quadraticCurveTo(180, -36, 233, -39); c.stroke();
        for (let j = 0; j < 6; j++) { const t = 0.12 + j * 0.15, u = 1 - t, x = u * u * 122 + 2 * t * u * 180 + t * t * 233, y = u * u * -66 + 2 * t * u * -36 + t * t * -39; poly(j % 2 ? SG : C, [x - 2.5, y, x + 2.5, y, x, y + 5.2]); }
      });
    } else if (kind === 'Plant') {
      /* industrie : une usine à toit en dents de scie, sa cheminée qui fume, et le chariot du magasinier devant ses caisses */
      ground();
      poly(C, [6, 0, 8.5, -80, 15.5, -80, 18, 0]); box(SG, 8.7, -73, 6.6, 3); box(C, 7.3, -82.6, 9.4, 2.6);
      for (let j = 0; j < 3; j++) { const u = rm ? 0.2 + j * 0.3 : (S.t * 0.2 + j / 3) % 1; c.globalAlpha = Math.min(1, u * 5) * (1 - u) * 0.85; dot(B, 14 + 30 * u + Math.sin(u * 5 + j) * 2.5, -88 - 22 * u, 4 + 8 * u); }
      c.globalAlpha = 1;
      box(B, 26, -22, 84, 22);
      for (let k = 0; k < 4; k++) { const x = 26 + k * 21; poly(B, [x, -22, x, -35, x + 21, -22]); box(A, x + 1.6, -33, 2.4, 9.5); lit(x + 1.6, -33, 2.4, 9.5); }
      box(C, 58, -15, 18, 15); box(A, 32, -16, 16, 5); box(A, 86, -16, 16, 5);
      box(C, 113, -7, 8, 7); box(B, 113.5, -14.5, 7, 7);
      c.fillStyle = C; this.rr(c, 124, -9.6, 13, 6.8, 1.5); box(C, 138, -21.5, 1.7, 21.5); box(C, 139, -4.6, 9.5, 1.5); box(B, 140.6, -12.4, 7.6, 7.6);
      line(C, 1.4, [125.3, -9.6, 126.2, -18.4, 134.6, -18.4, 135.6, -9.6]);
      dot(C, 127, -2.4, 2.5); dot(C, 134.6, -2.4, 2.5);
    } else if (kind === 'Grid') {
      /* énergie : des éoliennes, un pylône, un poste de transformation et son éclair ; puis la ligne court de poteau en poteau jusqu'aux
         maisons, dont les fenêtres s'allument la nuit. C'est le réseau de distribution */
      ground();
      c.strokeStyle = tn.mill; this.mill(c, 20, 0, 78, 0.4, 1.15); this.mill(c, 52, 0, 58, 1.7, 1.15);
      const px = 84, wire = (x0, y0, x1, y1, sag) => { c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); };
      c.strokeStyle = C; c.lineWidth = 1.3; c.beginPath();
      c.moveTo(px - 7, 0); c.lineTo(px - 1.6, -58); c.lineTo(px, -66); c.lineTo(px + 1.6, -58); c.lineTo(px + 7, 0);
      for (let k = 0; k < 4; k++) { const w0 = 7 - 1.35 * k, w1 = 7 - 1.35 * (k + 1); c.moveTo(px - w0, -k * 14.5); c.lineTo(px + w1, -(k + 1) * 14.5); c.moveTo(px + w0, -k * 14.5); c.lineTo(px - w1, -(k + 1) * 14.5); }
      c.moveTo(px - 13, -44); c.lineTo(px + 13, -44); c.moveTo(px - 9, -55); c.lineTo(px + 9, -55);
      c.stroke();
      for (const [x, y] of [[px - 13, -42.2], [px + 13, -42.2], [px - 9, -53.2], [px + 9, -53.2]]) dot(C, x, y, 1.3);
      c.fillStyle = C; this.rr(c, 104, -19, 10, 19, 1.5); this.rr(c, 117, -16.5, 10, 16.5, 1.5);
      line(C, 1.3, [106.5, -19, 106.5, -22.5]); line(C, 1.3, [111.5, -19, 111.5, -22.5]); line(C, 1.3, [122, -16.5, 122, -20]);
      box(B, 99, -7, 34, 7); c.strokeStyle = C; c.lineWidth = 0.9; c.beginPath(); for (let x = 101.5; x < 133; x += 5) { c.moveTo(x, -7); c.lineTo(x, 0); } c.stroke();
      box(C, 141.1, -15, 1.8, 15); c.fillStyle = C; this.rr(c, 133, -32, 18, 18, 4);
      poly(SG, [143.6, -29.6, 138.6, -22.1, 141.5, -22.1, 140.1, -16.4, 145.6, -24.6, 142.6, -24.6]);
      c.strokeStyle = C; c.lineWidth = 1; c.beginPath();
      wire(-18, -36, px - 13, -42.2, 5); wire(-18, -47, px - 9, -53.2, 5); wire(px + 13, -42.2, 106.5, -22.5, 4); wire(px + 9, -53.2, 122, -20, 7);
      c.stroke();
      ext(() => {
        c.strokeStyle = tn.mill; this.mill(c, 228, 0, 62, 2.9, 1.15);
        c.strokeStyle = C; c.lineWidth = 1; c.beginPath();
        wire(122, -20, 166, -34.4, 6); wire(178, -34.4, 202, -34.4, 4); wire(214, -34.4, 238, -34.4, 4); wire(250, -34.4, 270, -30, 3); wire(172, -31, 189, -20.5, 2); wire(208, -31, 225, -20.5, 2);
        c.stroke();
        for (const x of [172, 208, 244]) { box(C, x - 0.9, -34, 1.8, 34); box(C, x - 7, -32.6, 14, 1.5); for (const d of [-6, 0, 6]) dot(C, x + d, -34.4, 1.2); }
        for (const x of [180, 216]) { box(B, x, -12, 18, 12); poly(C, [x - 2, -12, x + 9, -21, x + 20, -12]); box(A, x + 3, -8.6, 4.4, 4.4); lit(x + 3, -8.6, 4.4, 4.4); box(C, x + 11, -7, 4, 7); }
      });
    } else if (kind === 'Miami') {
      /* santé et bien-être, à l'étranger : une ville haute au bord de l'eau, la croix d'une enseigne sur un toit, trois palmiers
         sur un banc de sable, un échassier les pieds dans l'eau */
      const TW = this.TW || (this.TW = [[54, 14, 30, 0, 0], [65, 20, 52, 1, 0], [88, 13, 40, 0, 0], [98, 24, 76, 1, 1], [124, 16, 46, 0, 0], [137, 15, 62, 1, 2]].map(([x, w, h, t, top]) => [58 + (x - 54) * 0.875, w * 0.875, h, t, top]));
      for (let tone = 0; tone < 2; tone++) {
        c.fillStyle = tone ? B : A;
        for (const [x, w, h, t, top] of TW) {
          if (t !== tone) continue;
          c.fillRect(x, -h, w, h + 6 + dig);
          if (top === 1) { c.fillRect(x + w / 2 - 5, -h - 6, 10, 7); c.fillRect(x + w / 2 - 1, -h - 19, 2, 14); }
          else if (top === 2) { c.fillRect(x + 3, -h - 5, w - 6, 6); c.fillRect(x + 6, -h - 9, w - 12, 5); }
        }
      }
      if (nE > 0.05) {
        c.fillStyle = p.lhLight; c.globalAlpha = nE * 0.75;
        for (const [x, w, h, t] of TW) {
          if (!t) continue;
          const cols = Math.floor((w - 4) / 5), rows = Math.floor((h - 8) / 7);
          for (let q = 0; q < 5; q++) c.fillRect(x + 3 + Math.floor(this.hash(x + q * 3.7) * cols) * 5, -h + 5 + Math.floor(this.hash(x * 1.3 + q * 5.1) * rows) * 7, 2.4, 3.4);
        }
        c.globalAlpha = 1;
      }
      box(C, 72.5, -58, 1.5, 6); box(C, 79.5, -58, 1.5, 6); dot(C, 76.4, -65, 8.6); box(SG, 71.2, -66.5, 10.4, 3); box(SG, 74.9, -70.2, 3, 10.4);
      c.fillStyle = tn.coast; c.beginPath(); c.moveTo(-18, 6 + dig); c.lineTo(-18, 6); c.bezierCurveTo(4, -20, 46, -20, 70, 6); c.lineTo(70, 6 + dig); c.closePath(); c.fill();
      c.strokeStyle = C;
      for (const [px, py, h, lean] of [[4, -7, 24, -4], [23, -12, 33, 5], [43, -9, 21, -2]]) {
        const tx = px + lean, ty = py - h, sw = rm ? 0 : Math.sin(S.t * 1.2 + px) * (0.035 + 0.06 * S.gale);
        c.lineWidth = 2.3; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + lean * 0.15, py - h * 0.5, tx, ty); c.stroke();
        c.lineWidth = 2.5; c.beginPath();
        for (const a0 of [-2.95, -2.35, -1.8, -1.3, -0.75, -0.2]) { const a = a0 + sw, L = 12.5; c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.75 - 2.5, tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.8 + 4.5); }
        c.stroke();
      }
      const nk = rm ? 0 : Math.sin(S.t * 0.8) * 0.7;
      c.strokeStyle = C; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-12.6, 4); c.lineTo(-12.6, -9); c.moveTo(-10.4, 4); c.lineTo(-10.4, -9);
      c.moveTo(-8.6, -12.4); c.bezierCurveTo(-5.4, -14, -9.6, -18, -6.6 + nk, -21.4); c.lineTo(-2.6 + nk, -20.2); c.stroke();
      c.fillStyle = C; c.beginPath(); c.ellipse(-11.4, -11.4, 4.8, 2.9, -0.15, 0, T); c.fill(); dot(C, -6.6 + nk, -21.6, 1.5);
    } else if (kind === 'Call') {
      /* la prochaine escale : une ville encore en pointillé, comme le port qui l'attend. Une tour, une boutique au point d'interrogation,
         et une grue qui pose la suite : elle reste à construire */
      const sw = rm ? 0 : Math.sin(S.t * 1.1) * 2.2;
      c.translate(0, -14);
      c.strokeStyle = p.ghost; c.globalAlpha = 0.62; c.lineWidth = 1.5; c.setLineDash([5, 3.8]);
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(W + 8, 0);
      c.moveTo(18, 0); c.lineTo(18, -60); c.lineTo(46, -60); c.lineTo(46, 0); c.moveTo(32, -60); c.lineTo(32, -73);
      c.moveTo(56, 0); c.lineTo(56, -24); c.lineTo(86, -24); c.lineTo(86, 0); c.moveTo(52, -24); c.lineTo(90, -24);
      c.moveTo(122, 0); c.lineTo(122, -92); c.moveTo(106, -82); c.lineTo(150, -82); c.moveTo(108, -82); c.lineTo(122, -92); c.lineTo(146, -82);
      c.moveTo(141, -82); c.lineTo(141 + sw, -52);
      c.stroke();
      ext(() => {
        c.beginPath(); c.moveTo(160, 0); c.lineTo(160, -30); c.lineTo(178, -19); c.lineTo(178, -30); c.lineTo(196, -19); c.lineTo(196, -30); c.lineTo(214, -19); c.lineTo(214, 0);
        c.moveTo(224, 0); c.lineTo(224, -44); c.lineTo(236, -44); c.lineTo(236, -30); c.lineTo(246, -30); c.lineTo(246, 0);
        c.stroke();
      });
      c.setLineDash([]);
      c.beginPath(); c.rect(136.5 + sw, -52, 9, 8); c.moveTo(81, -37); c.arc(71, -37, 10, 0, T); c.stroke();
      c.fillStyle = p.ghost; c.font = '600 14px ui-sans-serif, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 71, -36.3);
      c.globalAlpha = 1;
    }
  }

  /* ---------- la vie autour. Tout reste pâle et lent : c'est un fond, il ne dispute rien au voilier ---------- */
  /* deux ou trois nuages dérivent dans le haut du ciel : des aplats à peine plus bleus que lui. Ils s'effacent avant la colonne du texte
     et ne passent jamais sous la carte */
  clouds(c) {
    const G = this.G, S = this.S, p = this.pal(), us = G.us, sk = G.base[0] + 6 - G.top, n = G.W < 700 ? 2 : 3, m = 150 * us, Wp = G.W + 2 * m, T = 6.283185307;
    c.fillStyle = p.cloud;
    for (let i = 0; i < n; i++) {
      const w = [88, 58, 112][i] * us, x = ((([0.16, 0.55, 0.82][i] * Wp + S.t * [5, 8, 3.4][i] * us - S.cam * 0.08) % Wp) + Wp) % Wp - m, y = G.top + sk * [0.31, 0.17, 0.41][i];
      const a = G.wide ? this.clamp((x - w * 0.5 - G.tx1 - (G.ix1 - G.tx1) * (this.PA || 0)) / 70, 0, 1) : 1; if (a < 0.01 || x - w > G.W || x + w < 0) continue;
      c.globalAlpha = a; c.beginPath();
      if (c.roundRect) c.roundRect(x - w * 0.5, y - w * 0.2, w, w * 0.2, w * 0.1); else c.rect(x - w * 0.5, y - w * 0.2, w, w * 0.2);
      c.moveTo(x - w * 0.02, y - w * 0.2); c.arc(x - w * 0.17, y - w * 0.2, w * 0.15, 0, T);
      c.moveTo(x + w * 0.3, y - w * 0.22); c.arc(x + w * 0.1, y - w * 0.22, w * 0.2, 0, T);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  /* un goéland : deux ailes, d'un seul trait. f : le battement, de -1 (ailes basses) à 1 (ailes hautes), 0 quand il plane */
  gull(c, x, y, s, f) {
    const ty = y + (0.1 - 0.5 * f) * s, cy = y - (0.42 + 0.2 * f) * s;
    c.moveTo(x - s, ty); c.quadraticCurveTo(x - s * 0.45, cy, x, y); c.quadraticCurveTo(x + s * 0.45, cy, x + s, ty);
  }
  /* des goélands tournent au-dessus du mât : ils planent, et donnent quelques coups d'aile de temps en temps */
  birds(c) {
    const G = this.G, S = this.S, us = G.us, sk = G.base[0] + 6 - G.top, n = G.W < 700 ? 2 : 3;
    const cx = G.wide ? G.tx1 + (G.W - G.tx1) * 0.4 : G.W * 0.58, cy = G.top + sk * 0.36;
    c.strokeStyle = this.pal().gull; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(1.2, 1.5 * us); c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = S.t * (0.3 - i * 0.055) + i * 2.3, far = 0.5 + 0.5 * Math.sin(a);
      const x = cx + Math.cos(a) * (64 + i * 38) * us + (i - 1) * 30 * us, y = cy + Math.sin(a) * (9 + i * 6) * us + (i - 1) * 16 * us;
      const e = this.smooth(Math.sin(S.t * 0.5 + i * 2.1) * 2.2 - 0.7);
      this.gull(c, x, y, (5.5 + 2.5 * far) * us, Math.sin(S.t * 9 + i * 1.3) * e);
    }
    c.stroke();
  }
  /* d'autres bateaux, au large : ils croisent sur les deux rangées du fond, chacun à son allure, et dansent sur leur vague.
     Un voilier tout au loin ; plus près, un second voilier et un caseyeur, le bateau des pêcheurs de casiers, que suivent deux goélands.
     x : leur place de départ, en part du trajet. v : leur allure, vers la droite ou vers la gauche. s : leur taille, celle du voilier valant 1 */
  ships(c, row) {
    const G = this.G, S = this.S, p = this.pal(), P = this.P2, Wp = G.W + 560;
    const FL = this.FL || (this.FL = [{ row: 0, k: 0, x: 0.3, v: 7, s: 0.17 }, { row: 1, k: 1, x: 0.72, v: -9, s: 0.3 }, { row: 1, k: 0, x: 0.1, v: 11, s: 0.23 }]);
    if (!P.fh) P.fh = new Path2D('M-50 -13 L-46 4 Q-44 9 -36 9 L30 9 Q42 8 52 -19 L36 -15 Z');
    for (const b of FL) {
      if (b.row !== row) continue;
      const x = (((b.x * Wp + S.t * b.v * G.us - S.cam * this.K.PAR[row]) % Wp) + Wp) % Wp - 280; if (x < -70 || x > G.W + 70) continue;
      const sc = b.s * G.bs, d = b.v >= 0 ? 1 : -1, h = 22 * sc, y = (this.surf(row, x - h) + this.surf(row, x) * 2 + this.surf(row, x + h)) / 4, sl = (this.surf(row, x + h) - this.surf(row, x - h)) / (2 * h);
      c.save(); c.translate(x, y + 4 * sc); c.rotate(Math.atan(sl) * 0.45 + (this.state.reduced ? 0 : Math.sin(S.t * 1.1 + b.x * 9) * 0.03)); c.scale(sc * d, sc);
      if (!b.k) {
        c.fillStyle = p.farSail; c.fill(P.main); c.fillStyle = p.farJib; c.fill(P.jib);
        c.fillStyle = p.farHull; c.fillRect(3.5, -137, 2.6, 127); c.fill(P.hull);
      } else {
        /* le caseyeur : sa timonerie à l'avant, son mât de charge, et les casiers empilés sur le pont arrière */
        c.fillStyle = p.farHull; c.fillRect(13.6, -60, 2.6, 46); c.fill(P.fh); c.fillRect(17, -39.5, 30, 3.6);
        c.strokeStyle = p.farHull; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(14.9, -52); c.lineTo(-30, -33); c.stroke();
        c.fillStyle = p.farSail; c.fillRect(20, -36, 23, 22);
        this.rr(c, -45, -23, 15, 10, 2.5); this.rr(c, -28, -23, 15, 10, 2.5); this.rr(c, -36.5, -34, 15, 10, 2.5);
        c.fillStyle = p.farHull; c.fillRect(31, -32, 8, 7);
        c.fillStyle = p.pinOn; c.beginPath(); c.moveTo(16.2, -60); c.lineTo(27, -56.8); c.lineTo(16.2, -53.6); c.closePath(); c.fill();
      }
      c.restore();
      if (b.k) {
        c.strokeStyle = p.gull; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 1.2; c.beginPath();
        for (let q = 0; q < 2; q++) {
          const gx = x - d * (30 + q * 19 + Math.sin(S.t * 0.7 + q * 2) * 7) * sc * 1.9, gy = y - (44 + q * 11 + Math.sin(S.t * 0.9 + q) * 5) * sc * 1.9;
          this.gull(c, gx, gy, (4.2 - q * 0.6) * G.us, Math.sin(S.t * (8 + q) + q * 2) * 0.8);
        }
        c.stroke();
      }
    }
  }
