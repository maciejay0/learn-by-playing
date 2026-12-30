// 教练：知道每一步此刻该怎么动手。用在三处：画面上的手势提示、教练示范、自动试飞。
(function (root) {
  const { clamp, slope } = root.Sim, { ang } = root.Lessons, Sim = root.Sim, abs = Math.abs; let J = 0; // J 是手抖的幅度，只在试飞时用
  const trimDir = S => abs(S.ctl.y) > .08 ? Math.sign(S.ctl.y) : abs(S.vs) > 260 ? -Math.sign(S.vs) : 0;
  const small = (() => {
  function pilot(S) {
  const o = { y: 0, x: 0 }; let ip = 0;
  return {
    set(y, x) { o.y += clamp(y - o.y, -.05, .05); o.x += clamp(x - o.x, -.05, .05); S.ctl.y = clamp(o.y + (Math.abs(o.y) > .02 ? (Math.random() - .5) * J * 2 : 0), -1, 1); S.ctl.x = clamp(o.x + (Math.abs(o.x) > .02 ? (Math.random() - .5) * J * 2 : 0), -1, 1); if (Math.abs(S.ctl.y) < .05 && S.assist.trim) S.ctl.y = 0; if (Math.abs(S.ctl.x) < .05) S.ctl.x = 0; },
    roll(x) { this.rx = clamp((this.rx || 0) + clamp(x - (this.rx || 0), -.05, .05), -1, 1); o.x = this.rx; S.ctl.x = abs(this.rx) < .05 ? 0 : clamp(this.rx + (Math.random() - .5) * J * 2, -1, 1); },
    pitch(p, b = 0) { const e = p - S.pitch, eb = b - S.bank; this.set(Math.abs(e) < .5 ? 0 : clamp(e * .06 - S.qq * 2.4 + Math.sign(e) * .08, -.8, .8), Math.abs(eb) < 2 ? 0 : clamp(eb * .025 - S.p * .5 + Math.sign(eb) * .1, -.6, .6)); },
    spd(v, b = 0) { const d = (S.ias - (this.l ?? S.ias)); this.l = S.ias; this.d = (this.d || 0) * .9 + d * .1; this.tp = clamp((this.tp ?? S.pitch) + clamp((S.ias - v) * .02 + this.d * 25, -.6, .6) * .06, -14, 13); this.pitch(this.tp, b); },
    alt(a, b = 0) { this.al = (this.al ?? S.alpha) + (S.alpha - (this.al ?? S.alpha)) * .06; this.pitch(clamp(this.al + clamp((a - S.alt) * .014, -4, 4) + Math.abs(b) * .03, -8, 12), b); },
    man(g) { const e = g - Math.atan2(S.vsNow / 196.85, Math.max(20, S._V)) * 57.3; this.iy = clamp((this.iy ?? 0) + e * .006, -.7, .7); this.set(clamp(this.iy + e * .05 - S.qq * 1.6, -.8, .8), Math.abs(S.bank) < 3 ? 0 : clamp(-S.bank * .02, -.4, .4)); },
    gl(d, b = 0) { this.al = (this.al ?? S.alpha) + (S.alpha - (this.al ?? S.alpha)) * .06; this.pitch(this.al + d, b); },
    hdg(h, m = 20) { return clamp(-ang(S.hdg, h) * 1.2, -m, m); }
  };
}
const line = S => { const x = S.e, v = S.ve; return clamp(-x * .08 - v * .9, -12, 12); };
const rudLine = S => { S.ctl.rud = clamp(-(S.e * .03 + S.ve * .12 + ang(S.hdg, 0) * .06) * 1, -.7, .7); };
// 下滑线偏多少，油门就补多少；短距离内别来回猛收猛加
const gsThr = S => { const g = Sim.slope(S), far = clamp((300 - S.n) / 1500, .35, 1); near0(S, clamp([.32, .36, .44, .55][S.ctl.flap] + clamp((3 - g) * .5 * far, -.25, .3) + (-370 - S.vs) * .0002, .08, 1)); };
function app(S, P, r) { gsThr(S); P.spd(66, P.hdg(clamp(-S.e * .15 - S.ve * .4, -25, 25), 18)); }
const near0 = (S, t) => S.ctl.thr += S.shadow ? t - S.ctl.thr : clamp(t - S.ctl.thr, -.03, .03);
const sink = S => { const g = clamp(-S.agl * .075 - .4, -3.6, -.8), now = Math.atan2(S.vsNow / 196.85, Math.max(18, S._V)) * 57.3; return g + clamp((g - now) * .7, -1, 3); }; // 拉平：离地越近，下降角越小
function flare(S, P) { near0(S, 0); P.gl(sink(S), clamp(line(S), -4, 4)); }
// 热身课：朝下一个光圈飞
const ring = (S, P, i) => { const h = S.hoops?.[Math.min(S.hi, S.hoops.length - 1)]; if (!i || !h) return P.alt(S.alt); const d = Math.max(170, h.n - S.n), g = Math.atan2(h.h - S.h, d) * 57.3, b = Math.atan2(h.e - S.e, Math.max(260, h.n - S.n)) * 57.3; near0(S, clamp(.64 + g * .06 + (90 - S.ias) * .02, .1, 1)); P.gl(clamp(g * 1.25, -6, 6.5), P.hdg(b, 24)); };
const F = {
  atc(S, i, P, r) { if (i < 5) { P.set(0, 0); near0(S, 0); return; } if (i == 5) return F.to(S, i, P); if (i < 8) return P.spd(74, P.hdg(0)); const h = i == 13 ? 0 : 270; if (i == 8 && S.alt < 1420) P.spd(76, P.hdg(h)); else { if (S.alt > 1420) near0(S, .62); S.alt > 1400 || i > 9 ? P.alt(1500, P.hdg(h)) : P.spd(76, P.hdg(h)); } },
  atc2(S, i, P, r) { if (i < 4) { near0(S, .6); P.alt(1020, P.hdg(180)); return; } if (i == 4) { S.ctl.flap = 1; if (S.n > -1300) { near0(S, .54); P.alt(1020, P.hdg(180)); } else { near0(S, .38); P.spd(76, P.hdg(180)); } return; } if (i < 9) return F.circuit(S, Math.min(i + 1, 8), P, r); if (i == 9) { if (r.c.t > .6) near0(S, 1); app(S, P, r); near0(S, 1); return; } if (i < 12) return F.ga(S, i - 8, P, r); P.spd(74, line(S)); },
  ice(S, i, P, r) { if (i < 5) { S.ias < 78 ? P.spd(80) : P.alt(4000); return; } if (i == 5) { near0(S, .45); S.ias > 108 ? P.spd(104) : P.gl(-6); return; } if (i < 8) { near0(S, .7); S.ias < 74 ? P.spd(78) : P.alt(2020); return; } if (i == 8) { gsThr(S); P.spd(74, P.hdg(clamp(-S.e * .15 - S.ve * .4, -25, 25), 18)); } if (i == 9) flare(S, P); if (i == 10) { P.set(0, 0); near0(S, 0); S.ctl.brake = 1; rudLine(S); } },
  storm(S, i, P) { if (i < 3) return P.alt(2500, P.hdg(0)); if (i == 3) return P.alt(2500, P.hdg(270)); near0(S, i > 5 ? .62 : .52); if (i == 5 || i == 4) { P.pitch(2.5, clamp(P.hdg(270, 6), -6, 6)); return; } P.alt(2500, P.hdg(i == 7 ? 180 : 270)); },
  shear(S, i, P, r) { if (i < 2) { gsThr(S); P.spd(66, P.hdg(clamp(-S.e * .15 - S.ve * .4, -25, 25), 18)); return; } if (i == 2) return P.pitch(S.pitch, 0); near0(S, 1); if (i == 3) return P.pitch(6); if (i == 4) return P.pitch(S.horn || S.ias < 57 ? 4 : 8.5, line(S)); if (i == 5) return F.ga(S, 3, P, r); P.spd(74, line(S)); },
  w1: (S, i, P) => ring(S, P, i), w2: (S, i, P) => ring(S, P, i), w3: (S, i, P) => ring(S, P, i),
  w4(S, i, P) { if (i < 2) app(S, P); if (i == 2) flare(S, P); if (i == 3) { P.set(0, 0); near0(S, 0); S.ctl.brake = 1; rudLine(S); } },
  feel(S, i, P) { [() => 0, () => P.pitch(9), () => P.set(0, 0), () => P.pitch(-4), () => P.alt(S.alt), () => P.pitch(S.pitch, -20), () => P.pitch(S.pitch, 0), () => P.pitch(S.pitch, 20), () => P.pitch(S.pitch, 0), () => { near0(S, 0); P.set(0, 0); }, () => { near0(S, 1); P.set(0, 0); }][i]?.(); },
  trim(S, i, P, r) { if (i == 1 || i == 2) P.man(0); if (i == 3) P.man(clamp((2500 - S.alt) * .015, -3, 3)); if (i >= 2 && r.k % 40 == 0) S.trim += trimDir(S) * .012; if (i == 2 && Math.abs(S.ctl.y) < .14 && Math.abs(S.vsNow) < 450) P.set(0, 0); },
  turn(S, i, P) { P.alt(2500, i < 3 ? P.hdg(270) : P.hdg(0)); },
  climb(S, i, P) { if (i < 3) { near0(S, 1); i ? P.spd(74) : P.pitch(7); } if (i == 3) { P.alt(2850); if (S.ias > 90) near0(S, .7); } if (i == 4) { near0(S, .4); P.gl(-3.2); } if (i == 5) { if (S.alt < 2380) { near0(S, .7); P.alt(2330); } else P.gl(-3.2); } },
  rto(S, i, P, r) { rudLine(S); if (i < 2) near0(S, 1); else if (r.c.t > 1.2) { near0(S, 0); S.ctl.brake = 1; } },
  to(S, i, P) { if (S.ground) { near0(S, 1); rudLine(S); P.set(S.ias > 54 ? .45 : 0, 0); P.tp = 8; } else { S.ctl.rud *= .95; P.spd(74, line(S)); } },
  slow(S, i, P, r) { if (i == 0) { P.alt(2500); if (r.c.t > 1) S.ctl.flap = 1; } if (i == 1) { near0(S, .4); P.alt(2500); } if (i == 2) { P.alt(2500); if (r.k % 120 == 0) S.ctl.flap = Math.min(3, S.ctl.flap + 1); if (S.ias < 72) near0(S, .6); } if (i == 3) { near0(S, clamp(.62 + (2500 - S.alt) * .0008, .3, 1)); P.spd(65); } if (i == 4) { near0(S, 1); S.ctl.flap = 2; P.spd(68); } if (i == 5) { P.spd(74); if (S.ias > 62 && r.k % 150 == 0) S.ctl.flap = Math.max(0, S.ctl.flap - 1); } },
  stall(S, i, P, r) { if (i == 0) near0(S, 0); if (i < 3) { P.set(clamp((P.yy = (P.yy || 0) + clamp((3500 - S.alt) * .00002 - S.vs * .000004 + .0008, -.002, .004)), 0, 1), 0); } if (i == 3) { if (r.c.t > .8) P.set(-.5, 0); } if (i == 4) { near0(S, 1); if (S.ias < 65) P.pitch(-3, 0); else P.pitch(7, 0); } },
  land(S, i, P, r) { if (i == 0) { app(S, P, r); if (r.c.t > 3) r.tap(); } if (i == 1 || i == 2) { S.ctl.flap = 3; app(S, P, r); } if (i == 3) flare(S, P); if (i == 4) { P.set(0, 0); near0(S, 0); S.ctl.brake = 1; rudLine(S); } },
  ga(S, i, P, r) { if (i == 0) app(S, P, r); if (i == 1 && r.c.t > 1) near0(S, 1); if (i == 2) { P.pitch(6); if (r.c.t > .5) S.ctl.flap = 2; } if (i == 3) { P.spd(68); if (S.ias > 60 && S.vs > 250 && r.k % 150 == 0) S.ctl.flap = Math.max(0, S.ctl.flap - 1); } if (i == 4) P.spd(74); },
  eng(S, i, P, r) { if (i == 0) return P.alt(2000); if (i == 2 && r.c.t > 3) r.tap(); if (r.st?.btns && r.k % 80 == 0) r.press(r.btn.size); if (S.ground) { P.set(0, 0); S.ctl.brake = 1; rudLine(S); return; } if (S.agl < 45) return flare(S, P); if (S.n > -1200 && S.agl > (700 - S.n) * .5) S.ctl.flap = 3; else if (S.n > -900 && S.agl > (500 - S.n) * .4) S.ctl.flap = Math.max(S.ctl.flap, 1); P.spd(68, line(S)); },
  imc(S, i, P) { P.alt(2500, i < 2 ? 0 : i == 2 ? (ang(S.hdg, 180) > 10 || ang(S.hdg, 180) < -90 ? -16 : P.hdg(180)) : P.hdg(180, 12)); },
  pitot(S, i, P, r) { if (i < 2) P.pitch(10); if (i == 2) { P.pitch(10); if (r.c.t > 2) r.pick(0); if (r.c.t > 4) r.pick(1); } if (i == 3) P.pitch(9.5); if (i == 4 && r.c.t > 2) r.tap(); },
  circuit(S, i, P, r) {
    if (i == 0) { if (S.ground) { near0(S, 1); rudLine(S); P.set(S.ias > 54 ? .45 : 0, 0); P.tp = 8; } else P.spd(74, 0); return; } S.ctl.rud = 0;
    if (i == 1) P.spd(74, P.hdg(0)); if (i == 2) S.alt > 1000 ? (near0(S, .6), P.alt(1020, P.hdg(270))) : P.spd(76, P.hdg(270));
    if (i == 3 || i == 4) { if (S.alt > 960) near0(S, .6); P.alt(1020, P.hdg(180)); }
    const want = (Math.abs(S.e) + Math.max(0, -S.n) + 300) * .0524 * 3.28, desc = b => near0(S, clamp(b + (want - S.agl) * .0012 + (-450 - S.vs) * .0002, .2, .8)); // 照剩下的路程算这会儿该多高
    if (i == 5) { S.ctl.flap = Math.max(1, S.ctl.flap); desc(.33); P.spd(76, P.hdg(180)); } if (i == 6) { S.ctl.flap = 2; desc(.38); P.spd(72, P.hdg(90)); }
    if (i == 7) { desc(.42); P.spd(70, P.hdg(Math.abs(ang(S.hdg, 0)) > 55 && S.e < -500 ? 40 : clamp(-S.e * .16 - S.ve * .5, -35, 35), 24)); }
    if (i == 8) { if (S.ias < 84) S.ctl.flap = 3; app(S, P, r); } if (i == 9) flare(S, P); if (i == 10) { P.set(0, 0); near0(S, 0); S.ctl.brake = 1; rudLine(S); }
  },
  xw(S, i, P, r) {
    const h = ang(S.hdg, 0), ln = -S.e * .2 - S.ve * 1.7; // 坡度要比平时修得细
    const fly = (v, b) => { P.spd(v, S.bank); const e = b - S.bank; P.roll(abs(e) < 1 ? 0 : clamp(e * .03 - S.p * .5 + Math.sign(e) * .08, -.5, .5)); }, pit = (p, b) => { P.pitch(p, S.bank); const e = b - S.bank; P.roll(abs(e) < 1 ? 0 : clamp(e * .03 - S.p * .5 + Math.sign(e) * .08, -.5, .5)); };
    if (i < 2) { S.ctl.rud = 0; gsThr(S); fly(66, clamp(ln, -12, 12)); if (i == 0 && r.c.t > 3) r.tap(); return; }
    const bk = clamp(clamp(S.beta, -12, 12) * .42 + ln, -9, 8); // 顶风要压的坡度，加上修中线
    if (i < 4) S.ctl.rud = abs(h) < (P.rh ? 1 : 2.5) ? (P.rh = false, 0) : (P.rh = true, clamp(-h * .035 - Math.sign(h) * .18, -.5, .5));
    if (i == 2) { gsThr(S); fly(66, bk); }
    if (i == 3) { near0(S, 0); P.al = (P.al ?? S.alpha) + (S.alpha - (P.al ?? S.alpha)) * .06; pit(P.al + sink(S), bk); }
    if (i == 4) { P.set(0, S.gs > 15 ? -.3 : 0); near0(S, 0); S.ctl.brake = 1; rudLine(S); }
  }
};
    return { pilot, F };
  })();
  const big = (() => {
function pilot(S) {
  const o = { x: 0, y: 0 };
  return {
    set(y, x) { o.y += clamp(y - o.y, -.06, .06); o.x += clamp(x - o.x, -.06, .06); const j = v => abs(v) < .03 ? 0 : clamp(v + (Math.random() - .5) * J * 2, -1, 1); S.ctl.y = j(o.y); S.ctl.x = j(o.x); if (abs(S.ctl.y) < .05) S.ctl.y = 0; if (abs(S.ctl.x) < .05) S.ctl.x = 0; },
    bank(b, k) { const e = b - S.bank, f = S.type == 'ftr'; return abs(e) < (f ? S.agl < 900 ? 1 : 3 : 2) ? 0 : clamp(e * (k || (f ? .012 : .03)) + Math.sign(e) * (f ? .13 : .12) - S.p * (f ? .12 : 1), -.7, .7); },
    gam(g, b = 0) { const gm = Math.asin(clamp(S.vsNow / 60 / Sim.FT / Math.max(30, S._V), -1, 1)) * 57.3, e = g - gm; const f = S.type == 'ftr'; this.set(abs(e) < (f ? .5 : .35) ? 0 : clamp(e * (f ? .05 : .13) - S.qq * (f ? 1.8 : 0) + Math.sign(e) * .06, -.6, .6), this.bank(b)); },
    pit(p, b = 0) { const e = p - S.pitch; this.set(abs(e) < .7 ? 0 : clamp(e * .07 + Math.sign(e) * .08 - S.qq * 2, -.7, .7), this.bank(b)); },
    alt(a, b = 0, m = 5) { this.gam(clamp((a - S.alt) * .006 - S.vs * .0006, -m, m), b); }, hdg(h, m = 25) { return clamp(-ang(S.hdg, h) * 1.2, -m, m); }, line() { return this.hdg(clamp(-S.e * .05, -20, 20), 15); }
  };
}
const thr = (S, t, r = .04) => { if (S.shadow) r = 1; S.athr = 0; S.ctl.thr += clamp(t - S.ctl.thr, -r, r); }, rud = S => { S.ctl.rud = clamp(-(S.e * .02 + S.ve * .1 + ang(S.hdg, 0) * .1), -1, 1); }, spd = (S, v) => { const a = S.ias - (S._l ?? S.ias); S._l = S.ias; S._a = (S._a || 0) * .9 + a * .1; thr(S, clamp((S._t = clamp((S._t ?? S.ctl.thr) + (v - S.ias) * .0004 - S._a * .06, 0, 1)) + (v - S.ias) * .01, 0, .88)); };
const F = {
  jfeel(S, i, P, r) { [() => S.bank > -22 ? P.set(0, -.5) : P.set(0, 0), () => P.set(0, P.bank(0)), () => S.pitch < 7 ? P.set(.5, 0) : P.set(0, 0), () => P.gam(0), () => { thr(S, 0); P.gam(0); }, () => { thr(S, 1, .1); P.gam(0); }, () => { thr(S, .25); S.ctl.spoil = 1; P.gam(0); }, () => { S.ctl.spoil = 0; P.gam(0); }][i]?.(); },
  jto(S, i, P, r) { if (i < 5) thr(S, 1); if (S.ground) { rud(S); P.set(S.ias > 130 ? .45 : 0, 0); return; } if (i >= 2) P.pit(S.agl > 1500 ? 8 : 15); if (i >= 3) S.ctl.gear = 0; if (i == 5 && r.c.t > 1) { S.ctl.flap = 0; thr(S, .8); } if (i == 6) { thr(S, .8); P.pit(S.ias > 235 ? 12 : 9); } },
  jv1(S, i, P, r) { if (i == 0) rud(S); if (i == 1) { rud(S); if (r.c.t > 1) { thr(S, 0, .1); S.ctl.brake = 1; S.ctl.rev = 1; } } if (i == 2 && r.c.t > 2) { S.ctl.rev = 0; S.ctl.brake = 0; r.tap(); } if (i == 3) { S.ctl.brake = 0; rud(S); } if (i == 4) { if (S.ground) { rud(S); P.set(S.ias > 131 ? .4 : 0, 0); } else { S.ctl.rud = .6; P.pit(11); } } if (i > 4) { S.ctl.gear = 0; S.ctl.rud = clamp(S.ctl.rud + S.beta * .004, 0, 1); P.pit(S.ias < 140 ? 9 : 12, clamp(-ang(S.hdg, 0) * .8, -10, 10)); } },
  jap(S, i, P, r) { const a = S.ap, k = r.k % 40 == 0; if (i < 4) P.set(0, 0); if (i == 0) a.on = true; if (i == 1 && k && a.hdg != 90) a.hdg += 10; if (i == 2 && k && a.alt < 7000) a.alt += 1000; if (i == 3 && k && a.spd > 210) { a.spd -= 10; S.athr = a.spd; } if (i == 4) { a.on = false; P.set(0, S.bank > -24 ? -.5 : 0); } if (i == 5) { if (abs(S.bank) > 8 && !a.on) P.set(0, P.bank(0)); else { P.set(0, 0); a.on = true; a.hdg = Math.round(S.hdg / 10) * 10; } } },
  jland(S, i, P, r) { S.fin = 1; const g = slope(S); if (i < 4) P.gam(clamp(-3 + (3 - g) * 2.2, -5, -1), P.line()); if (i == 0 && r.c.t > 1) S.ctl.gear = 1; if (i == 1 && r.k % 200 == 0 && S.ias < 170) S.ctl.flap = Math.min(4, S.ctl.flap + 1); if (i == 4) { thr(S, 0, .05); P.gam(clamp(-S.agl * .06 - .5, -3, -.4), clamp(P.line(), -3, 3)); } if (i == 5) { P.set(0, 0); rud(S); thr(S, 0); S.ctl.rev = 1; S.ctl.brake = 1; } },
  jtcas(S, i, P, r) { if (i == 2 && r.c.t > 1.5 || i == 3) P.gam(4); if (i == 4) { P.alt(12000); } },
  jdep(S, i, P, r) { if (i == 1) { if (r.c.t > 2) r.pick(0); if (r.c.t > 5) r.pick(1); } if (i == 2 || i == 3) { S.ap.on = false; thr(S, 0); S.ctl.spoil = 1; P.gam(S.ias > 318 || S.mach > .79 ? -6.5 : -9); } if (i == 4) { S.ctl.spoil = S.alt < 11000 ? 0 : 1; P.alt(10050, 0, S.alt > 12000 ? 9 : 4); if (S.alt < 11000) thr(S, .3); } },
  ffeel(S, i, P, r) { [() => S.bank > -48 ? P.set(0, -.45) : S.bank < -72 ? P.set(0, .3) : P.set(0, 0), () => P.set(0, P.bank(0)), () => P.set(0, .9), () => P.gam(0), () => { thr(S, 1); P.gam(0); }, () => { thr(S, 0); S.ctl.spoil = 1; P.gam(0); }, () => { thr(S, .55); S.ctl.spoil = 0; P.gam(0); }][i]?.(); },
  fto(S, i, P, r) { if (i < 5) thr(S, 1); if (S.ground) { rud(S); P.set(S.ias > 144 && S.pitch < 9 ? .4 : 0, 0); return; } S.ctl.gear = 0; if (i < 4) P.gam(3); if (i == 4) P.pit(50); if (i == 5) { if (S.alt < 9000) P.pit(48); else { thr(S, .6); P.gam(0); } } },
  fg(S, i, P, r) { const T = (b, g) => { P.g = clamp((P.g ?? .3) + (g - S.nz) * .004, .1, .9); P.set(abs(S.bank - b) < 25 ? P.g : 0, P.bank(b)); }; if (i == 0) T(-74, 4); if (i == 1 || i == 3) { P.gam(0); thr(S, .8); P.g = .4; } if (i == 2) { thr(S, 1); T(-81, 6.3); } },
  floop(S, i, P, r) { thr(S, i == 0 || i == 1 ? 1 : .5); const g = i == 0 ? 5 : i == 1 ? 4 : i == 2 ? 3.8 : 5.2; if (i < 4) { P.g = clamp((P.g ?? .45) + (g - S.nz) * .005, .1, .95); P.set(P.g, 0); } else P.gam(0); },
  fjoin(S, i, P, r) { const d = S.dist || 1700, want = i == 0 ? 45 : i == 1 ? 28 : i == 2 ? 9 : clamp((d - 120) * .1, -8, 8), e = want - (S.cl ?? 10); thr(S, clamp((P.t = clamp((P.t ?? .5) + e * .0009, .05, .85)) + e * .02, 0, .88)); S.ctl.spoil = e < -12 ? 1 : 0; P.gam(clamp((S.tr.h - S.h) * .03, -4, 4), P.hdg(clamp(-(S.e) * .15, -20, 20))); },
  fland(S, i, P, r) {
    if (i == 0) { spd(S, 300); P.alt(1500, P.line()); } if (i == 1) { thr(S, .3); const d = ang(S.hdg, 180); if (d > 25 || d < -60) { P.g = clamp((P.g ?? .35) + (((1550 - S.alt) * .8 - S.vs) * .000012), .1, .7); P.set(P.g, P.bank(-65)); } else P.alt(1500, P.hdg(180, 40)); }
    if (i == 2) { if (S.ias < 295) S.ctl.gear = 1; S.ctl.spoil = S.ias > 225 ? 1 : 0; spd(S, 195); P.alt(1500, P.hdg(180)); } if (i == 3) { S.ctl.spoil = 0; const g = S.alpha; spd(S, 172); const x = S.e; P.gam(clamp(-(S.agl - clamp((400 - S.n) * .172, 450, 1500)) * .012, -6, 0), abs(ang(S.hdg, 0)) < 40 ? P.hdg(clamp(-x * .06, -25, 25), 30) : -38); }
    if (i == 4) { const g = slope(S); thr(S, clamp((P.t2 = clamp((P.t2 ?? .3) + (S.alpha - 11) * .0012, .05, .8)) + (S.alpha - 11) * .05, 0, .85)); P.gam(clamp(-3 + (3 - g) * 2, -5.5, -1), P.hdg(clamp(-S.e * .11 - S.ve * .5, -22, 22), 24)); } if (i == 5) { thr(S, S.agl > 9 ? .18 : 0, .03); P.gam(clamp(-S.agl * .05 - .3, -2.6, -.3), clamp(P.hdg(clamp(-S.e * .08, -12, 12), 12), -8, 8)); }
    if (i == 6) { thr(S, 0); rud(S); P.set(S.pitch < 10 ? .5 : 0, 0); } if (i == 7) { P.set(0, 0); rud(S); S.ctl.brake = 1; }
  },
  fej(S, i, P, r) { if (i == 0) P.gam(0); if (i > 0) { const e = S.ias - 212; const g = i == 1 && S.ias > 260 ? 14 : clamp(-5 + e * .12, -12, 6); P.gam(g, i == 3 && abs(ang(S.hdg, r.c.m.hd)) < 52 ? 32 : 0); } if (r.st?.btns && r.k % 70 == 0) r.press(r.btn.size); }
};
    return { pilot, F };
  })();
  // S 可以是真飞机（示范），也可以是影子（只算建议）
  function make(id, ty, S) { const m = ty == 'c172' ? small : big, P = m.pilot(S); return (i, r) => { m.F[id](S, i, P, r); if (r.st?.tap && r.c.t > 3) r.tap(); if (r.st?.pick && r.c.t > 2.5) r.pick(r.st.pick.findIndex(p => !p[1])); if (r.st?.btns && r.c.t > 1.5 + r.btn.size) r.press(r.btn.size); }; }
  // 配平该点哪边：拖着杆就顺着杆的方向，松手了就看升降
  // 自动驾驶面板该点什么：返回 [哪一项, +1 或 -1]
  function apNext(S, s) { const w = k => s.need.find(q => q.k == k), p = S.ap; if (!p) return null; const a = w('ap'); if (a && !a.met(S)) return !p.on && w('bank') && abs(S.bank) > 12 ? null : ['on', a.eq ? 1 : -1]; for (const [k, f, v] of [['aph', 'hdg', p.hdg], ['apl', 'alt', p.alt], ['aps', 'spd', S.athr > 0 ? S.athr : p.spd]]) { const q = w(k); if (q && v !== q.eq) return [f, f == 'hdg' ? (ang(q.eq, v) > 0 ? 1 : -1) : Math.sign(q.eq - v)]; } return null; }
  root.Coach = { trimDir, apNext, make, shake: v => { J = v; } };
})(typeof window === 'undefined' ? globalThis : window);
