// 客机的主飞行显示、战斗机的平显和圆表。用 gauges.js 里共享的画法。
(function () {
  const { arc, tick, txt, at, hand, val, dial, rad, W, HI, G, TAU, D } = Gauges.kit;
  const round = (c, x, y, r, S, hi, o) => {
    dial(c, x, y, r, hi); const A = v => -135 + (Math.max(o.a, Math.min(o.b, v)) - o.a) / (o.b - o.a) * 270; for (const [a, b, q] of o.z || []) arc(c, r * .84, A(a), A(b), q, r * .09);
    for (let v = o.a; v <= o.b + .01; v += o.s) { tick(c, r * .74, r * .9, A(v), 1.6); if (!o.lab || o.lab.includes(v)) at(c, v, A(v), r * .55, Math.max(10, r * .19)); } if (o.tg) arc(c, r * .92, A(o.tg[0]), A(o.tg[1]), G, r * .13); hand(c, A(o.v), r * .82, r * .05); val(c, r, o.t, .5); c.restore();
  };
  const aoa = S => S.airT > .3 || S.gs > 60 ? S.alpha : 0, nz = S => S.ground ? 1 : S.nz;
  D.aoa = (c, x, y, r, S, g, hi) => round(c, x, y, r, S, hi, { a: -5, b: 30, s: 5, lab: [0, 10, 20, 30], v: aoa(S), t: aoa(S).toFixed(0) + '°', z: [[10, 12.5, '#2fae62'], [12.5, 15, '#f2c21d'], [25, 30, '#ff3b30']], tg: g?.aoa });
  D.g = (c, x, y, r, S, g, hi) => round(c, x, y, r, S, hi, { a: -3, b: 10, s: 1, lab: [0, 3, 6, 9], v: nz(S), t: nz(S).toFixed(1), z: [[5.2, 7.5, '#f2c21d'], [7.5, 10, '#ff3b30']], tg: g?.g });
  D.eng = (c, x, y, r, S, g, hi) => round(c, x, y, r, S, hi, { a: 0, b: 100, s: 10, lab: [0, 50, 100], v: S.pw * 100, t: S.ab > .1 ? '加力' : Math.round(S.pw * 100), z: [[91, 100, '#ff7a33']] });

  function pfd(c, x, y, w, h, S, g, hi) {
    const L = Math.min(74, w * .19), Rw = Math.min(100, w * .25), cx = x + L + (w - L - Rw) / 2, cy = y + h / 2, k = h / 36, vm = Jets.vmax(S), vn = Jets.vmin(S);
    const line = (col, lw, f) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); f(); c.stroke(); }, box = (X, Y, bw, bh, on) => { c.fillStyle = '#0d1113'; c.strokeStyle = on ? HI : '#ffd23c'; c.lineWidth = on ? 3 : 1.5; c.beginPath(); c.roundRect(X, Y, bw, bh, 4); c.fill(); c.stroke(); };
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 8); c.clip(); c.fillStyle = '#0d1113'; c.fillRect(x, y, w, h);
    // 姿态
    c.save(); c.beginPath(); c.rect(x + L, y, w - L - Rw, h); c.clip(); c.translate(cx, cy); c.save(); c.rotate(rad(-S.bank)); c.translate(0, Math.max(-60, Math.min(60, S.pitch)) * k); c.fillStyle = '#2f8fdc'; c.fillRect(-500, -900, 1000, 900); c.fillStyle = '#8a5a32'; c.fillRect(-500, 0, 1000, 900); c.fillStyle = W; c.fillRect(-500, -1, 1000, 2);
    if (g?.pitch) { c.fillStyle = G; for (const s of [-1, 1]) c.fillRect(s * 62 - 4, -g.pitch[1] * k, 8, (g.pitch[1] - g.pitch[0]) * k); c.fillStyle = W; } for (let p = -30; p <= 30; p += 2.5) { if (!p) continue; const b = p % 10 == 0 ? 26 : p % 5 == 0 ? 14 : 7; c.fillRect(-b, -p * k - .7, 2 * b, 1.4); if (p % 10 == 0) for (const s of [-1, 1]) txt(c, Math.abs(p), s * (b + 12), -p * k, 12); } c.restore();
    const rr = h / 2 - 5; if (g?.bank) arc(c, rr, g.bank[0], g.bank[1], G, 7); for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) tick(c, rr - (a % 30 ? 4 : 7), rr + 3, a, a % 30 ? 1.3 : 2.2);
    c.save(); c.rotate(rad(-S.bank)); c.fillStyle = '#ffd23c'; c.beginPath(); c.moveTo(0, -rr + 6); c.lineTo(-6, -rr + 16); c.lineTo(6, -rr + 16); c.fill(); c.restore(); c.fillStyle = '#0d1113'; c.strokeStyle = '#ffd23c'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.rect(s > 0 ? 26 : -56, -3, 30, 6); c.fill(); c.stroke(); } c.fillRect(-3, -3, 6, 6); c.strokeRect(-3, -3, 6, 6);
    if (!S.ground) { // 航迹符号
      const gm = Math.atan2(-S.vd, Math.hypot(S.vn, S.ve)) * 57.3, tr = ((Math.atan2(S.ve, S.vn) * 57.3 - S.hdg + 540) % 360) - 180, a = rad(-S.bank), X = tr * k, Y = (S.pitch - gm) * k, fx = X * Math.cos(a) - Y * Math.sin(a), fy = X * Math.sin(a) + Y * Math.cos(a);
      line('#4dff9a', 2.4, () => { c.arc(fx, fy, 6, 0, TAU); c.moveTo(fx - 6, fy); c.lineTo(fx - 15, fy); c.moveTo(fx + 6, fy); c.lineTo(fx + 15, fy); c.moveTo(fx, fy - 6); c.lineTo(fx, fy - 11); });
    }
    if (!S.ground && S.n < Sim.RWY.papi - 200 && Math.abs(S.e) < 2500 && Math.cos(rad(S.hdg)) > .7 && S.alt < 6000) { // 下滑道和航向道偏差
      const gs = Math.max(-1, Math.min(1, (Sim.slope(S) - 3) / .8)), lc = Math.max(-1, Math.min(1, Math.atan2(S.e, 3300 - S.n) * 57.3 / 2)), ex = (w - L - Rw) / 2 - 8, H = h / 2 - 12; c.fillStyle = W; for (const q of [-1, -.5, .5, 1]) for (const [X, Y] of [[ex, q * H], [q * ex * .7, h / 2 - 7]]) { c.beginPath(); c.arc(X, Y, 1.8, 0, TAU); c.fill(); }
      c.fillStyle = '#ff6bff'; for (const [X, Y] of [[ex, gs * H], [-lc * ex * .7, h / 2 - 7]]) { c.beginPath(); c.moveTo(X, Y - 6); c.lineTo(X + 5, Y); c.lineTo(X, Y + 6); c.lineTo(X - 5, Y); c.fill(); }
    } c.restore();
    // 速度带
    const vy = v => cy - (v - S.ias) * h / 76, X1 = x + L, red = (a, b) => { for (let q = a; q < b; q += 8) { c.fillStyle = '#ff3b30'; c.fillRect(X1 - 7, q, 7, 5); } }; c.save(); c.beginPath(); c.rect(x, y, L, h); c.clip(); c.fillStyle = '#3a4246'; c.fillRect(x, y, L - 8, h); if (g?.ias) { c.fillStyle = G; c.fillRect(X1 - 8, vy(g.ias[1]), 8, vy(g.ias[0]) - vy(g.ias[1])); }
    if (vy(vm) > y) red(y, vy(vm)); if (!S.ground && vy(vn) < y + h) red(vy(vn), y + h); for (let v = Math.ceil((S.ias - 42) / 10) * 10; v <= S.ias + 42; v += 10) if (v >= 0) { c.fillStyle = W; c.fillRect(X1 - 14, vy(v) - .7, 6, 1.4); if (v % 20 == 0) txt(c, v, x + (L - 14) / 2, vy(v), 14); }
    if (S.ctl.flap == 1 && S.agl < 60) for (const [v, t, d] of [[125, 'V1', 8], [130, 'VR', 0], [135, 'V2', -8]]) txt(c, t, X1 - 22, vy(v) + d, 12, '#5fe0ff', 700);
    if (S.athr) { const t = S.athr === 'M' ? Jets.TY.jet.man[S.ctl.flap] : S.athr, q = Math.max(y + 6, Math.min(y + h - 6, vy(t))); c.fillStyle = '#5fe0ff'; c.beginPath(); c.moveTo(X1 - 8, q); c.lineTo(X1, q - 6); c.lineTo(X1, q + 6); c.fill(); } c.restore(); box(x + 2, cy - 12, L - 12, 24, hi == 'ias'); txt(c, Math.round(S.ias), x + (L - 8) / 2, cy + 1, 20, W, 700);
    // 高度带和升降
    const X2 = x + w - Rw, aw = Rw - 26, ay = a => cy - (a - S.alt) * h / 1000, vq = v => cy - Math.max(-1, Math.min(1, Math.sign(v) * Math.sqrt(Math.abs(v) / 6000))) * (h / 2 - 8); c.save(); c.beginPath(); c.rect(X2, y, Rw, h); c.clip(); c.fillStyle = '#3a4246'; c.fillRect(X2 + 6, y, aw - 6, h); if (g?.alt) { c.fillStyle = G; c.fillRect(X2, ay(g.alt[1]), 7, ay(g.alt[0]) - ay(g.alt[1])); }
    for (let a = Math.ceil((S.alt - 540) / 100) * 100; a <= S.alt + 540; a += 100) if (a >= 0) { c.fillStyle = W; c.fillRect(X2 + 6, ay(a) - .7, 5, 1.4); if (a % 500 == 0) txt(c, a, X2 + aw / 2 + 6, ay(a), 13); }
    c.fillStyle = '#23292c'; c.fillRect(X2 + aw, y, 26, h); if (g?.vs) { c.fillStyle = G; c.fillRect(X2 + aw, vq(g.vs[1]), 7, vq(g.vs[0]) - vq(g.vs[1])); } for (const v of [-6000, -2000, -1000, 1000, 2000, 6000]) { c.fillStyle = W; c.fillRect(X2 + aw + 2, vq(v), 5, 1.4); if (Math.abs(v) != 1000) txt(c, Math.abs(v) / 1000, X2 + aw + 16, vq(v) + (v > 0 ? 3 : -3), 11); } line('#4dff9a', 3, () => { c.moveTo(X2 + aw + 24, cy); c.lineTo(X2 + aw + 4, vq(S.vs)); }); c.restore();
    box(X2 + 4, cy - 12, aw - 4, 24, hi == 'alt'); txt(c, Math.round(S.alt / 10) * 10, X2 + 2 + aw / 2, cy + 1, 18, W, 700); c.strokeStyle = HI; c.lineWidth = 3; if (hi == 'vsi') c.strokeRect(X2 + aw + 1.5, y + 2, 23, h - 4); if (hi == 'ai') c.strokeRect(x + L, y + 1.5, w - L - Rw, h - 3); c.restore();
    return [['j_pfd', x, y, w, h]];
  }
  function hud(cv, S, o) {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return; if (cv.width != Math.round(w * r) || cv.height != Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); if (S.gloc > 0) return;
    const q = '#4dff9a', asp = w / h, fov = Math.max(40, Math.min(62, 58 - (asp - 1) * 9)), f = h / 2 / Math.tan(rad(fov / 2)), by = h / 2 - f * Math.tan(.02); c.shadowColor = 'rgba(0,30,10,.9)'; c.shadowBlur = 3; c.strokeStyle = q; c.lineWidth = 1.7;
    if (o.on) {
      c.save(); c.beginPath(); c.rect(w * .17, 6, w * .66, h - 12); c.clip(); c.translate(w / 2, by); c.beginPath(); c.moveTo(-9, 0); c.lineTo(-3, 0); c.moveTo(9, 0); c.lineTo(3, 0); c.moveTo(0, -5); c.lineTo(0, 5); c.stroke(); c.save(); c.rotate(rad(-S.bank)); const m = Math.min(w * .17, 90);
      for (let p = -90; p <= 90; p += 10) { const d = p - S.pitch; if (Math.abs(d) > fov * .7) continue; const y = -f * Math.tan(rad(d)), a = p ? m : m * 1.7, b = p ? 18 : 14; c.setLineDash(p < 0 ? [6, 4] : []); c.beginPath(); c.moveTo(-a, y); c.lineTo(-b, y); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); if (p) for (const s of [-1, 1]) txt(c, Math.abs(p), s * (m + 11), y, 13, q); } c.setLineDash([]); c.restore();
      if (S.gs > 40) { const X = Math.max(-w * .3, Math.min(w * .3, f * Math.tan(rad(S.beta || 0)))), Y = Math.max(-h * .4, Math.min(h * .45, f * Math.tan(rad(S.alpha)))); c.lineWidth = 2; c.beginPath(); c.arc(X, Y, 7, 0, TAU); c.moveTo(X - 7, Y); c.lineTo(X - 17, Y); c.moveTo(X + 7, Y); c.lineTo(X + 17, Y); c.moveTo(X, Y - 7); c.lineTo(X, Y - 13); c.stroke(); } c.restore();
    }
    const bx = (t, x, y, l) => { c.beginPath(); c.rect(x, y - 12, 58, 24); c.stroke(); txt(c, t, x + 29, y + 1, 19, q, 700); txt(c, l, x + 29, y + 22, 13, q); }, my = Math.max(h * .5, o.low ? 176 : 128); bx(Math.round(S.ias), 7, my, '节'); bx(Math.round(S.alt / 10) * 10, w - 65, my, '英尺');
    txt(c, `M ${S.mach.toFixed(2)}`, 36, my + 42, 15, q); txt(c, `${nz(S).toFixed(1)} G`, 36, my + 60, 15, q); if (S.close && S.dist) { txt(c, `${Math.round(S.dist)} 米`, w / 2, h - 62, 18, q, 700); txt(c, `接近率 ${S.cl > 0 ? '+' : ''}${Math.round(S.cl)} 节`, w / 2, h - 41, 18, q, 700); } c.shadowBlur = 0;
  }
  Object.assign(Gauges, { pfd, hud });
})();
