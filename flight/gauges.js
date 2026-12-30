// 仪表：都画在一张画布上。tg 是这一步要求的目标范围，画成绿色。
(function () {
  const TAU = Math.PI * 2, rad = d => d * Math.PI / 180, F = '"Barlow Semi Condensed","DIN Alternate","Arial Narrow",sans-serif';
  const G = '#35d07f', W = '#f3f5f4', HI = '#ff7a33';
  const asiA = v => v < 40 ? v / 40 * 25 : 25 + (Math.min(v, 175) - 40) * 2.35; // 顶端为 0，顺时针
  const vsiA = v => 270 + Math.max(-172, Math.min(172, v / 1500 * 135));
  function dial(c, x, y, r, hi) {
    c.save(); c.translate(x, y); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#5b6469'); g.addColorStop(1, '#30373b'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = '#0d1113'; c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.fill();
    if (hi) { c.strokeStyle = HI; c.lineWidth = Math.max(3, r * .07); c.beginPath(); c.arc(0, 0, r * .97, 0, TAU); c.stroke(); }
  }
  const arc = (c, r, a, b, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, rad(a - 90), rad(b - 90)); c.stroke(); };
  const tick = (c, r1, r2, a, w = 1.4, col = W) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(Math.sin(rad(a)) * r1, -Math.cos(rad(a)) * r1); c.lineTo(Math.sin(rad(a)) * r2, -Math.cos(rad(a)) * r2); c.stroke(); };
  const txt = (c, t, x, y, s, col = W, w = 600) => { c.fillStyle = col; c.font = `${w} ${s}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  const at = (c, t, a, r, s, col) => txt(c, t, Math.sin(rad(a)) * r, -Math.cos(rad(a)) * r, s, col);
  const hand = (c, a, l, w, col = W) => { c.save(); c.rotate(rad(a)); c.fillStyle = col; c.beginPath(); c.moveTo(-w, l * .18); c.lineTo(-w * .7, -l * .75); c.lineTo(0, -l); c.lineTo(w * .7, -l * .75); c.lineTo(w, l * .18); c.fill(); c.beginPath(); c.arc(0, 0, w * 1.7, 0, TAU); c.fill(); c.restore(); };
  const big = r => r > 56;
  const val = (c, r, t, dy = .46, bd = .46, dx = 0) => { if (big(r)) dy = bd; else dx = 0; // 大表把数字放到下半部，不盖住指针根部
    const s = Math.max(16, r * .32); c.font = `700 ${s}px ${F}`; const w = c.measureText(t).width + 8; c.fillStyle = '#0d1113'; c.beginPath(); c.roundRect(dx * r - w / 2, r * dy - s * .56, w, s * 1.1, 4); c.fill(); txt(c, t, dx * r, r * dy + 1, s, W, 700); };
  const D = {
    ias(c, x, y, r, S, g, hi) {
      dial(c, x, y, r, hi); const w = r * .075; arc(c, r * .84, asiA(48), asiA(129), '#2fae62', w); arc(c, r * .84, asiA(129), asiA(163), '#f2c21d', w); arc(c, r * .75, asiA(40), asiA(85), '#f3f5f4', w * .8); tick(c, r * .7, r * .9, asiA(163), 3, '#ff3b30');
      for (let v = 40; v <= 160; v += 10) { tick(c, r * .72, r * .9, asiA(v), v % 20 ? 1 : 1.8); if (v % 40 == 0) at(c, v, asiA(v), r * .57, Math.max(10, r * .18)); }
      if (g?.ias) arc(c, r * .92, asiA(g.ias[0]), asiA(g.ias[1]), G, r * .13); hand(c, asiA(S.ias), r * .82, r * .05); val(c, r, Math.round(S.ias), 0, .02, -.36); c.restore();
    },
    alt(c, x, y, r, S, g, hi) {
      dial(c, x, y, r, hi); for (let i = 0; i < 50; i++) tick(c, r * (i % 5 ? .84 : .76), r * .9, i * 7.2, i % 5 ? .8 : 1.6); for (let i = 0; i < 10; i++) at(c, i, i * 36, r * .62, Math.max(10, r * .2)); if (g?.alt) { const [a, b] = g.alt; if (S.alt > a - 900 && S.alt < b + 900) arc(c, r * .92, a / 1000 * 360 % 360, a / 1000 * 360 % 360 + (b - a) * .36, G, r * .13); } hand(c, S.alt / 10000 * 360, r * .5, r * .08, '#c9d2d6'); hand(c, S.alt / 1000 * 360, r * .82, r * .05); val(c, r, Math.round(S.alt / 10) * 10, 0, Math.cos(S.alt / 1000 * TAU) < 0 ? -.36 : .42); c.restore();
    },
    vsi(c, x, y, r, S, g, hi) {
      dial(c, x, y, r, hi); for (let v = -15; v <= 15; v++) tick(c, r * (v % 5 ? .84 : .74), r * .9, vsiA(v * 100), v % 5 ? .8 : 1.8); for (const v of [5, 10, 15]) { at(c, v, vsiA(v * 100), r * .58, Math.max(9, r * .18)); at(c, v, vsiA(-v * 100), r * .58, Math.max(9, r * .18)); } if (g?.vs) arc(c, r * .92, vsiA(g.vs[0]), vsiA(g.vs[1]), G, r * .13); hand(c, vsiA(S.vs), r * .82, r * .05); val(c, r, (S.vs > 25 ? '+' : '') + Math.round(S.vs / 50) * 50, 0); c.restore();
    },
    ai(c, x, y, r, S, g, hi) {
      dial(c, x, y, r, hi); const R = r * .9, k = R / 26; c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.rotate(rad(-S.bank)); c.save(); const fj = S.type == 'ftr', py = (fj ? S.pitch : Math.max(-40, Math.min(40, S.pitch))) * k; c.translate(0, py); c.fillStyle = '#2f8fdc'; c.fillRect(-2 * R, -9 * R, 4 * R, 9 * R); c.fillStyle = '#8a5a32'; c.fillRect(-2 * R, 0, 4 * R, 9 * R); c.fillStyle = W; c.fillRect(-2 * R, -1, 4 * R, 2);
      if (g?.pitch) { c.fillStyle = G; c.fillRect(-R * .62, -g.pitch[1] * k, R * .1, (g.pitch[1] - g.pitch[0]) * k); c.fillRect(R * .52, -g.pitch[1] * k, R * .1, (g.pitch[1] - g.pitch[0]) * k); c.fillStyle = W; } for (const p of fj ? [-80, -60, -40, -20, -10, 10, 20, 40, 60, 80] : [-20, -10, -5, 5, 10, 20]) { const w = p % 10 ? .16 : .3; c.fillRect(-w * R, -p * k - .7, 2 * w * R, 1.4); if (p % 10 == 0 && (big(r) || fj || Math.abs(p) < 20)) { txt(c, Math.abs(p), w * R + r * .13, -p * k, Math.max(9, r * .14)); } } c.restore();
      if (g?.bank) arc(c, R * .93, g.bank[0], g.bank[1], G, r * .13); for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) tick(c, R * (a % 30 ? .88 : .8), R, a, a % 30 ? 1.3 : 2.4); c.restore();
      c.fillStyle = HI; c.beginPath(); c.moveTo(0, -R * .8); c.lineTo(-r * .07, -R * .64); c.lineTo(r * .07, -R * .64); c.fill(); c.lineWidth = Math.max(2.4, r * .055); c.strokeStyle = HI; c.beginPath(); c.moveTo(-R * .52, 0); c.lineTo(-R * .2, 0); c.lineTo(-R * .12, R * .1); c.moveTo(R * .52, 0); c.lineTo(R * .2, 0); c.lineTo(R * .12, R * .1); c.stroke(); c.fillStyle = HI; c.beginPath(); c.arc(0, 0, r * .045, 0, TAU); c.fill(); c.restore();
    },
    tc(c, x, y, r, S, g, hi) {
      dial(c, x, y, r, hi); for (const a of [-90, 90, -112, 112]) tick(c, r * .74, r * .9, a, 2.4); c.save(); c.rotate(rad(Math.max(-40, Math.min(40, S.turn * 7.3)))); c.fillStyle = W; c.fillRect(-r * .66, -r * .035, r * 1.32, r * .07); c.beginPath(); c.arc(0, 0, r * .1, 0, TAU); c.fill(); c.fillRect(-r * .02, -r * .24, r * .04, r * .24); c.restore(); ball(c, 0, r * .48, r * .95, r * .2, S.ball); txt(c, '左', -r * .55, r * .66, r * .15, '#b9c3c8'); txt(c, '右', r * .55, r * .66, r * .15, '#b9c3c8'); c.restore();
    },
    dg(c, x, y, r, S, g, hi) {
      dial(c, x, y, r, hi); c.save(); c.rotate(rad(-S.hdg)); for (let a = 0; a < 360; a += 10) tick(c, r * (a % 30 ? .82 : .76), r * .9, a, a % 30 ? 1 : 1.8); for (let a = 0; a < 360; a += 30) { c.save(); c.rotate(rad(a)); txt(c, { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || a / 10, 0, -r * .6, Math.max(9, r * .2)); c.restore(); } if (g?.hdg != null) { c.save(); c.rotate(rad(g.hdg)); c.fillStyle = G; c.fillRect(-r * .13, -r * .98, r * .26, r * .13); c.restore(); } c.restore(); c.fillStyle = HI; c.beginPath(); c.moveTo(0, -r * .4); c.lineTo(r * .06, -r * .1); c.lineTo(r * .34, r * .05); c.lineTo(r * .34, r * .13); c.lineTo(r * .05, r * .1); c.lineTo(r * .04, r * .28); c.lineTo(r * .14, r * .36); c.lineTo(-r * .14, r * .36); c.lineTo(-r * .04, r * .28); c.lineTo(-r * .05, r * .1); c.lineTo(-r * .34, r * .13); c.lineTo(-r * .34, r * .05); c.lineTo(-r * .06, -r * .1); c.fill(); c.restore();
    }
  };
  function ball(c, x, y, w, h, b) { c.save(); c.translate(x, y); c.fillStyle = '#e9eee9'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill(); c.fillStyle = '#0d1113'; c.beginPath(); c.arc(Math.max(-1, Math.min(1, -b * 5)) * (w / 2 - h / 2), 0, h * .42, 0, TAU); c.fill(); c.fillRect(-h * .62, -h / 2, 1.5, h); c.fillRect(h * .62 - 1.5, -h / 2, 1.5, h); c.restore(); }
  function tape(c, x, y, w, h, S, g, hi) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#0d1113'; c.fillRect(x, y, w, h); const k = w / 90, m = x + w / 2; for (let d = -50; d <= 50; d++) { const a = Math.round(S.hdg) + d; if (a % 10) { if (a % 5 == 0) { c.fillStyle = '#7d898f'; c.fillRect(m + (a - S.hdg) * k, y, 1, h * .22); } continue; } const v = (a + 360) % 360, px = m + (a - S.hdg) * k; c.fillStyle = W; c.fillRect(px - .7, y, 1.4, h * .3); txt(c, v == 0 ? '北 360' : v == 90 ? '东 090' : v == 180 ? '南 180' : v == 270 ? '西 270' : v % 30 ? '' : String(v).padStart(3, '0'), px, y + h * .64, 13); }
    if (g?.hdg != null) { const d = ((g.hdg - S.hdg + 540) % 360) - 180, px = Math.max(x + 9, Math.min(x + w - 9, m + d * k)); c.fillStyle = G; if (Math.abs(d) > 43) { const s = Math.sign(d); c.beginPath(); c.moveTo(px + s * 7, y + h / 2); c.lineTo(px - s * 6, y + 4); c.lineTo(px - s * 6, y + h - 4); c.fill(); } else c.fillRect(px - 9, y, 18, 6); }
    c.fillStyle = HI; c.beginPath(); c.moveTo(m, y + 7); c.lineTo(m - 6, y - 1); c.lineTo(m + 6, y - 1); c.fill(); if (hi) { c.strokeStyle = HI; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); } c.restore();
  }
  // 返回每块仪表的位置，点一下能查它是什么
  function panel(cv, S, g, hi) {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2.5); if (!w || !h) return []; if (cv.width != Math.round(w * r) || cv.height != Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    if (S.type == 'jet') { tape(c, 0, 0, w, 28, S, g, hi == 'hdg'); const pw = Math.min(w, 620); return [['j_fcu', 0, 0, w, 28], ...Gauges.pfd(c, (w - pw) / 2, 31, pw, h - 33, S, g, hi)]; }
    const fj = S.type == 'ftr', KY = { aoa: 'f_aoa', ai: fj ? 'f_bu' : 'ai', g: 'f_strap', eng: 'f_eng' }, th = 28, NM = { ias: '空速 节', ai: '姿态', alt: '高度 英尺', tc: '转弯协调', dg: '航向', vsi: '升降 每分钟', aoa: '迎角', g: '过载 G', eng: '推力 %' }, L = fj ? ['aoa', 'ai', 'g', 'eng'] : w > 620 ? ['ias', 'ai', 'alt', 'tc', 'dg', 'vsi'] : ['ias', 'ai', 'alt', 'vsi'], cw = w / L.length, R = Math.min(cw / 2 - 2, (h - th - 21) / 2), box = []; tape(c, 0, 0, w, th, S, g, hi == 'hdg'); box.push([fj ? 'f_hud' : 'dg', 0, 0, w, th]);
    const gap = Math.min(cw, R * 2 + 14), x0 = (w - gap * L.length) / 2; L.forEach((k, i) => { const x = x0 + gap * (i + .5), y = th + 4 + R; D[k](c, x, y, R, S, g, hi == k || (k == 'dg' && hi == 'hdg')); txt(c, cw < 72 ? NM[k].split(' ')[0] : NM[k], x, y + R + 9, 13, '#c3cdd2', 500); box.push([KY[k] || k, x - R, y - R, R * 2, R * 2 + 16]); }); return box;
  }
  function one(cv, k, S) { const w = cv.clientWidth; if (w < 20) return; const r = Math.min(devicePixelRatio || 1, 2.5); cv.width = cv.height = w * r; const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); D[k](c, w / 2, w / 2, w / 2 - 1, S); }
  function map(cv, S, o) {
    const w = cv.clientWidth, r = Math.min(devicePixelRatio || 1, 2.5); if (!w) return; if (cv.width != Math.round(w * r)) cv.width = cv.height = Math.round(w * r); const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, w); c.fillStyle = 'rgba(13,17,19,.72)'; c.beginPath(); c.roundRect(0, 0, w, w, 10); c.fill();
    const far = Math.max(Math.abs(S.n - 750), Math.abs(S.e), S.tr ? Math.max(Math.abs(S.tr.n - 750), Math.abs(S.tr.e)) : 0, S.cb && !S.ws ? S.cb.n - 750 : 0) * 1.18 + 250, span = Math.max(o.circuit ? 3600 : 2300, far), k = w / 2 / span, X = e => w / 2 + e * k, Y = n => w / 2 - (n - 750) * k;
    if (o.circuit) { c.strokeStyle = G; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); [[0, 0], [2550, 0], [2550, -1500], [-2350, -1450], [-2350, 0], [0, 0]].forEach(([n, e], i) => i ? c.lineTo(X(e), Y(n)) : c.moveTo(X(e), Y(n))); c.stroke(); c.setLineDash([]); } else { c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(0), Y(-Math.min(6000, span * 2))); c.stroke(); c.setLineDash([]); }
    if (S.cloud != null && !o.hide) { c.fillStyle = 'rgba(214,224,228,.5)'; c.fillRect(0, 0, w, Y(S.cloud)); }
    for (const [q, f] of [[S.cb, 1], [S.ws, .9]]) if (q && !o.hide) { const x = X(q.e), y = Y(q.n), R = q.r * k * f; c.fillStyle = 'rgba(255,196,40,.45)'; c.beginPath(); c.arc(x, y, R * 1.25, 0, TAU); c.fill(); c.fillStyle = 'rgba(230,50,35,.85)'; c.beginPath(); c.arc(x, y, R * .8, 0, TAU); c.fill(); }
    c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(0), Y(Sim.RWY.len)); c.stroke();
    if (S.tr) { const q = X(S.tr.e), u = Y(S.tr.n); c.fillStyle = '#5fe0ff'; c.beginPath(); c.moveTo(q, u - 7); c.lineTo(q + 6, u); c.lineTo(q, u + 7); c.lineTo(q - 6, u); c.fill(); }
    if (o.trail?.length) { c.strokeStyle = 'rgba(255,122,51,.75)'; c.lineWidth = 1.5; c.beginPath(); o.trail.forEach(([n, e], i) => i ? c.lineTo(X(e), Y(n)) : c.moveTo(X(e), Y(n))); c.stroke(); }
    c.save(); c.translate(X(S.e), Y(S.n)); c.rotate(rad(S.hdg)); c.fillStyle = HI; c.beginPath(); c.moveTo(0, -8); c.lineTo(5.5, 6); c.lineTo(0, 3); c.lineTo(-5.5, 6); c.fill(); c.restore(); txt(c, '北', w - 10, 11, 11, '#cfd8dc');
    const wv = Math.hypot(S.wind?.n || 0, S.wind?.e || 0); if (wv > 1) { c.save(); c.translate(w - 17, w - 17); c.rotate(Math.atan2(S.wind.e, S.wind.n)); c.strokeStyle = c.fillStyle = '#5fc4ff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -3); c.stroke(); c.beginPath(); c.moveTo(0, -11); c.lineTo(5.5, -2); c.lineTo(-5.5, -2); c.fill(); c.restore(); }
  }
  window.Gauges = { panel, one, map, ball, kit: { arc, tick, txt, at, hand, val, dial, rad, W, HI, G, TAU, D } };
})();
