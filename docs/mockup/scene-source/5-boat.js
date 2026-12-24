  /* ---------- le voilier : des aplats, aucun contour ---------- */
  boat(c) {
    const S = this.S, p = this.pal(), P = this.P2, bs = this.G.bs;
    let f = S.face; if (Math.abs(f) < 0.03) f = f < 0 ? -0.03 : 0.03;
    c.save();
    c.translate(this.sx(S.x), S.y); c.rotate(S.ang + S.pit);
    c.scale(bs * f * (1 + S.sq * 0.05), bs * (1 - S.sq * 0.05));
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* voiles : elles ne se déforment jamais */
    c.fillStyle = p.sail; c.fill(P.main);
    c.fillStyle = p.jib; c.fill(P.jib);
    /* mât, bôme, fanion */
    c.fillStyle = p.hull; c.fillRect(3.5, -137, 2.6, 127);
    c.strokeStyle = p.hull; c.lineWidth = 2.2; c.beginPath(); c.moveTo(4.5, -43.2); c.lineTo(-45.5, -41.1); c.stroke();
    const w1 = Math.sin(S.t * 7) * 1.6, w2 = Math.sin(S.t * 7 + 1.3) * 2.2;
    c.fillStyle = p.flag; c.beginPath(); c.moveTo(6.1, -137); c.lineTo(6.1, -146); c.quadraticCurveTo(13, -147 + w1, 21, -142.5 + w2); c.quadraticCurveTo(13, -141 + w1, 6.1, -139); c.closePath(); c.fill();
    this.sailor(c, p);
    /* rouf et coque */
    c.fillStyle = p.hull; c.fill(P.cabin); c.fill(P.hull);
    c.fillStyle = p.win; c.beginPath(); c.arc(-8, -20.6, 2.5, Math.PI * 0.5, Math.PI * 1.5); c.arc(11, -20.6, 2.5, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); c.fill();
    if (S.mac > 0.01) this.mac(c, p);
    c.restore();
  }
  /* le Mac : posé sur le rouf dès que l'étape relève de l'informatique, rangé sinon. On le voit de face, ouvert : un cadre sombre,
     la dalle allumée, trois lignes de code et un curseur qui clignote, sur un socle d'aluminium (pas de logo). La nuit, c'est sa dalle
     qui éclaire. Il se pose avec un petit rebond */
  mac(c, p) {
    const S = this.S, e = S.mac, k = e >= 1 ? 1 : this.smooth(e) * (1 + 0.3 * Math.sin(e * Math.PI));
    c.save(); c.translate(-5.9, -27); c.scale(k, k);
    c.fillStyle = p.mac2; this.rr(c, -9.2, -2, 18.4, 2, [0.6, 0.6, 1, 1]);
    c.fillStyle = p.mac; c.fillRect(-1.8, -2, 3.6, 0.55);
    this.rr(c, -6.8, -11.8, 13.6, 9.8, 1.3);
    c.fillStyle = p.macScr; this.rr(c, -5.9, -10.9, 11.8, 8, 0.6);
    c.fillStyle = p.mac; this.rr(c, -1.4, -11, 2.8, 0.9, [0, 0, 0.45, 0.45]);
    c.fillStyle = p.macTx; c.fillRect(-4.6, -9, 4.8, 1); c.fillRect(-3.2, -5, 3.2, 1);
    c.fillStyle = p.macDot; c.fillRect(-3.2, -7, 6.6, 1);
    if (this.state.reduced || (S.t * 1.6) % 1 < 0.6) { c.fillStyle = p.macTx; c.fillRect(0.7, -5.2, 0.9, 1.4); }
    c.restore();
  }
  /* le marin, main sur la barre. g : sa taille, de l'enfant du départ (0) à l'adulte de la dernière étape (1).
     Le buste grandit plus vite que la tête : c'est ce qui fait lire l'âge. Il penche, tourne la tête et lève le bras pour saluer */
  sailor(c, p) {
    const S = this.S, T = 6.283185307, g = S.gr, rm = this.state.reduced;
    const hw = 3.7 + 1.55 * g, th = 5.8 + 8.2 * g + (rm ? 0 : Math.sin(S.t * 1.7) * 0.2), hr = 3.55 + 0.85 * g, aw = 2.7 + 0.9 * g, rt = Math.min(4.5, th * 0.42);
    const cx = -34.2, by = -14, ca = Math.cos(S.lean), sa = Math.sin(S.lean), hy = -th - hr - 0.2;
    /* le rebond de croissance : il s'étire vers le haut, puis se tasse */
    const u = (S.t - S.gpT) / 0.7, pp = !rm && u > 0 && u < 1 ? 0.17 * S.gpD * Math.sin(u * 6.9) * (1 - u) : 0, kx = 1 - pp * 0.3, ky = 1 + pp;
    /* la barre pivote sur la tête du safran */
    const ta = -0.278 + S.til, tx = -50 + 7.28 * Math.cos(ta), ty = -18.4 + 7.28 * Math.sin(ta);
    c.strokeStyle = p.hull; c.lineWidth = 1.8; c.beginPath(); c.moveTo(tx, ty); c.lineTo(-50, -18.4); c.stroke();
    c.save(); c.translate(cx, by); c.rotate(S.lean); c.scale(kx, ky);
    c.fillStyle = p.coat; c.beginPath(); c.moveTo(-hw, 0); c.lineTo(-hw + 0.5, rt - th); c.quadraticCurveTo(-hw + 1, -th, 0, -th);
    c.quadraticCurveTo(hw - 1, -th, hw - 0.5, rt - th); c.lineTo(hw, 0); c.closePath(); c.fill();
    /* le bras de barre : de l'épaule jusqu'à la poignée, ramenée dans le repère du buste */
    const dx = tx + 0.4 - cx, dy = ty - 0.2 - by, hx = (dx * ca + dy * sa) / kx, hh = (dy * ca - dx * sa) / ky;
    c.strokeStyle = p.coat; c.lineWidth = aw; c.beginPath(); c.moveTo(-1.3, -th * 0.67); c.lineTo(hx, hh); c.stroke();
    c.fillStyle = p.head; c.beginPath(); c.arc(hx, hh, aw * 0.4, 0, T); c.fill();
    c.beginPath(); c.arc(0, hy, hr, 0, T); c.fill();
    /* la casquette : sa visière dit où il regarde. Devant une formation, c'est une toque de diplômé : la visière rentre, le carré se pose
       sur la calotte, et son gland pend du côté opposé au regard */
    const gd = S.grad;
    c.fillStyle = p.hat; c.beginPath(); c.arc(0, hy - 0.9, hr + 0.4, Math.PI, T); c.closePath(); c.fill();
    if (gd < 0.99) { c.globalAlpha = 1 - gd; c.strokeStyle = p.hat; c.lineWidth = 1.7; c.beginPath(); c.moveTo(S.look * (hr - 0.6), hy - 0.75); c.lineTo(S.look * (hr + 2.9), hy - 0.2); c.stroke(); c.globalAlpha = 1; }
    if (gd > 0.01) {
      const q = gd >= 1 ? 1 : this.smooth(gd) * (1 + 0.3 * Math.sin(gd * Math.PI)), w = (hr + 2.7) * q, h = 1.75 * q, yb = hy - hr - 1;
      const tx = -S.look * w * 0.62, ty = yb + h * 0.38, sw = rm ? 0 : Math.sin(S.t * 2.6) * 0.6;
      const th2 = 0.95 * q;
      c.fillStyle = p.hat2; c.beginPath(); c.moveTo(-w, yb); c.lineTo(0, yb + h); c.lineTo(w, yb); c.lineTo(w, yb + th2); c.lineTo(0, yb + h + th2); c.lineTo(-w, yb + th2); c.closePath(); c.fill();
      c.fillStyle = p.hat; c.beginPath(); c.moveTo(-w, yb); c.lineTo(0, yb - h); c.lineTo(w, yb); c.lineTo(0, yb + h); c.closePath(); c.fill();
      c.globalAlpha = Math.min(1, gd * 1.4); c.strokeStyle = p.hull; c.fillStyle = p.hull; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(0, yb - 0.1); c.lineTo(tx, ty); c.lineTo(tx + sw, ty + 3.9); c.stroke();
      c.fillRect(tx + sw - 0.8, ty + 3.5, 1.6, 2.3); c.beginPath(); c.arc(0, yb - 0.1, 0.75, 0, T); c.fill();
      c.globalAlpha = 1;
    }
    /* l'autre bras ne se voit que quand il salue : il passe devant la tête */
    if (S.wav > 0.01) {
      const e = this.smooth(S.wav), a = 1.2 + (-0.95 + 0.4 * Math.sin((S.t - S.hail) * 12) - 1.2) * e, al = 7 + 2.4 * g;
      const x0 = hw - 1.6, y0 = -th * 0.72, x1 = x0 + Math.cos(a) * al, y1 = y0 + Math.sin(a) * al;
      c.strokeStyle = p.coat; c.lineWidth = aw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.fillStyle = p.head; c.globalAlpha = e; c.beginPath(); c.arc(x1, y1, aw * 0.42, 0, T); c.fill(); c.globalAlpha = 1;
    }
    c.restore();
  }
  /* ombre de la coque sur l'eau */
  shade(c) {
    const G = this.G, R = this.K.RB, xs = this.sx(this.S.x), x0 = xs - G.len * 0.47, x1 = xs + G.len * 0.5;
    c.beginPath(); c.moveTo(x0, this.surf(R, x0) + 1);
    for (let x = x0; x <= x1; x += 6) c.lineTo(x, this.surf(R, x) + 1);
    for (let x = x1; x >= x0; x -= 6) c.lineTo(x, this.surf(R, x) + 1 + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 6 * G.bs);
    c.closePath(); c.globalAlpha = this.pal().shadeA; c.fillStyle = this.pal().shade; c.fill(); c.globalAlpha = 1;
  }
  /* écume : étrave et sillage, posés sur la rangée du voilier. Le sillage reste là où il est né pendant que la vue avance */
  foam(c) {
    const G = this.G, S = this.S, p = this.pal(), R = this.K.RB, T = 6.283185307, us = 0.7 + 0.3 * G.u;
    c.fillStyle = p.foam;
    for (const q of S.parts) {
      if (!q.k) continue;
      const a = q.life / q.max, rr = q.r * us * Math.sin(Math.min(1, a * 1.15) * Math.PI), x = this.sx(q.x);
      if (rr > 0.3) { c.beginPath(); c.arc(x, this.surf(R, x) + 1, rr, 0, T); c.fill(); }
    }
    const sp = Math.min(1, Math.abs(S.v) / (G.len * 1.3));
    if (sp > 0.04) {
      /* vague d'étrave : deux lentilles blanches qui s'allongent avec la vitesse */
      const d = S.face >= 0 ? 1 : -1, x = this.sx(S.x) + d * 44 * G.bs, y = this.surf(R, x) + 1.5, r = (2.5 + 5.5 * sp) * us;
      const a = Math.atan((this.surf(R, x + 6) - this.surf(R, x - 6)) / 12);
      c.beginPath(); c.ellipse(x, y, r * 1.9, r * 0.6, a, 0, T); c.ellipse(x - d * r * 2.3, y + Math.sin(a) * -d * r * 2.3 + r * 0.25, r * 1.1, r * 0.38, a, 0, T); c.fill();
    }
  }
  /* embruns */
  spray(c) {
    const S = this.S, us = 0.7 + 0.3 * this.G.u;
    c.fillStyle = this.pal().foam;
    for (const q of S.parts) { if (q.k) continue; const a = q.life / q.max; c.beginPath(); c.arc(this.sx(q.x), q.y, q.r * us * (1 - a * 0.7), 0, 6.283185307); c.fill(); }
  }

  /* ---------- les repères. Trois bouées au premier plan, pour trois natures d'étape, et une barque pour l'entreprise. Les vrais emplois, eux, sont des ports ---------- */
  buoy(i) { const k = this.kinds[i]; return k !== 'port' && k !== 'call' && k !== 'start'; }
  pinX(i) { return this.sx(this.G.bx[i], this.K.PAR[this.K.RM]); }
  pinS() { return (0.7 + 0.3 * Math.min(1, this.G.u)) * this.G.ps; }
  /* un feu allumé clignote, chacun à son rythme, comme en mer : à occultations pour une formation (longtemps allumé, brièvement éteint),
     à deux éclats pour un stage, lent et régulier pour un port. Rend son éclat, de 0 à 1. Animations réduites : un feu fixe */
  blink(i, kind) {
    if (this.state.reduced) return 1;
    const t = this.S.t + i * 1.37, w = (q, a, b) => this.smooth(Math.min(q - a, b - q) / 0.16);
    if (kind === 'intern') { const q = t % 3.4; return Math.max(w(q, 0, 0.62), w(q, 1, 1.62)); }
    if (kind === 'school') return w(t % 3.3, 0, 2.35);
    return w(t % 4.6, 0, 2.5);
  }
  /* une bouée : le même flotteur pour toutes, puis une silhouette par nature d'étape.
     Formation : une tourelle, son feu sous un toit. Job étudiant : un bidon et son fanion. Stage : un cône et son voyant.
     Blanche avant le passage du voilier, coiffée de bleu après, toute bleue pour l'étape en cours. Son feu s'allume au passage du voilier,
     puis clignote */
  /* la place de qui se tient à une bouée, dans le repère de celle-ci : [abscisse de l'assise, sa hauteur, inclinaison du buste vers le mât en radians,
     1 s'il est assis contre une tourelle]. z : la taille du personnage dans ce repère, pour qu'il reste contre le mât sur un téléphone comme sur un
     ordinateur. Toujours du côté opposé au fanion. Bidon : assis dessus, le mât entre les jambes. Barque : assis sur le plat-bord, le mât entre les jambes.
     Tourelle, cône : pas de mât à enserrer, assis sur le bout du flotteur, contre la tourelle */
  seat(kind, z) {
    if (kind === 'job') return [-5.6 * z, -34, 0, 0];
    if (kind === 'biz') return [-7 - 5.6 * z, -19.9, 0, 0];
    if (kind !== 'school' && kind !== 'intern') return null;
    const x = (kind === 'school' ? -12.5 : -13.8) - 4.9 * z, q = Math.min(0, x + 13);
    return [x, -1.4 - Math.sqrt(Math.max(0, 49 - q * q)), 0.05, 1];
  }
  /* la personne à une bouée qui parle (point à surveiller de la Spec 04) : le marin des quais, à sa taille (0,6 du voilier) et à sa couleur, sans casquette
     (c'est celle du marin du voilier). Assise contre le mât, les genoux relevés, les jambes autour de lui et les pieds posés au-delà : pas de grand bras
     tendu. Une main, tout près, tient le mât ; l'autre fait coucou quand le voilier arrive ou passe, puis de temps en temps tant qu'il reste là.
     Contre une tourelle, les pieds et la main s'y appuient. Animations réduites : le bras levé, immobile, à l'étape en cours.
     Dessinée dans le repère de la bouée : elle monte, descend et penche avec elle */
  ride(c, i, kind, k, p, st) {
    const S = this.S, T = 6.283185307, rm = this.state.reduced, z = this.G.bs * 0.6 / k, g = this.seat(kind, z); if (!g) return;
    const ph = i * 1.3, br = rm ? 0 : Math.sin(S.t * 1.6 + ph) * 0.25, sy = -12.2 - br, coat = p.crew[0];
    const env = (q, n) => this.smooth(Math.min(q / 0.22, (n - q) / 0.3)), u = S.t - (S.pop[i] != null ? S.pop[i] : 0);
    let e = rm ? (st === 2 ? 1 : 0) : S.pop[i] != null ? env(u - 0.3, 2.2) : 0; if (!rm && st === 2 && u > 3.6) e = Math.max(e, env((u - 3.6) % 5.2, 1.6));
    c.save(); c.translate(g[0], g[1]); c.rotate(g[2]); c.scale(z, z); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = coat; c.beginPath(); c.moveTo(-5.1, 0); c.lineTo(-4.3, -11.8 - br); c.quadraticCurveTo(-4, -15.2 - br, 0, -15.2 - br); c.quadraticCurveTo(4, -15.2 - br, 4.3, -11.8 - br); c.lineTo(5.1, 0); c.closePath(); c.fill();
    /* les jambes : la cuisse monte vers le mât, le genou plié devant lui, le pied posé de l'autre côté (contre la tourelle pour une bouée à feu) */
    c.strokeStyle = p.hull; c.lineWidth = 3; c.beginPath(); c.moveTo(1.2, -1); if (g[3]) { c.lineTo(4.8, -4.4); c.lineTo(7, -0.8); } else { c.lineTo(5.4, -4.2); c.lineTo(8.2, -0.4); } c.stroke();
    c.fillStyle = p.head; c.beginPath(); c.arc(0, -19.6 - br, 4.3, 0, T); c.fill();
    const arm = (x0, x1, y1) => { c.strokeStyle = coat; c.lineWidth = 2.9; c.beginPath(); c.moveTo(x0, sy); c.lineTo(x1, y1); c.stroke(); c.fillStyle = p.head; c.beginPath(); c.arc(x1, y1, 1.35, 0, T); c.fill(); };
    arm(3.3, g[3] ? 6.3 : 5, g[3] ? -10.2 : -10.4);
    if (e > 0.02) { const w = 1.5708 + this.smooth(e) * (2.55 + (rm ? 0 : 0.36 * Math.sin(S.t * 11 + ph))); arm(-3.3, -3.3 + Math.cos(w) * 8.6, sy + Math.sin(w) * 8.6); }
    c.restore();
  }
  pin(c, i) {
    if (!this.buoy(i)) return;
    const G = this.G, S = this.S, p = this.pal(), P = this.P2, R = this.K.RM, x = this.pinX(i), kind = this.kinds[i], T = 6.283185307;
    if (x < -40 || x > G.W + 40) return;
    const st = i === this.state.pos ? 2 : i < this.state.pos ? 1 : 0, rm = this.state.reduced;
    const s = this.pinS() * (st === 2 ? 1.08 : 1), w = 14 * s;
    const pop = S.pop[i] != null ? Math.max(0, 1 - (S.t - S.pop[i]) / 0.6) : 0, k = s * (1 + 0.14 * pop * Math.sin(pop * 9.4));
    const y = Math.min(this.surf(R, x - w), this.surf(R, x), this.surf(R, x + w)), sl = (this.surf(R, x + w) - this.surf(R, x - w)) / (2 * w);
    c.save(); c.translate(x, y + 1.5 * s);
    c.rotate(this.clamp(Math.atan(sl) * 0.3, -0.09, 0.09) + Math.sin(S.t * 1.5 + i * 1.9) * 0.035); c.scale(k, k);
    const body = st === 2 ? p.pinOn : p.pin, cap = st === 2 ? p.pin : st ? p.pinOn : p.band, lamp = st ? p.pinOn : p.lamp, lit = st && kind !== 'job' && kind !== 'biz' ? this.blink(i, kind) : 0;
    let ty = -19.4, ry = 0, rr = 8.6;
    const rec = this.recsOf(i).length > 0;
    c.fillStyle = p.hull; if (kind !== 'biz') c.fill(P.float);
    if (kind === 'school') {
      c.fillStyle = body; c.fill(P.can); c.fillStyle = cap; c.fill(P.cap);
      c.fillStyle = p.hull; c.fillRect(-1.1, -42.6, 2.2, 3.8); c.fillRect(-6.2, -44.6, 12.4, 2.2); c.fill(P.roof);
      c.fillStyle = p.lamp; c.fillRect(-3.6, -52.4, 7.2, 7.8);
      if (lit > 0.01) { c.globalAlpha = lit; c.fillStyle = p.pinOn; c.fillRect(-3.6, -52.4, 7.2, 7.8); c.globalAlpha = 1; }
      ry = -48.5;
    } else if (kind === 'job') {
      c.fillStyle = body; c.fill(P.drum); c.fillStyle = cap; c.fill(P.drumCap);
      c.fillStyle = p.hull; c.fillRect(-1.1, -54, 2.2, 20.5);
      const w1 = rm ? 0 : Math.sin(S.t * 6 + i) * 1.1, w2 = rm ? 0 : Math.sin(S.t * 6 + i + 1.3) * 1.7;
      c.fillStyle = lamp; c.beginPath(); c.moveTo(1.1, -54); c.quadraticCurveTo(7.5, -53.4 + w1, 14, -49.8 + w2); c.quadraticCurveTo(7.5, -47.6 + w1, 1.1, -45.8); c.closePath(); c.fill();
      ty = -17.4;
    } else if (kind === 'biz') {
      /* l'entreprise : sa propre barque. Une coque claire sur sa carène sombre, un liston, un mât court et son pavillon */
      c.fillStyle = body; c.fill(P.skiff); c.fillStyle = p.hull; c.fill(P.skiffKeel); c.fillStyle = cap; c.fill(P.skiffCap);
      c.fillStyle = p.hull; c.fillRect(-8.1, -51, 2.2, 32);
      const w1 = rm ? 0 : Math.sin(S.t * 6 + i) * 0.9, w2 = rm ? 0 : Math.sin(S.t * 6 + i + 1.3) * 1.5;
      c.fillStyle = lamp; c.beginPath(); c.moveTo(-5.9, -51); c.quadraticCurveTo(1.5, -51.6 + w1, 9, -50.4 + w2); c.lineTo(9, -42 + w2); c.quadraticCurveTo(1.5, -43.2 + w1, -5.9, -42.4); c.closePath(); c.fill();
      ty = -9.3;
    } else {
      c.fillStyle = body; c.fill(P.cone); c.fillStyle = cap; c.fill(P.coneCap);
      c.fillStyle = p.hull; c.fillRect(-1.1, -52.6, 2.2, 7.6);
      c.fillStyle = p.lamp; c.beginPath(); c.arc(0, -55.4, 4, 0, T); c.fill();
      if (lit > 0.01) { c.globalAlpha = lit; c.fillStyle = p.pinOn; c.fill(); c.globalAlpha = 1; }
      ty = -17; ry = -55.4; rr = 7;
    }
    /* une recommandation à cette bouée : quelqu'un s'y tient, dessiné après elle pour que ses jambes et sa main passent devant le mât */
    if (rec) this.ride(c, i, kind, k, p, st);
    /* sa petite bulle la suit dans la houle : la pointe reste sur sa tête, la main et le mât restent visibles */
    if (rec && st === 2) { const box = this.cv && this.cv.closest('.scene'), b = box && box.querySelector('.bub.mini.by'); if (b) b.style.setProperty('--bob', (y + 1.5 * s - G.base[R]).toFixed(1) + 'px'); }
    if (st === 2 && ry && lit > 0.02) {
      /* le feu de l'étape en cours : quatre rayons nets, qui s'allument et s'éteignent avec lui */
      c.strokeStyle = p.pinOn; c.lineWidth = 1.8; c.lineCap = 'round';
      c.globalAlpha = lit; c.beginPath();
      for (const q of [-0.26, -0.87, -2.27, -2.88]) { const cx = Math.cos(q), cy = Math.sin(q); c.moveTo(cx * rr, ry + cy * rr); c.lineTo(cx * (rr + 4.6), ry + cy * (rr + 4.6)); }
      c.stroke(); c.globalAlpha = 1;
    }
    c.fillStyle = st === 2 ? p.pinOnTx : p.pinTx; c.font = '600 ' + (kind === 'intern' ? 14 : 15) + 'px ui-sans-serif, system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i), 0, ty);
    c.restore();
  }
  /* remous au pied des bouées, posé sur la vague de devant */
  rings(c) {
    const G = this.G, p = this.pal(), R = this.K.RM, T = 6.283185307, s = this.pinS();
    c.fillStyle = p.foam; c.globalAlpha = p.capA;
    for (let i = 0; i < G.bx.length; i++) {
      if (!this.buoy(i)) continue;
      const bx = this.pinX(i); if (bx < -60 || bx > G.W + 60) continue;
      for (let d = -1; d <= 1; d += 2) {
        const x = bx + d * 27 * s, y = this.surf(R, x) + 1.4;
        c.beginPath(); c.ellipse(x, y, 5.5 * s, 1.4 * s, Math.atan((this.surf(R, x + 4) - this.surf(R, x - 4)) / 8), 0, T); c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  /* un port : un ponton sur pilotis, planté sur la rangée du voilier, qui vient s'y ranger. Il ne danse pas avec la mer.
     À gauche, la capitainerie : une maisonnette qui porte le numéro de l'étape, et un feu sur son toit. À droite, rien de haut :
     les lointains y passent. L'escale finale reprend le même port, tracé en pointillé : il reste à construire.
     Le départ est un ponton nu : pas de capitainerie, un mât et son fanion */
  pierX(i) { return this.sx(this.G.bx[i]); }
  pierG() { const G = this.G, L = G.len * 0.97, k = G.us, hw = Math.min(15 * k, L * 0.125); return { L, k, top: -30 * k, th: 9 * k, hc: -L + hw + 4 * k, hw, hh: 22 * k, bl: -L * 0.62, br: L * 0.74 }; }
  pier(c, i) {
    const G = this.G, S = this.S, p = this.pal(), x = this.pierX(i), { L, k, top, th, hc, hw, hh, bl, br } = this.pierG();
    if (x + L < -20 || x - L > G.W + 20) return;
    const call = this.kinds[i] === 'call', start = this.kinds[i] === 'start', st = i === this.state.pos ? 2 : i < this.state.pos ? 1 : 0, rm = this.state.reduced;
    const np = Math.max(3, Math.round((2 * L) / (54 * k))), rt = top - hh - 10 * k, lt = rt - 7 * k, ly = rt - 3.5 * k;
    const pile = (j) => -L + 9 * k + ((2 * L - 18 * k) * j) / np;
    const roof = () => { c.beginPath(); c.moveTo(hc - hw - 3 * k, top - hh); c.lineTo(hc - hw * 0.5, rt); c.lineTo(hc + hw * 0.5, rt); c.lineTo(hc + hw + 3 * k, top - hh); c.closePath(); };
    const hat = () => { c.beginPath(); c.moveTo(hc - 5.4 * k, lt); c.lineTo(hc, lt - 5.4 * k); c.lineTo(hc + 5.4 * k, lt); c.closePath(); };
    const rays = (a) => {
      c.lineWidth = 1.8 * k; c.lineCap = 'round'; c.globalAlpha = a; c.beginPath();
      for (const q of [-0.26, -0.87, -2.27, -2.88]) { const cx = Math.cos(q), cy = Math.sin(q); c.moveTo(hc + cx * 8.4 * k, ly + cy * 8.4 * k); c.lineTo(hc + cx * 12.8 * k, ly + cy * 12.8 * k); }
      c.stroke(); c.globalAlpha = 1;
    };
    c.save(); c.translate(x, G.base[this.K.RB] + 2);
    if (call) {
      /* le port à construire : le même dessin, au trait et en pointillé. Seul son feu est déjà là, et il bat doucement */
      c.strokeStyle = p.ghost; c.lineWidth = 1.7 * k; c.lineJoin = 'round'; c.lineCap = 'butt'; c.setLineDash([5.5 * k, 4 * k]);
      c.beginPath();
      for (let j = 0; j <= np; j++) { c.moveTo(pile(j), top + th); c.lineTo(pile(j), 24 * k); }
      c.rect(-L, top, 2 * L, th);
      for (const bx of [bl, br]) c.rect(bx - 3 * k, top - 7.5 * k, 6 * k, 7.5 * k);
      c.moveTo(hc - hw, top); c.lineTo(hc - hw, top - hh); c.moveTo(hc + hw, top); c.lineTo(hc + hw, top - hh);
      c.stroke(); roof(); c.stroke();
      c.setLineDash([]);
      const beat = rm ? 1 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(S.t * 2.2));
      c.fillStyle = p.ghost; c.globalAlpha = beat; c.fillRect(hc - 3.4 * k, lt, 6.8 * k, 7 * k); c.globalAlpha = 1;
      hat(); c.stroke(); rays(beat);
    } else {
      c.fillStyle = p.pile; const w = 4 * k;
      for (let j = 0; j <= np; j++) c.fillRect(pile(j) - w / 2, top + th - 1, w, 24 * k - top - th);
      c.fillRect(-L + 1.5 * k, top + th - 2.2 * k, 2 * L - 3 * k, 2.2 * k);
      c.fillStyle = p.pier; this.rr(c, -L, top, 2 * L, th - 1.3 * k, 1.8 * k);
      c.fillStyle = st ? p.pinOn : p.pierTop; this.rr(c, -L, top, 2 * L, 3 * k, [1.8 * k, 1.8 * k, 0, 0]);
      c.fillStyle = p.hull;
      for (const bx of [bl, br]) { c.fillRect(bx - 2 * k, top - 5.4 * k, 4 * k, 5.4 * k); this.rr(c, bx - 3.7 * k, top - 7.8 * k, 7.4 * k, 2.8 * k, 1.2 * k); }
      if (start) {
        const mh = 50 * k, w1 = rm ? 0 : Math.sin(S.t * 6) * 1.2 * k, w2 = rm ? 0 : Math.sin(S.t * 6 + 1.3) * 1.9 * k;
        c.fillRect(hc - 1.3 * k, top - mh, 2.6 * k, mh); this.rr(c, hc - 4.2 * k, top - 2.6 * k, 8.4 * k, 2.6 * k, 1 * k);
        c.fillStyle = p.pinOn; c.beginPath(); c.moveTo(hc + 1.3 * k, top - mh); c.quadraticCurveTo(hc + 10 * k, top - mh + 1 * k + w1, hc + 20 * k, top - mh + 6 * k + w2);
        c.quadraticCurveTo(hc + 10 * k, top - mh + 9.5 * k + w1, hc + 1.3 * k, top - mh + 12 * k); c.closePath(); c.fill();
      } else {
        c.fillStyle = st === 2 ? p.pinOn : p.pin; c.fillRect(hc - hw, top - hh, 2 * hw, hh);
        c.fillStyle = p.hull; roof(); c.fill(); hat(); c.fill();
        const lit = st ? this.blink(i, 'port') : 0;
        c.fillStyle = p.lamp; c.fillRect(hc - 3.4 * k, lt, 6.8 * k, 7 * k);
        if (lit > 0.01) { c.globalAlpha = lit; c.fillStyle = p.pinOn; c.fillRect(hc - 3.4 * k, lt, 6.8 * k, 7 * k); c.globalAlpha = 1; }
        if (st === 2 && lit > 0.02) { c.strokeStyle = p.pinOn; rays(lit); }
      }
    }
    /* sur la façade : le numéro de l'étape, ou un point d'interrogation pour le port qui n'existe pas encore */
    if (!start) {
      c.fillStyle = call ? p.ghost : st === 2 ? p.pinOnTx : p.pinTx; c.font = '600 ' + (14 * k).toFixed(1) + 'px ui-sans-serif, system-ui, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(call ? '?' : String(i), hc, top - hh / 2 + 0.6 * k);
    }
    c.restore();
  }
  /* les amarres : au port et au ponton du départ, deux bouts filent de la coque jusqu'aux bollards. Ils se larguent dès que le vent se lève */
  quay(i) { const k = this.kinds[i]; return k === 'port' || k === 'start'; }
  moor(c) {
    const S = this.S, G = this.G, e = this.smooth(S.moor), i = this.goal; if (e < 0.02 || !this.quay(i)) return;
    const { k, top, bl, br } = this.pierG(), bs = G.bs, px = this.pierX(i), by = G.base[this.K.RB] + 2 + top - 7.8 * k;
    const a = S.ang + S.pit, ca = Math.cos(a), sa = Math.sin(a), ox = this.sx(S.x), fc = S.face;
    c.strokeStyle = this.pal().hull; c.lineWidth = Math.max(1, 1.1 * bs); c.lineCap = 'round';
    for (const [lx, ly, tx] of [[-49.5, -16.6, px + bl], [55, -22.4, px + br]]) {
      const X = lx * bs * fc, Y = ly * bs, hx = ox + X * ca - Y * sa, hy = S.y + X * sa + Y * ca;
      const ex = hx + (tx - hx) * e, ey = hy + (by - hy) * e;
      c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + ex) / 2, Math.max(hy, ey) + 6 * k * e, ex, ey); c.stroke();
    }
  }
  /* le repère sous le pointeur, ou -1 : une bouée d'abord, elles sont devant, puis un port */
  pick(x, y) {
    const G = this.G, R = this.K.RM, s = this.pinS(), { L, k, top, hc, hw, hh } = this.pierG(), y0 = G.base[this.K.RB] + 2;
    for (let i = 0; i < G.bx.length; i++) {
      if (!this.buoy(i)) continue;
      const bx = this.pinX(i), yb = this.surf(R, bx);
      if (Math.abs(x - bx) < 24 * s + 6 && y > yb - 66 * s && y < yb + 16) return i;
    }
    for (let i = 0; i < G.bx.length; i++) {
      if (this.buoy(i)) continue;
      const dx = x - this.pierX(i);
      if (Math.abs(dx) < L + 6 && y > y0 + top - 10 * k && y < y0 + 16) return i;
      if (Math.abs(dx - hc) < hw + 8 && y > y0 + top - hh - 24 * k && y < y0) return i;
    }
    return -1;
  }

  /* ---------- les périodes, en mer. Chaque étape qui dure tend une ligne de son repère jusqu'à l'endroit du voyage où elle finit, et la ligne
     dit de quel repère elle vient. La bouée à fanion d'un job étudiant est celle d'un pêcheur : un cordage à flotteurs et, au bout, son casier.
     La bouée à feu d'une formation ou d'un stage tient à sa chaîne : au bout, son ancre. Un port tend sa chaîne de quai, de pieu en pieu,
     jusqu'à une bitte d'amarrage ; celle du poste en cours s'efface vers l'escale.
     Les haltes se suivent à distance égale : une ligne passe donc devant toutes les étapes commencées avant sa fin. Deux périodes qui se
     chevauchent filent côte à côte. Celles des ports suivent la rangée du voilier (front à 0), celles des bouées le premier plan (front à 1).
     La ligne de l'étape en cours est foncée et dit jusqu'à quand elle court ; celles qui courent en parallèle portent leur nom ; les autres s'effacent ---------- */
  spans(c, front) {
    const G = this.G, K = this.K, S = this.S, p = this.pal(), TL = this.tl(), T = 6.283185307, pos = this.state.pos, list = this.stops();
    const R = front ? K.RM : K.RB, f = front ? K.PAR[K.RM] : 1, all = this.SIDE || (this.SIDE = {}), side = all[pos] || (all[pos] = new Set(this.along(pos)));
    const lp = G.lp, re = Math.max(6.2, lp * 0.62), rn = Math.max(5.8, re * 0.9), s = this.pinS(), fs = lp >= 10.8 ? Math.max(10, lp * 0.85) : 0;
    /* ds : l'écart entre deux flotteurs. P : le pas d'un maillon. PS : l'écart entre deux pieux */
    const ds = lp * 1.45, r0 = this.clamp(lp * 0.19, 1.5, 2.4), P = this.clamp(lp * 0.6, 4.8, 7.8), PS = this.clamp(lp * 2.3, 19, 30);
    /* la ligne flotte devant son repère, dans l'eau calme sous le creux des vagues : elle ondule avec sa rangée, en plus doux */
    const y0 = G.base[R] + Math.sin(S.t * 0.9 + R * 1.7) * G.bob[R] * 0.3, am = G.A[R] * 0.2, kx = T / G.L[R], ph = S.ph[R] - S.cam * K.PAR[R];
    const Y = (x, dy) => y0 + dy - am * Math.cos((x - ph) * kx), tilt = (x) => am * kx * Math.sin((x - ph) * kx), aw = fs * 1.45;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.textBaseline = 'middle'; c.textAlign = 'left';
    if (fs) c.font = '500 ' + fs.toFixed(1) + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    for (let i = 1; i <= TL.n; i++) {
      if (this.buoy(i) !== !!front || TL.to[i] <= i + 0.02) continue;
      /* 0 : cordage et casier. 1 : chaîne et ancre. 2 : chaîne de quai et bitte. eh : la place que prend ce qui finit la ligne */
      const kind = this.kinds[i], mode = kind === 'job' ? 0 : kind === 'port' ? 2 : 1, eh = mode === 0 ? re * 2.5 : mode === 1 ? re * 1.55 : rn;
      const open = TL.rows[i].end === Infinity, dy = front ? G.l0 + (TL.rows[i].lane - 1) * lp : G.pl;
      const xa = this.sx(G.bx[i], f) + (front ? 0 : this.pierG().L + 6 * G.us);
      let xb = this.sx(G.ex[i], f);
      /* devant un port, la ligne s'arrête avant le ponton */
      if (!front && !open) { const j = Math.ceil(TL.to[i] - 1e-6); if (j < G.bx.length && !this.buoy(j)) xb = Math.min(xb, this.sx(G.bx[j]) - this.pierG().L - eh - 8 * G.us); }
      if (xb < -50 || xa > G.W + 30 || xb - xa < ds * 2) continue;
      const on = i === pos, par = side.has(i), al = on ? 1 : par ? p.ropeA : p.ropeA * 0.5, col = on ? p.hull : p.rope;
      const xs = xa + (front ? 22 * s : 0), xe = open ? xb : xb - eh, fade = (x) => (open ? this.clamp(1.25 - (x - xs) / (xe - xs) * 1.25, 0, 1) : 1);
      /* le numéro de l'étape se pose sur la ligne, juste avant ce qui la finit : xm. Flotteurs et maillons s'arrêtent à son bord : xl */
      const rg = re * 0.34, bo = re * 0.9, xm = mode === 0 ? xe - rn - 1.5 : mode === 1 ? xe - rg - rn - 1.2 : xb - bo * 0.85 - rn - 2.5, xl = open ? xe : xm - rn - 1;
      /* son libellé, écrit dans la ligne : la date de fin pour l'étape en cours, le nom pour une période menée en parallèle.
         Si la ligne vient de plus loin que le bord de l'écran, il reste au bord */
      let lab = '', lx = 0, lw = 0, la = 0, arrow = false;
      if (fs && (on || par)) {
        const d = list[i].dates.split(' – ');
        lab = on ? d[1] || d[0] : list[i].short; arrow = on && !!d[1];
        const l0 = xs + (front ? ds * 0.8 : 3); lx = Math.max(l0, 14); lw = c.measureText(lab).width + (on && d[1] ? aw : 0);
        const room = xe - lx - lw - ds * 0.6; la = lx + lw > G.W - 8 || room < 0 ? 0 : lx > l0 ? Math.min(1, room / 30) : 1;
      }
      const cutA = lx - 6, cutB = lx + lw + 6, hid = (x) => la > 0 && x > cutA && x < cutB;
      const ya = front ? this.surf(R, xa) + 6 * s : 0, yl = Y(xs, dy), down = front && xa > -30 && xa < G.W + 30;
      c.strokeStyle = col; c.fillStyle = col;
      if (mode === 0) {
        /* le cordage : de la bouée, il plonge puis file vers la droite, soutenu par ses flotteurs */
        c.lineWidth = on ? 1.5 : 1.1; c.globalAlpha = al * 0.55; c.beginPath();
        if (down) { c.moveTo(xa, ya); c.quadraticCurveTo(xa, yl, xs, yl); }
        for (const [a, b] of la > 0 ? [[xs, cutA + 1], [cutB - 1, xe]] : [[xs, xe]]) {
          const a1 = Math.max(a, -12), b1 = Math.min(b, G.W + 12); if (b1 <= a1) continue;
          c.moveTo(a1, Y(a1, dy)); for (let q = a1 + 8; q < b1; q += 8) c.lineTo(q, Y(q, dy)); c.lineTo(b1, Y(b1, dy));
        }
        c.stroke();
        const rr = r0 * (on ? 1.3 : 1), k0 = Math.max(0, Math.ceil((-12 - xs) / ds - 0.5));
        c.globalAlpha = al; c.beginPath();
        for (let x = xs + (k0 + 0.5) * ds; x < xl - rr && x < G.W + 12; x += ds) { if (hid(x)) continue; const y = Y(x, dy); c.moveTo(x + rr, y); c.arc(x, y, rr, 0, T); }
        c.fill();
      } else if (mode === 1) {
        /* la chaîne : un maillon vu de face, un maillon vu de chant, et ainsi de suite. Les maillons tiennent à la ligne, pas à l'écran :
           ils ne glissent pas quand la vue avance. Elle descend de la bouée en courbe, puis file vers la droite */
        const rx = P * 0.62, ry = P * 0.36, hb = P * 0.5, n = down ? Math.max(2, Math.round((Math.hypot(xs - xa, yl - ya) * 1.12) / P)) : 0;
        const k0 = Math.max(0, Math.ceil((-14 - xs) / P - 0.5));
        c.globalAlpha = on ? 1 : al * 0.8;
        for (let pass = 0; pass < 2; pass++) {
          c.lineWidth = pass ? Math.max(1.3, P * 0.27) : Math.max(1, P * 0.17); c.beginPath();
          for (let j = pass; j < n; j += 2) {
            const t = (j + 0.5) / n, u = 1 - t, x = xa + (xs - xa) * t * t, y = ya + (yl - ya) * (1 - u * u), a = Math.atan2(2 * u * (yl - ya), 2 * t * (xs - xa));
            if (pass) { const dx = Math.cos(a) * hb, dz = Math.sin(a) * hb; c.moveTo(x - dx, y - dz); c.lineTo(x + dx, y + dz); }
            else { c.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx); c.ellipse(x, y, rx, ry, a, 0, T); }
          }
          for (let k = k0 + ((k0 + n + pass) & 1); ; k += 2) {
            const x = xs + (k + 0.5) * P; if (x > xl - P * 0.1 || x > G.W + 14) break;
            if (hid(x)) continue;
            const y = Y(x, dy), a = Math.atan(tilt(x));
            if (pass) { const dx = Math.cos(a) * hb, dz = Math.sin(a) * hb; c.moveTo(x - dx, y - dz); c.lineTo(x + dx, y + dz); }
            else { c.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx); c.ellipse(x, y, rx, ry, a, 0, T); }
          }
          c.stroke();
        }
      } else {
        /* la chaîne de quai : des pieux plantés à intervalle régulier, et de l'un à l'autre une chaîne qui pend */
        const hp = this.clamp(lp * 0.62, 5, 7.6), wp = this.clamp(lp * 0.3, 2.6, 3.8), sag = hp * 0.8, bw = Math.max(1.4, P * 0.25);
        let qx = null, qy = 0;
        for (let k = Math.max(0, Math.floor((-PS - xs) / PS)); ; k++) {
          const end = !open && xs + k * PS > xe - PS * 0.5, x = end ? xb : xs + k * PS;
          if (open ? x > xe : x > G.W + PS && !end) break;
          const y = Y(x, dy), a = al * fade(x), skip = !end && hid(x);
          if (qx != null && !skip && x - qx < PS * 1.6 && !(la > 0 && qx < cutB && x > cutA) && a > 0.01 && qx < G.W + 14) {
            c.globalAlpha = a * 0.85; c.lineWidth = bw; c.setLineDash([0.01, bw * 1.9]);
            c.beginPath(); c.moveTo(qx, qy - hp * 0.42); c.quadraticCurveTo((qx + x) / 2, (qy + y) / 2 + sag, x, y - hp * 0.42); c.stroke(); c.setLineDash([]);
          }
          if (end) break;
          if (!skip && a > 0.01) {
            c.globalAlpha = a; this.rr(c, x - wp / 2, y - hp * 0.7, wp, hp, 1); this.rr(c, x - wp * 0.85, y - hp * 0.7 - 1, wp * 1.7, 2.2, 1.1);
          }
          qx = skip ? null : x; qy = y;
        }
      }
      if (la > 0) {
        /* le libellé coupe la ligne : la mer reprend sa place derrière lui */
        const ym = Y(lx + lw / 2, dy);
        c.globalAlpha = la * (on ? 1 : 0.78); c.fillStyle = p.hull;
        if (arrow) { const h = fs * 0.3, x1 = lx + aw - fs * 0.55; c.strokeStyle = p.hull; c.lineWidth = 1.5; c.beginPath(); c.moveTo(lx + 1, ym); c.lineTo(x1, ym); c.moveTo(x1 - h, ym - h); c.lineTo(x1, ym); c.lineTo(x1 - h, ym + h); c.stroke(); c.strokeStyle = col; }
        c.fillText(lab, lx + (arrow ? aw : 0), ym + 0.5); c.fillStyle = col;
      }
      if (!open && xb > -eh - 80 && xb < G.W + eh + 4) {
        /* ce qui finit la ligne se voit en entier : le casier et sa patte d'oie, l'ancre et son organeau, la bitte d'amarrage et sa tête.
           Le numéro de l'étape est une pastille enfilée sur la ligne, juste avant : il dit à qui est la ligne sans rien cacher, et reste net
           même quand sa ligne s'efface. Si la date n'a pas trouvé sa place dans la ligne, elle s'écrit après */
        const y = Y(xb, dy), ma = Math.max(al, 0.94);
        c.globalAlpha = al;
        if (mode === 0) { this.trap(c, xb, y, re, tilt(xb), on, p, col); c.globalAlpha = ma; this.medal(c, xm, Y(xm, dy), rn, i, on, p, col); }
        else if (mode === 1) { const ye = Y(xe, dy); c.globalAlpha = on ? 1 : al * 0.9; this.anchor(c, xe, ye, re, col, rg); c.globalAlpha = ma; this.medal(c, xm, Y(xm, dy), rn, i, on, p, col); }
        else {
          const hp = this.clamp(lp * 0.62, 5, 7.6), bh = hp * 1.5, yb = y + hp * 0.9;
          c.fillStyle = col; this.rr(c, xb - bo / 2, yb - bh, bo, bh, 1.2); this.rr(c, xb - bo * 0.85, yb - bh - 1, bo * 1.7, re * 0.42, re * 0.21); this.rr(c, xb - bo * 1.1, yb - 2.6, bo * 2.2, 2.6, 1.3);
          c.globalAlpha = ma; this.medal(c, xm, y - hp * 0.42, rn, i, on, p, col);
        }
        if (fs && on && la <= 0 && lab) { c.globalAlpha = 1; c.fillStyle = p.hull; c.fillText(lab, xb + eh + 6, y + 0.5); }
      }
    }
    c.globalAlpha = 1;
  }
  /* le casier de pêche : une cage au dos rond, tendue de filet, posée sur sa planche de fond, et la patte d'oie qui la tient au cordage.
     Celui de l'étape en cours est bleu */
  trap(c, x, y, re, rot, on, p, col) {
    const a = re * 1.5, b = re * 0.98, bx = -a - re * 1, m = re * 0.62;
    c.save(); c.translate(x, y + b * 0.3); c.rotate(rot);
    c.lineWidth = Math.max(1, re * 0.14); c.beginPath(); c.moveTo(-a * 0.45, -b); c.lineTo(bx, -b * 0.3); c.lineTo(-a, b * 0.55); c.stroke();
    const box = () => { c.beginPath(); if (c.roundRect) c.roundRect(-a, -b, 2 * a, 2 * b, [b * 1.05, b * 1.05, 1.5, 1.5]); else c.rect(-a, -b, 2 * a, 2 * b); };
    box(); c.fillStyle = on ? p.pinOn : p.pin; c.fill();
    /* le filet : des mailles en losange, retenues dans la cage */
    c.save(); c.clip(); c.lineWidth = Math.max(0.7, re * 0.09); c.beginPath();
    for (let q = -a - 2 * b; q < a + 2 * b; q += m) { c.moveTo(q, b); c.lineTo(q + 2 * b, -b); c.moveTo(q, -b); c.lineTo(q + 2 * b, b); }
    c.globalAlpha *= on ? 0.75 : 0.9; c.stroke(); c.restore();
    box(); c.lineWidth = Math.max(1.1, re * 0.17); c.stroke();
    c.lineWidth = Math.max(1.6, re * 0.3); c.beginPath(); c.moveTo(-a, b); c.lineTo(a, b); c.stroke();
    c.restore();
  }
  /* le numéro de l'étape, au bout de sa ligne : la même pastille que sur son repère, blanche, ou bleue pour l'étape en cours */
  medal(c, x, y, r, i, on, p, col) {
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, 6.283185307);
    c.fillStyle = on ? p.pinOn : p.pin; c.fill();
    c.lineWidth = Math.max(1.1, r * 0.2); c.strokeStyle = on ? p.hull : col; c.stroke();
    c.fillStyle = on ? p.pinOnTx : p.pinTx; c.font = '700 ' + (r * 1.42).toFixed(1) + 'px ui-sans-serif, system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i), x, y + r * 0.08);
    c.restore();
  }
  /* l'ancre, couchée au bout de sa chaîne : à gauche, là où la chaîne se prend, son organeau (rg : son rayon) ;
     puis le jas, la verge et les deux pattes */
  anchor(c, x, y, re, col, rg) {
    const H = re * 3.1, R = re * 1.08, cy = H - R, w = Math.max(1.4, re * 0.27), fl = re * 0.62, fw = re * 0.36, a0 = 0.34, js = rg + re * 0.52;
    c.save(); c.translate(x, y); c.rotate(-1.5708 + 0.2);
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w;
    c.beginPath();
    c.moveTo(rg, 0); c.arc(0, 0, rg, 0, 6.283185307);
    c.moveTo(0, rg); c.lineTo(0, H);
    c.moveTo(-re * 0.7, js); c.lineTo(re * 0.7, js);
    c.moveTo(R * Math.cos(a0), cy + R * Math.sin(a0)); c.arc(0, cy, R, a0, Math.PI - a0);
    c.stroke();
    c.beginPath();
    for (const d of [1, -1]) {
      const px = d * R * Math.cos(a0), py = cy + R * Math.sin(a0), tx = d * Math.sin(a0), ty = -Math.cos(a0), nx = d * Math.cos(a0), ny = Math.sin(a0);
      c.moveTo(px + tx * fl, py + ty * fl); c.lineTo(px + nx * fw - tx * fl * 0.2, py + ny * fw - ty * fl * 0.2); c.lineTo(px - nx * fw - tx * fl * 0.2, py - ny * fw - ty * fl * 0.2); c.closePath();
    }
    c.fill();
    c.restore();
  }

  /* ---------- les collègues. Un vrai poste se tient en équipe : sur le quai de chaque port, des marins attendent le voilier.
     Ils portent sa casquette : c'est le même équipage. Ils se tournent vers lui, le saluent quand il s'amarre et quand il repart,
     puis l'un d'eux lève le bras de temps en temps. Ils sont plus nombreux au second port : l'équipe s'est agrandie.
     Sur le port qui reste à construire, une silhouette en pointillé : la personne qui lit. Elle répond au salut du marin ---------- */
  crew(c, i) {
    const kind = this.kinds[i]; if (kind !== 'port' && kind !== 'call') return;
    const G = this.G, S = this.S, p = this.pal(), x0 = this.pierX(i), { L, top } = this.pierG(); if (x0 + L < -20 || x0 - L > G.W + 20) return;
    const y = G.base[this.K.RB] + 2 + top, g = G.bs * 0.6, rm = this.state.reduced, bx = this.sx(S.x), env = (q, d) => this.smooth(Math.min(q / 0.22, (d - q) / 0.3));
    if (kind === 'call') {
      const q = S.t - S.hail - 0.55, e = rm || this.goal !== i ? 0 : env(q, 1.5);
      this.mate(c, x0 + L * 0.86, y, g * 1.12, null, bx >= x0 + L * 0.86 ? 1 : -1, e, 3.1, p); return;
    }
    const first = this.kinds.indexOf('port') === i, at = first ? [-0.7, 0.66, 0.87] : [-0.7, 0.635, 0.79, 0.925], n = at.length;
    for (let j = 0; j < n; j++) {
      const x = x0 + L * at[j]; let e = 0;
      if (rm) e = S.crewAt === i && j === 1 ? 1 : 0;
      else if (S.crewAt === i) { e = env(S.t - S.crewT - j * 0.14, 2); const u = S.t - S.crewT - 4.4; if (u > 0 && Math.floor(u / 5.4) % n === j) e = Math.max(e, env(u % 5.4, 1.3)); }
      else if (S.byeAt === i) e = env(S.t - S.byeT - j * 0.1, 2.2);
      this.mate(c, x, y, g, p.crew[(j + (first ? 0 : 1)) % p.crew.length], bx >= x ? 1 : -1, e, j * 1.9 + i, p);
    }
  }
  /* un marin debout sur le quai. coat : la couleur de sa veste, ou rien pour la silhouette en pointillé. look : de quel côté il regarde.
     e : son bras levé, de 0 à 1. ph : son rythme à lui */
  mate(c, x, y, g, coat, look, e, ph, p) {
    const S = this.S, T = 6.283185307, rm = this.state.reduced, br = rm ? 0 : Math.sin(S.t * 1.6 + ph) * 0.25;
    c.save(); c.translate(x, y); c.scale(g, g); if (!rm) c.rotate(Math.sin(S.t * 0.9 + ph) * 0.018);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const body = () => { c.beginPath(); c.moveTo(-5.1, -6.4); c.lineTo(-4.3, -18.2 - br); c.quadraticCurveTo(-4, -21.6 - br, 0, -21.6 - br); c.quadraticCurveTo(4, -21.6 - br, 4.3, -18.2 - br); c.lineTo(5.1, -6.4); c.closePath(); };
    const arm = () => {
      if (e < 0.02) return false;
      const a = 1.5708 - look * this.smooth(e) * (2.55 + (rm ? 0 : 0.36 * Math.sin(S.t * 11 + ph))), sx = look * 3.3, sy = -18.6 - br;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * 8.6, sy + Math.sin(a) * 8.6); return [sx + Math.cos(a) * 8.6, sy + Math.sin(a) * 8.6];
    };
    if (!coat) {
      /* la personne qui lit : le même marin, au trait et en pointillé, comme le port qui l'attend */
      c.strokeStyle = p.ghost; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-1.9, 0); c.lineTo(-1.9, -6.4); c.moveTo(1.9, 0); c.lineTo(1.9, -6.4); c.stroke();
      c.setLineDash([3, 2.3]); body(); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(0, -26 - br, 4.2, 0, T); c.stroke();
      if (arm()) c.stroke();
      c.restore(); return;
    }
    c.strokeStyle = p.hull; c.lineWidth = 2.7; c.beginPath(); c.moveTo(-1.9, -0.9); c.lineTo(-1.9, -7); c.moveTo(1.9, -0.9); c.lineTo(1.9, -7); c.stroke();
    c.fillStyle = coat; body(); c.fill();
    c.fillStyle = p.head; c.beginPath(); c.arc(0, -26 - br, 4.3, 0, T); c.fill();
    c.fillStyle = p.hat; c.beginPath(); c.arc(0, -26.9 - br, 4.7, Math.PI, T); c.closePath(); c.fill();
    c.strokeStyle = p.hat; c.lineWidth = 1.7; c.beginPath(); c.moveTo(look * 3.6, -26.7 - br); c.lineTo(look * 7.3, -26.1 - br); c.stroke();
    const h = arm(); if (h) { c.strokeStyle = coat; c.lineWidth = 2.9; c.stroke(); c.fillStyle = p.head; c.beginPath(); c.arc(h[0], h[1], 1.35, 0, T); c.fill(); }
    c.restore();
  }

  /* ---------- le vent. Une risée : trois traits qui s'enroulent, nés là où l'on clique ---------- */
  puff(dir, at) {
    const G = this.G, S = this.S; if (!G || !S || this.state.reduced) return;
    const u = 0.6 + 0.4 * Math.min(1, G.u), bx = this.sx(S.x);
    const x = at ? at.x : this.clamp(bx - dir * (G.len * 0.85 + 150 * u), 12, G.W - 12), y = at ? this.clamp(at.y, G.top + 30, G.base[this.K.RB] - 24) : S.y - G.len * 0.52;
    const mk = (len, r, wob, dy, delay) => {
      const pts = [], a = len * 0.5;
      for (let s = 0; s < a; s += 5) pts.push([s, Math.sin(s / 36) * wob]);
      const y0 = Math.sin(a / 36) * wob;
      for (let f = 0; f <= 1.001; f += 0.05) { const q = f * 6.283185307; pts.push([a + r * Math.sin(q) + f * r * 1.2, y0 - r * (1 - Math.cos(q))]); }
      const x1 = a + r * 1.2;
      for (let s = 5; s <= len - x1; s += 5) pts.push([x1 + s, y0 + Math.sin(s / 30) * wob * 0.9]);
      const cum = [0]; for (let j = 1; j < pts.length; j++) cum.push(cum[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
      return { pts, cum, total: cum[cum.length - 1], dy, delay };
    };
    S.gusts.push({ x, y, dir, t0: S.t, st: [mk(250 * u, 12 * u, 4, -28 * u, 0), mk(310 * u, 16 * u, 5, 0, 0.07), mk(220 * u, 10 * u, 3.5, 26 * u, 0.15)] });
    if (S.gusts.length > 3) S.gusts.shift();
    S.galeT = 1;
  }
  gusts(c) {
    const S = this.S, p = this.pal(), w = 0.75 + 0.25 * Math.min(1, this.G.u); if (!S.gusts.length) return;
    S.gusts = S.gusts.filter((g) => S.t - g.t0 < 1.4);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = p.wind; c.lineWidth = 2.4 * w;
    for (const g of S.gusts) for (const s of g.st) {
      const q = (S.t - g.t0 - s.delay) / 1.05; if (q <= 0 || q >= 1) continue;
      const e = 1 - Math.pow(1 - q, 2.2), win = s.total * 0.5, d1 = Math.min(s.total, e * (s.total + win)), d0 = Math.max(0, e * (s.total + win) - win);
      if (d1 <= d0) continue;
      c.beginPath(); let go = false;
      for (let j = 0; j < s.pts.length; j++) {
        if (s.cum[j] < d0 || s.cum[j] > d1) continue;
        const px = g.x + g.dir * s.pts[j][0], py = g.y + s.dy + s.pts[j][1];
        if (go) c.lineTo(px, py); else { c.moveTo(px, py); go = true; }
      }
      c.globalAlpha = p.windA * (q < 0.75 ? 1 : (1 - q) / 0.25); c.stroke();
    }
    c.globalAlpha = 1;
  }
  /* la démonstration : tant que personne n'a touché à la scène, un pointeur vient cliquer derrière le voilier.
     La risée naît sous lui. Sur un écran tactile, le pointeur devient l'empreinte d'un doigt */
  demo(c) {
    const S = this.S, G = this.G, d = S.demo; if (!d) return;
    const p = this.pal(), q = S.t - d.t0, T = 6.283185307;
    const a = Math.min(1, q / 0.25) * (q > 2.8 ? Math.max(0, 1 - (q - 2.8) / 0.45) : 1); if (a <= 0) return;
    const e = this.smooth(Math.min(1, q / 0.9)), x = G.hx - 58 * (1 - e), y = G.hy + 86 * (1 - e), press = q > 0.86 && q < 1.05 ? 0.86 : 1;
    if (q > 0.9 && q < 1.65) {
      const r = (q - 0.9) / 0.75;
      c.strokeStyle = p.pinOn; c.lineWidth = 2; c.globalAlpha = a * (1 - r); c.beginPath(); c.arc(G.hx, G.hy, 5 + 21 * this.smooth(r), 0, T); c.stroke();
    }
    c.globalAlpha = a;
    if (this.coarse) {
      c.fillStyle = p.hull; c.globalAlpha = a * 0.16; c.beginPath(); c.arc(x, y, 12 * press, 0, T); c.fill();
      c.globalAlpha = a; c.strokeStyle = p.hull; c.lineWidth = 1.8; c.stroke();
    } else {
      c.save(); c.translate(x, y); c.scale(1.2 * press, 1.2 * press);
      c.lineJoin = 'round'; c.strokeStyle = p.pin; c.lineWidth = 2.4; c.stroke(this.P2.cursor);
      c.fillStyle = p.hull; c.fill(this.P2.cursor);
      c.restore();
    }
    c.globalAlpha = 1;
  }

  /* ---------- plouf. Un clic dans l'eau y jette un caillou : une gerbe, quelques gouttes qui retombent, et des ronds qui s'élargissent
     sur la rangée de vagues touchée. Rien sur la coque, rien sur un repère, rien quand les animations sont réduites ---------- */
  plouf(x, y) {
    const S = this.S, G = this.G, K = this.K; if (!S || !G || this.state.reduced || this.vis === false) return;
    let row = -1; for (let i = 0; i < K.N; i++) if (y > this.surf(i, x) + 1) row = i;
    if (row < 0) return;
    if (Math.abs(x - this.sx(S.x)) < G.len * 0.32 && y > S.y - 48 * G.bs && y < S.y + 9 * G.bs) return;
    S.splash.push({ x, row, cam: S.cam, dy: y - this.surf(row, x), t0: S.t, s: (0.9 + 0.14 * row) * (0.7 + 0.3 * Math.min(1, G.u)) });
    if (S.splash.length > 6) S.splash.shift();
    this.kick();
  }
  ploufs(c, row) {
    const S = this.S; if (!S.splash.length) return;
    const p = this.pal(), T = 6.283185307;
    c.strokeStyle = p.foam; c.fillStyle = p.foam; c.lineCap = 'round';
    for (const q of S.splash) {
      if (q.row !== row) continue;
      const t = S.t - q.t0, x = q.x - (S.cam - q.cam) * this.K.PAR[row], y = this.surf(row, x) + q.dy, s = q.s;
      /* les ronds dans l'eau : trois ellipses plates, l'une après l'autre */
      for (let j = 0; j < 3; j++) {
        const u = (t - j * 0.2) / 1.05; if (u <= 0 || u >= 1) continue;
        const r = (5 + 31 * (1 - Math.pow(1 - u, 2))) * s;
        c.globalAlpha = (1 - u) * (1 - u) * 0.95; c.lineWidth = Math.max(0.8, (2.3 - 1.3 * u) * s);
        c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, 0, T); c.stroke();
      }
      /* la gerbe : une colonne brève, puis six gouttes */
      if (t < 0.62) {
        const u = t / 0.62;
        c.globalAlpha = 1 - u * u;
        for (let j = 0; j < 6; j++) {
          const a = -1.5708 + (j - 2.5) * 0.36, v = (72 + 76 * this.hash(j * 2.7 + q.t0)) * s;
          c.beginPath(); c.arc(x + Math.cos(a) * v * t, y + Math.sin(a) * v * t + 215 * s * t * t, Math.max(0.7, (2.4 - 1.3 * u) * s), 0, T); c.fill();
        }
        if (t < 0.2) { const k = Math.sin((t / 0.2) * Math.PI); c.globalAlpha = 0.95; c.beginPath(); c.ellipse(x, y - 5 * s * k, 2.8 * s, 6.5 * s * k + 0.6, 0, 0, T); c.fill(); }
      }
    }
    c.globalAlpha = 1;
  }

  /* ---------- les poissons. Deux bancs passent sous les chaînes du premier plan : des ombres à peine plus foncées que l'eau ---------- */
  shoal(c) {
    const G = this.G, S = this.S, K = this.K, p = this.pal(), us = G.us, Wp = G.W + 420, y0 = G.base[K.RM] + G.A[K.RM] + 12, y1 = G.H - 9; if (y1 - y0 < 22) return;
    c.fillStyle = p.fish; c.globalAlpha = p.fishA; c.beginPath();
    for (let g = 0; g < 2; g++) {
      const d = g ? -1 : 1, gx = ((((g ? 0.74 : 0.18) * Wp + S.t * (g ? -13 : 17) * us - S.cam * K.PAR[K.RM]) % Wp) + Wp) % Wp - 210; if (gx < -70 * us || gx > G.W + 70 * us) continue;
      const gy = y0 + (y1 - y0) * (g ? 0.72 : 0.36);
      for (let j = 0; j < (g ? 5 : 7); j++) {
        const s = (3.4 + this.hash(j + g * 9) * 1.6) * us, x = gx + (this.hash(j * 3.3 + g) - 0.5) * 78 * us + Math.sin(S.t * 0.6 + j) * 4, y = gy + (this.hash(j * 7.1 + g * 5) - 0.5) * Math.min(26 * us, (y1 - y0) * 0.5) + Math.sin(S.t * 0.8 + j * 2.1) * 2;
        const w = Math.sin(S.t * 6 + j * 1.7) * s * 0.3;
        c.moveTo(x + s, y); c.ellipse(x, y, s, s * 0.42, 0, 0, 6.283185307);
        c.moveTo(x - d * s * 0.8, y); c.lineTo(x - d * s * 1.75, y - s * 0.5 + w); c.lineTo(x - d * s * 1.75, y + s * 0.5 + w); c.closePath();
      }
    }
    c.fill(); c.globalAlpha = 1;
  }
  /* de temps en temps, un poisson saute hors de l'eau, à l'écart du voilier : un arc, deux éclaboussures */
  leap(c) {
    const S = this.S, G = this.G, f = S.fish; if (!f) return;
    const p = this.pal(), R = 3, us = G.us, t = S.t - f.t0, q = t / 0.85, T = 6.283185307, span = 42 * us, hgt = 27 * us;
    const x0 = f.x - (S.cam - f.cam) * this.K.PAR[R];
    c.fillStyle = p.foam;
    for (const [xs, u] of [[x0 - f.d * span * 0.42, t / 0.55], [x0 + f.d * span * 0.42, (t - 0.72) / 0.55]]) {
      if (u <= 0 || u >= 1) continue;
      c.globalAlpha = (1 - u) * 0.9;
      for (const e of [-1, 1]) { const x = xs + e * (3 + 9 * u) * us; c.beginPath(); c.ellipse(x, this.surf(R, x) - 1.5 * us - 5 * us * Math.sin(u * 3.14159), 3.6 * us, 1.5 * us * (1 - u * 0.6), e * 0.5, 0, T); c.fill(); }
    }
    c.globalAlpha = 1;
    if (q <= 0 || q >= 1) return;
    const x = x0 + f.d * (q - 0.5) * span, y = this.surf(R, x) + 6 * us - (hgt + 6 * us) * 4 * q * (1 - q), a = Math.atan2(-(hgt + 6 * us) * 4 * (1 - 2 * q), f.d * span);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = p.fishJ; c.beginPath(); c.ellipse(0, 0, 7.6 * us, 3 * us, 0, 0, T);
    c.moveTo(-6 * us, 0); c.lineTo(-12 * us, -4.2 * us); c.lineTo(-10.4 * us, 0); c.lineTo(-12 * us, 4.2 * us); c.closePath(); c.fill();
    c.restore();
  }

  /* ---------- la faune, en sourdine. Une baleine souffle au large de temps en temps, puis sonde en montrant sa queue ; une fois sur deux,
     son petit la suit. Deux dauphins sautent devant l'étrave pendant les longues traversées. Un phoque et un cormoran tiennent chacun
     leur rocher, une tortue passe sous les chaînes au large de Miami. Animations réduites : ni baleine ni dauphins, et les autres ne bougent pas ---------- */
  /* où la baleine peut souffler : au large, loin du voilier, des quais et des îlots qui la cacheraient. Rien de libre : elle attend */
  whaleAt() {
    const G = this.G, S = this.S, us = G.us, bx = this.sx(S.x), L = this.pierG().L, busy = [[bx - G.len * 1.05, bx + G.len * 1.05]];
    const small = G.W < 560, inn = (small ? 26 : 58) * us, out = (small ? 54 : 92) * us, isles = (0.4 * G.D - G.len * 0.5 - 14 * us) / 66 >= 0.45;
    for (let i = 0; i < G.bx.length; i++) if (!this.buoy(i)) { const x = this.pierX(i); busy.push([x - L - 8, x + L + 8]); }
    if (isles) for (const q of [1, 2, 3, 5, 6]) { const x = G.fx + ((q + 0.5) * G.D - S.cam) * 0.8; busy.push([x - 72 * us, x + 72 * us]); }
    for (let k = 0; k < 10; k++) {
      const x = Math.random() * G.W, d = x < bx ? -1 : 1, a = Math.min(x - d * inn, x + d * out), b = Math.max(x - d * inn, x + d * out);
      if (a < 10 || b > G.W - 10) continue;
      if (!busy.some((q) => a < q[1] && b > q[0])) return x;
    }
    return null;
  }
  /* front = 0 : le corps, peint avant sa rangée de vagues, qui en cache le bas. front = 1 : l'écume, par-dessus */
  whale(c, front) {
    const S = this.S, w = S.whale; if (!w) return;
    const G = this.G, p = this.pal(), P = this.P2, R = 1, T = 6.283185307, s = G.us * 0.92, d = w.d, t0 = S.t - w.t0;
    const xa = w.x - (S.cam - w.cam) * this.K.PAR[R];
    if (!P.fluke) P.fluke = new Path2D('M-2.4 3 C-2.2 -4 -1.4 -7.6 -0.7 -9.6 C-4 -10 -8.6 -12 -11.2 -15.4 C-7.6 -16 -3 -15 0 -12.4 C3 -15 7.6 -16 11.2 -15.4 C8.6 -12 4 -10 0.7 -9.6 C1.4 -7.6 2.2 -4 2.4 3 Z');
    for (const [dx, lag, k, tail] of w.calf ? [[0, 0, 1, 1], [-40, 0.7, 0.56, 0]] : [[0, 0, 1, 1]]) {
      const t = t0 - lag; if (t <= 0) continue;
      const sk = s * k, x = xa + d * (dx * s + (w.v || 8.5) * s * t), yb = this.surf(R, x) + 1.5;
      /* le dos fait surface, glisse, puis s'enfonce */
      const eb = t < 2.5 ? this.smooth(t / 0.9) : 1 - this.smooth((t - 2.5) / 1.1);
      if (eb > 0.01 && !front) {
        c.fillStyle = p.whale;
        c.beginPath(); c.ellipse(x, yb, 21 * sk, 7.2 * sk * eb, 0, Math.PI, T); c.ellipse(x, yb, 21 * sk, 2 * sk, 0, 0, Math.PI); c.fill();
        const fx = x - d * 8 * sk, fy = yb - 6.6 * sk * eb;
        c.beginPath(); c.moveTo(fx + d * 3.2 * sk, fy + 0.6 * sk); c.lineTo(fx - d * 2.4 * sk, fy - 3 * sk * eb); c.lineTo(fx - d * 3.4 * sk, fy + 1.8 * sk); c.closePath(); c.fill();
        /* le souffle : deux panaches qui s'ouvrent, quelques gouttes qui retombent */
        const u = (t - 0.75) / 1.6;
        if (u > 0 && u < 1) {
          const up = this.smooth(u / 0.25), a = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45, hx = x + d * 12 * sk, hy = yb - 5.9 * sk * eb, hg = 15 * sk * up;
          c.strokeStyle = p.farHull; c.fillStyle = p.farHull; c.lineCap = 'round'; c.globalAlpha = a; c.lineWidth = Math.max(1, 1.5 * sk);
          c.beginPath();
          for (const e of [-1, 1]) { c.moveTo(hx, hy - 1.5 * sk); c.quadraticCurveTo(hx + e * 0.5 * sk, hy - hg * 0.8, hx + e * 5.4 * sk * up, hy - hg); }
          c.stroke();
          for (let j = 0; j < 4; j++) {
            const e = j % 2 ? 1 : -1, q = (u * 1.7 + j * 0.27) % 1;
            c.beginPath(); c.arc(hx + e * (5.6 + 2.4 * q + (j > 1 ? 2 : 0)) * sk * up, hy - hg + (1.5 + 9 * q * q) * sk, Math.max(0.6, 1.05 * sk * (1 - q * 0.5)), 0, T); c.fill();
          }
          c.globalAlpha = 1;
        }
      }
      if (eb > 0.01 && front) { c.fillStyle = p.foam; c.globalAlpha = 0.85 * eb; c.beginPath(); c.ellipse(x, yb + 1.1 * sk, 24 * sk * (0.75 + 0.25 * eb), 1.6 * sk, 0, 0, T); c.fill(); c.globalAlpha = 1; }
      if (!tail) continue;
      /* la queue : elle se dresse, ruisselle, puis glisse sous l'eau en laissant deux ronds */
      const v = t - 3.3; if (v <= 0) continue;
      const up = this.smooth(v / 1.0), dn = this.smooth((v - 1.7) / 1.4), ef = up * (1 - dn), xf = x + d * 4 * sk, ys = this.surf(R, xf);
      if (!front && ef > 0.01) {
        c.save(); c.translate(xf, ys + 2 + (1 - ef) * 19 * sk); c.rotate(d * (0.3 * (1 - up) - 0.14 * dn)); c.scale(sk, sk);
        c.fillStyle = p.whale; c.fill(P.fluke); c.restore();
        if (up > 0.6 && dn < 0.5) {
          c.fillStyle = p.farHull;
          for (const e of [-1, 1]) for (let j = 0; j < 2; j++) {
            const q = (v * 1.3 + j * 0.5 + (e > 0 ? 0.25 : 0)) % 1;
            c.globalAlpha = 0.9 * (1 - q); c.beginPath(); c.arc(xf + e * (9.6 - j * 3.2) * sk, ys + 2 - (14 - j * 1.6) * sk * ef + (1 + 11 * q * q) * sk, Math.max(0.6, 0.95 * sk), 0, T); c.fill();
          }
          c.globalAlpha = 1;
        }
      }
      if (front) {
        c.strokeStyle = p.foam;
        for (let j = 0; j < 2; j++) {
          const u = (v - 2.2 - j * 0.35) / 1.5; if (u <= 0 || u >= 1) continue;
          c.globalAlpha = (1 - u) * 0.9; c.lineWidth = Math.max(0.8, (1.8 - u) * sk); c.beginPath(); c.ellipse(xf, ys + 1.5 * sk, (6 + 20 * u) * sk, (1.6 + 4 * u) * sk, 0, 0, T); c.stroke();
        }
        if (ef > 0.05) { c.fillStyle = p.foam; c.globalAlpha = 0.85 * Math.min(1, ef * 2); c.beginPath(); c.ellipse(xf, ys + 0.8 * sk, 8 * sk, 1.3 * sk, 0, 0, T); c.fill(); }
        c.globalAlpha = 1;
      }
    }
  }
  /* les dauphins : ils ne viennent que portés par la grosse vague des longues traversées, et sautent devant l'étrave */
  dolphins(c) {
    const S = this.S, G = this.G, e = this.smooth((S.bwE - 0.3) / 0.5); if (e < 0.03 || this.state.reduced) return;
    const p = this.pal(), P = this.P2, R = 3, us = G.us, T = 6.283185307, d = S.bwD, bx = this.sx(S.x), span = 52 * us, hgt = 25 * us * e, g = us * 0.9;
    if (!P.dol) P.dol = new Path2D('M17 0.5 C14.5 -0.8 12.5 -1.2 11.2 -2.6 C8 -5.6 2 -6.6 -2.5 -5.6 L-4.6 -10.2 C-5.2 -7.6 -6.4 -5.8 -7.6 -4.4 C-11 -2.8 -14 -0.6 -16.2 1.8 L-20.2 -1.6 L-18.6 2.6 L-20.6 6 L-15.6 4.2 C-11 3.4 -5 4.6 0.5 4.2 L-0.6 8.2 L4 3.8 C8 3.2 12 2.4 14 1.8 C15.4 1.6 16.4 1.2 17 0.5 Z');
    for (let j = 0; j < 2; j++) {
      const f = (S.t * 0.82 + j * 0.47) % 1, q = f / 0.64, xc = bx + d * (G.len * (0.84 + 0.3 * j) + span * 0.1);
      /* une éclaboussure à la sortie de l'eau, une autre à l'entrée */
      c.fillStyle = p.foam;
      for (const [xs, u] of [[xc - d * span * 0.44, f / 0.3], [xc + d * span * 0.44, (f - 0.6) / 0.38]]) {
        if (u <= 0 || u >= 1) continue;
        c.globalAlpha = (1 - u) * 0.9 * e;
        for (const o of [-1, 1]) { const x = xs + o * (3 + 10 * u) * us; c.beginPath(); c.ellipse(x, this.surf(R, x) - 1.5 * us - 6 * us * Math.sin(u * 3.14159), 4 * us, 1.7 * us * (1 - u * 0.6), o * 0.5, 0, T); c.fill(); }
      }
      c.globalAlpha = 1;
      if (q >= 1) continue;
      const x = xc + d * (q - 0.5) * span, y = this.surf(R, x) + 8 * us - (hgt + 8 * us) * 4 * q * (1 - q), a = Math.atan2(-(hgt + 8 * us) * 4 * (1 - 2 * q), span);
      c.save(); c.translate(x, y); c.rotate(d * a); c.scale(d * g, g);
      c.fillStyle = p.fishJ; c.fill(P.dol); c.restore();
    }
  }
  /* le phoque fait la banane sur son rocher, et lève à peine la tête */
  seal(c, x, y, us) {
    const P = this.P2;
    if (!P.seal) P.seal = new Path2D('M-10 2.6 L-13.4 -1.6 L-11.2 -1.2 L-12.2 -4.2 C-9.6 -3 -7.8 -3 -5.6 -3.6 C-2 -4.8 1.6 -5 4.4 -6.6 C5.6 -8.4 7.6 -9.6 9.4 -9 C11 -8.6 11.8 -7.6 11.4 -6.8 C10.8 -6 9.6 -5.6 8.6 -5.2 C7.8 -3.6 7.6 -1 7.2 1.2 L9.8 2.6 L5.6 2.4 C2 0.2 -5 0.2 -10 2.6 Z');
    c.save(); c.translate(x, y); c.rotate(this.state.reduced ? 0 : Math.sin(this.S.t * 0.55) * 0.03 - 0.01); c.scale(us, us);
    c.fillStyle = this.pal().isle2; c.fill(P.seal); c.restore();
  }
  /* le cormoran fait sécher ses ailes, bec au vent ; il les secoue de temps en temps */
  shag(c, x, y, us) {
    const P = this.P2, q = this.S.t % 9, sh = this.state.reduced || q > 0.9 ? 0 : Math.sin(q * 28) * 0.05 * Math.sin((q / 0.9) * Math.PI);
    if (!P.shag) P.shag = new Path2D('M1.4 0 C2.4 -1.2 2.6 -2.4 2.4 -3.2 L6.2 -1.4 L6 -3.4 L8.4 -3 L7.8 -5.2 L10.2 -6.2 C7 -8.6 4 -9 1.6 -8.2 C1.2 -9.6 0.4 -10.6 -0.6 -11.4 C-0.4 -12.6 -1.4 -13.4 -2.6 -13.2 L-6.2 -12.4 L-2.8 -11.6 C-2.2 -10.6 -1.6 -9.6 -1.4 -8.4 C-4 -9 -7 -8.6 -10.2 -6.2 L-7.8 -5.2 L-8.4 -3 L-6 -3.4 L-6.2 -1.4 L-2.4 -3.2 C-2.6 -2.4 -2.4 -1.2 -1.4 0 Z');
    c.save(); c.translate(x, y); c.scale(us * (1 + sh), us);
    c.fillStyle = this.pal().isle2; c.fill(P.shag); c.restore();
  }
  /* la tortue : au large de Miami, une ombre qui tourne lentement sous les chaînes du premier plan */
  turtle(c) {
    const G = this.G, S = this.S, K = this.K, j = this.abr && this.abr.length ? this.abr[0] : null; if (j == null) return;
    const us = G.us, y0 = G.base[K.RM] + G.A[K.RM] + 12, y1 = G.H - 9; if (y1 - y0 < 30) return;
    const rm = this.state.reduced, th = rm ? 0.9 : S.t * 0.14, a = 50 * us, b = Math.min(9 * us, (y1 - y0) * 0.16);
    const x = this.sx(G.bx[j] - G.D * 0.27, K.PAR[K.RM]) + a * Math.cos(th), y = y0 + (y1 - y0) * 0.6 + b * Math.sin(th); if (x < -30 * us || x > G.W + 30 * us) return;
    const p = this.pal(), sw = rm ? 0 : Math.sin(S.t * 2.1) * 1.6, T = 6.283185307;
    c.save(); c.translate(x, y); c.rotate(Math.atan2(b * Math.cos(th), -a * Math.sin(th))); c.scale(us * 0.9, us * 0.76);
    c.fillStyle = p.fish; c.globalAlpha = p.fishA; c.beginPath();
    c.ellipse(0, 0, 8.6, 6.2, 0, 0, T); c.moveTo(13.3, 0); c.ellipse(10.6, 0, 2.7, 2.1, 0, 0, T);
    c.moveTo(5, 4); c.lineTo(1 - sw, 12.5); c.lineTo(-1.5 - sw, 12); c.lineTo(2.5, 5.2); c.closePath();
    c.moveTo(5, -4); c.lineTo(2.5, -5.2); c.lineTo(-1.5 - sw, -12); c.lineTo(1 - sw, -12.5); c.closePath();
    c.moveTo(-6, 3.6); c.lineTo(-9.5, 7.6); c.lineTo(-11, 6.4); c.lineTo(-8, 2.2); c.closePath();
    c.moveTo(-6, -3.6); c.lineTo(-8, -2.2); c.lineTo(-11, -6.4); c.lineTo(-9.5, -7.6); c.closePath();
    c.moveTo(-8.2, 1); c.lineTo(-11.4, 0); c.lineTo(-8.2, -1); c.closePath();
    c.fill(); c.globalAlpha = 1; c.restore();
  }
  /* la bouteille à la mer : devant le port qui reste à construire, un message attend d'être lu. Elle flotte au bout du quai en pointillé */
  bottle(c) {
    const G = this.G, S = this.S, K = this.K, R = 3, i = this.kinds.indexOf('call'); if (i < 0) return;
    const x = this.sx(G.bx[i] + (this.pierG().L * 1.16) / K.PAR[R], K.PAR[R]), k = G.us * 1.3; if (x < -50 || x > G.W + 50) return;
    const p = this.pal(), P = this.P2, rm = this.state.reduced, h = 9 * k;
    const y = (this.surf(R, x - h) + this.surf(R, x) * 2 + this.surf(R, x + h)) / 4, sl = (this.surf(R, x + h) - this.surf(R, x - h)) / (2 * h);
    if (!P.bt) P.bt = new Path2D('M-9 -4 L3.5 -4 C6 -4 7 -1.7 9.5 -1.7 L13.5 -1.7 L13.5 1.7 L9.5 1.7 C7 1.7 6 4 3.5 4 L-9 4 C-10.4 4 -11 3.2 -11 2 L-11 -2 C-11 -3.2 -10.4 -4 -9 -4 Z');
    /* elle trempe dans l'eau : tout ce qui passe sous sa ligne de flottaison, penchée comme la houle, reste caché */
    const yw = y + 1.6 * k, far = 44 * k;
    c.save();
    c.beginPath(); c.moveTo(x - far, yw - far * sl); c.lineTo(x + far, yw + far * sl); c.lineTo(x + far, yw - 70 * k); c.lineTo(x - far, yw - 70 * k); c.closePath(); c.clip();
    c.translate(x, yw - 2.6 * k); c.rotate(-0.42 + Math.atan(sl) * 0.5 + (rm ? 0 : Math.sin(S.t * 1.3) * 0.09)); c.scale(k, k);
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = p.win; c.fill(P.bt);
    /* le message, roulé et noué d'un ruban */
    c.fillStyle = p.foam; this.rr(c, -6, -2.3, 9.4, 4.6, 1.2);
    c.fillStyle = p.pinOn; c.fillRect(-2.2, -2.3, 1.6, 4.6);
    c.strokeStyle = p.hull; c.lineWidth = 1.2; c.stroke(P.bt);
    /* le bouchon */
    c.fillStyle = p.pile; this.rr(c, 13.1, -1.5, 3.3, 3, 0.8);
    c.restore();
    /* un liseré d'écume là où elle fend l'eau */
    c.fillStyle = p.foam; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(x - 2.5 * k, yw + 0.3 * k - 2.5 * k * sl, 8.5 * k, 1.1 * k, Math.atan(sl), 0, 6.283185307); c.fill(); c.globalAlpha = 1;
  }
