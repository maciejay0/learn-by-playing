// 客机和战斗机的飞行模型。两种都是电传：杆给出的是“我想要多少”，电脑负责动舵面。
// 客机近似 A320（62 吨、双发），战斗机近似 F-16（10.5 吨、单发带加力）。
(function (root) {
  const { clamp, lerp, mat, fromEuler, derive, ground, RWY, D, KT, FT } = root.Sim, G = 9.81;
  const TY = {
    jet: {
      m: 62000, S: 122.6, b: 34.1, c: 4.29, Ix: 1.3e6, Iy: 3.2e6, Iz: 4.3e6, cg: 3.35, cl0: .2, cla: 5.5, fcl: [0, .38, .62, .75, 1], fcd: [0, .008, .022, .035, .065], amax: [.236, .29, .29, .29, .29], cd0: .02, k: .042, gcd: .018, scd: .04,
      T0: 236000, Vfe: [350, 215, 200, 185, 177], Vmo: 350, Mmo: .82, Vle: 280, Vlo: 250, gearT: 8, flapN: ['0', '1', '2', '3', '全'], man: [250, 190, 160, 145, 135],
      gx: [11, -1.7], gy: 3.8, gz: 3.6, kn: 3.4e5, km: 1.05e6, cn: 5.5e4, cm: 1.7e5, tail: 12.6, hard: 900, vr: 130, v1: 125, v2: 135
    },
    ftr: {
      m: 10500, S: 27.87, b: 9.6, c: 3.45, Ix: 13000, Iy: 75000, Iz: 86000, cg: 1.95, cl0: .05, cla: 3.9, fcl: [0], fcd: [0], amax: [.44], cd0: .0175, k: .117, gcd: .025, scd: .05,
      T0: 76000, Tab: 129000, Vfe: [800], Vmo: 800, Mmo: 2, Vle: 300, Vlo: 300, gearT: 5, flapN: ['自动'], man: [300],
      gx: [3.4, -.55], gy: 1.2, gz: 2.05, kn: 1.5e5, km: 5e5, cn: 1.6e4, cm: 4.4e4, tail: 15.5, hard: 1100, vr: 145, v1: 120, v2: 160
    }
  };
  const flapV = (A, S, t) => { const f = S.flap * (t.length - 1), i = Math.min(t.length - 1, Math.floor(f)); return lerp(t[i], t[Math.min(t.length - 1, i + 1)], f - i); };
  const vmax = S => { const T = TY[S.type]; let v = Math.min(T.Vmo, T.Mmo / Math.max(.05, S.mach) * Math.max(60, S.ias)); if (S.ctl.flap) v = Math.min(v, T.Vfe[S.ctl.flap]); if (S.gear > 0.01) v = Math.min(v, T.Vle); return v; };
  const vmin = S => { const T = TY[S.type], am = flapV(T, S, T.amax), cl = T.cl0 + T.cla * am + flapV(T, S, T.fcl) + (T.fcl.length < 2 ? .2 * S.gear : 0); return Math.sqrt(2 * T.m * G / (1.225 * T.S * cl)) * KT; };

  function place(S, o, setField) {
    const T = TY[o.type], k = Object.assign({ n: 0, e: 0, alt: 0, kt: 0, hdg: 0, flap: 0, thr: 0, gamma: 0, gear: 0, spoil: 0 }, o), blank = root.Sim.create();
    setField(o.type); Object.assign(S, blank, { wind: S.wind, assist: S.assist, fail: { engine: false, pitot: false, side: 0 }, type: o.type, cg: T.cg, _q: 0 });
    S.n = k.n; S.e = k.e; S.ctl.flap = k.flap; S.flap = T.fcl.length > 1 ? k.flap / (T.fcl.length - 1) : 0; S.ctl.thr = S.pw = S.pwL = S.pwR = k.thr; S.ctl.gear = S.gear = k.gear || !k.alt ? 1 : 0; S.ctl.spoil = S.spoil = k.spoil;
    const ps = k.hdg / D; let V = 0;
    if (!k.alt) { S.h = ground(k.n, k.e) + T.cg; S.q = fromEuler(0, 0, ps); S.ground = true; V = k.kt / KT; S.vn = V * Math.cos(ps); S.ve = V * Math.sin(ps); if (V) S._V = V; }
    else {
      S.h = k.alt / FT + T.cg; const rho = 1.225 * Math.exp(-S.h / 9500); V = k.kt / KT * Math.sqrt(1.225 / rho); const g = k.gamma / D, cl = T.m * G * Math.cos(g) / (.5 * rho * V * V * T.S), a = (cl - T.cl0 - flapV(T, S, T.fcl) - (o.type == 'ftr' ? .2 * S.gear : 0)) / T.cla;
      S.q = fromEuler((k.bank || 0) / D, a + g, ps); S.airT = 10; S.vn = V * Math.cos(g) * Math.cos(ps) + S.wind.n; S.ve = V * Math.cos(g) * Math.sin(ps) + S.wind.e; S.vd = -V * Math.sin(g); S.gmRef = g; S.alpha = a * D;
    }
    S._V = V; S._rho = 1.225 * Math.exp(-S.h / 9500); derive(S, 0, true); S.phRef = (k.bank || 0) / D; return S;
  }

  // 自动驾驶和自动推力：算出想要的航迹角和坡度
  function auto(S, T, dt) {
    const c = S.ctl;
    if (S.athr) {
      const tg = S.athr === 'M' ? T.man[c.flap] : S.athr, er = tg - S.ias, ac = (S.ias - (S._pi ?? S.ias)) / dt; S._pi = S.ias; S._ac = (S._ac || 0) + (ac - (S._ac || 0)) * Math.min(1, dt / .5);
      S._ti = clamp((S._ti ?? c.thr) + clamp(er * .006 - S._ac * .035, -.12, .12) * dt, 0, 1); c.thr = clamp(S._ti + clamp(er * .018 - S._ac * .09, -.35, .35), 0, .97);
    } else { S._ti = c.thr; S._pi = S.ias; }
    const a = S.ap; if (!a?.on) return null; const V = Math.max(60, S._V);
    let vs, hd = a.hdg, bl = 25;
    if (a.app && S.n < RWY.papi) {
      const x = S.e, dist = RWY.papi - S.n, vx = S.ve; hd = clamp(-x * .035 - vx * .45, -30, 30); if (Math.abs(((S.hdg + 540) % 360) - 180) > 95) hd = a.hdg;
      const er = (S.h - S.cg) - Math.tan(3 / D) * dist; if (er > -25 && Math.abs(x) < 400) a.gs = 1; vs = a.gs ? -Math.tan(3 / D) * S.gs / KT - er * .14 : clamp((a.alt - S.alt) / FT * .12, -7, 9);
    } else { a.gs = 0; vs = clamp((a.alt - S.alt) / FT * .1, S.alt > 12000 ? -12 : -9, 10); if (S.ctl.thr > .9 && S.ias < (S.athr === 'M' ? T.man[c.flap] : S.athr || 200) - 12) vs = Math.min(vs, 3); }
    const dh = ((hd - S.hdg + 540) % 360) - 180; return { g: Math.asin(clamp(vs / V, -.2, .25)), b: clamp(dh * 1.1, -bl, bl) / D };
  }

  function sub(S, dt) {
    const T = TY[S.type], ft = S.type == 'ftr', c = S.ctl, R = mat(S.q), rho = 1.225 * Math.exp(-S.h / 9500);
    const g = S.wind.gust; if (g) { S.gx += (-S.gx * .8 + (Math.random() - .5) * 26 * g) * dt; S.gy += (-S.gy * .8 + (Math.random() - .5) * 26 * g) * dt; }
    const an = S.vn - S.wind.n - S.gx, ae = S.ve - S.wind.e - S.gy, ad = S.vd + S.gx * .4;
    const u = R[0] * an + R[3] * ae + R[6] * ad, v = R[1] * an + R[4] * ae + R[7] * ad, w = R[2] * an + R[5] * ae + R[8] * ad;
    const V = Math.hypot(u, v, w), Vs = Math.max(V, 15), al = V > 4 ? Math.atan2(w, Math.max(u, .5)) : 0, be = V > 4 ? Math.asin(clamp(v / V, -1, 1)) : 0, Q = .5 * rho * V * V, QS = Q * T.S;
    const th = Math.asin(clamp(-R[6], -1, 1)), ph = Math.atan2(R[7], R[8]), M = S.mach;
    const ex = (z, e) => Math.sign(z) * Math.pow(Math.abs(z), e), air = !S.ground && S.airT > .5;
    if (air) c.rev = 0; const AP = auto(S, T, dt);
    // 部件随时间动作
    S.gear += clamp(c.gear - S.gear, -dt / T.gearT, dt / T.gearT); S.flap += clamp((T.fcl.length > 1 ? c.flap / (T.fcl.length - 1) : 0) - S.flap, -dt / 12, dt / 12);
    const gsp = S.ground && c.thr < .1 && V > 12 && S._land; S.spoil += clamp((gsp ? 1.6 : c.spoil) - S.spoil, -dt * 1.2, dt * 1.6);
    // 发动机：低转速时加速特别慢
    const cmd = c.rev && S.ground ? .7 : c.thr, sp = (p, dead) => { const t = dead ? 0 : Math.max(.03, cmd); return p + (t - p) * Math.min(1, dt * (dead ? .5 : ft ? .7 + p : t > p ? .1 + .42 * p : .5)); };
    const fl = S.fail.engine ? 3 : S.fail.side || 0; S.pwL = sp(S.pwL, fl & 1); S.pwR = sp(S.pwR, fl & 2); S.pw = ft ? S.pwL : (S.pwL + S.pwR) / 2;
    const lap = Math.pow(rho / 1.225, .75), dry = p => { const m = ft ? p / .9 : p; return ft ? T.T0 * Math.min(1, m) * lap * (1 - .15 * M) : T.T0 / 2 * p * lap * (1 - .55 * Math.min(M, .85)); };
    let TL, TR; if (ft) { S.ab = clamp((S.pwL - .91) / .07, 0, 1) * (c.thr > .91 ? 1 : 0); TL = dry(S.pwL) + S.ab * (T.Tab - T.T0) * lap * (1 + .55 * M); TR = 0; } else { TL = dry(S.pwL); TR = dry(S.pwR); if (c.rev && S.ground) { TL *= -.42; TR *= -.42; } }
    const nEng = ft ? 0 : (TL - TR) * 5.75;
    // 升阻力
    const fcl = flapV(T, S, T.fcl) + (ft ? .2 * S.gear : 0), am = flapV(T, S, T.amax), st = 1 / (1 + Math.exp(-(al - am - .035) * 60)), lin = T.cl0 + T.cla * al + fcl;
    let CL = lerp(lin, .55 * (T.cl0 + T.cla * am + fcl), st) - S.spoil * (ft ? .02 : S.ground ? .55 : .12); CL = Math.max(CL, -1); const hb = Math.max(.08, (S.agl / FT + 2) / T.b), ge = (16 * hb) ** 2 / (1 + (16 * hb) ** 2);
    const mw = ft ? .026 * clamp((M - .88) / .2, 0, 1) - .008 * clamp((M - 1.1) / .5, 0, 1) : .12 * Math.max(0, M - .77) ** 1.5 * 6;
    const CD = T.cd0 + T.k * CL * CL * ge + flapV(T, S, T.fcd) + T.gcd * S.gear + T.scd * S.spoil + mw + (ft ? .9 * Math.max(0, al - .26) ** 2 : 0) + st * .15 + .5 * be * be + (fl ? .006 : 0), CY = -.7 * be;
    const ca = Math.cos(al), sa = Math.sin(al), Lf = QS * CL, Dg = QS * CD; let X = Lf * sa - Dg * ca + TL + TR, Y = QS * CY, Z = -Lf * ca - Dg * sa; S.nz = -Z / T.m / G; S.f4 = [Lf, Dg, TL + TR, T.m * G]; S.as = (am + .035) * D;
    // 飞行控制律：杆 → 想要的角速度
    const gm = Math.asin(clamp(-S.vd / Math.max(20, Math.hypot(S.vn, S.ve, S.vd)), -1, 1)), y = c.y, x = c.x, out = S.gloc > 0, kq = ft ? 5 : 2.2; let qc, pc;
    if (air) {
      const free = Math.abs(y) < .05 || AP || out, n1 = Math.cos(th) * Math.cos(ph);
      if (!ft) {
        const lim = S.flap > .05 ? 2 : 2.5; let nz;
        if (free) { if (S.gmRef == null) S.gmRef = gm + S.qq * .4; const gr = AP ? AP.g : S.gmRef; qc = clamp((gr - gm) * .75, -.07, .07) * 1 + clamp(G / Vs * Math.cos(gm) * (1 / Math.max(.84, Math.cos(ph)) - Math.cos(ph)), 0, .1) * Math.sign(1); }
        else { S.gmRef = null; nz = y > 0 ? y * (lim - 1) * .8 : y * .75; qc = G / Vs * nz + G / Vs * (1 / Math.max(.84, Math.cos(ph)) - Math.cos(ph)); }
        const bl = Math.abs(x) < .05 || AP ? 33 / D : 66 / D;
        if (AP) pc = clamp((AP.b - ph) * .7, -.12, .12); else if (Math.abs(x) < .05) { const rf = clamp(S.phRef, -bl, bl); pc = clamp((rf - ph) * .9, -.2, .2); if (Math.abs(S.phRef) < .06) S.phRef = 0; }
        else { pc = ex(x, 1.3) * .26; if (ph * x > 0 && Math.abs(ph) > bl - .1) pc *= clamp((bl - Math.abs(ph)) / .1, -.5, 1); S.phRef = ph + S.p * .5; }
      } else {
        if (free) { const lv = Math.abs(ph) < .16 && Math.abs(gm) < .2; if (lv) { if (S.gmRef == null) S.gmRef = Math.abs(gm) < .03 ? 0 : gm; qc = clamp((S.gmRef - gm) * 1.2, -.1, .1) + G / Vs * (n1 - Math.cos(th) * Math.cos(ph)); } else { S.gmRef = null; qc = 0; } }
        else { S.gmRef = null; qc = G / Vs * (y > 0 ? ex(y, 1.5) * 8 : -ex(-y, 1.4) * 2.4) + (y > 0 ? .05 * y * clamp(200 / Vs - .6, 0, 1) : 0); if (S.nz > 9) qc = Math.min(qc, G / Vs * (9.2 - S.nz) * 3); }
        pc = Math.abs(x) < .05 || out ? (Math.abs(ph) < .09 ? -ph * 1.5 : 0) : ex(x, 1.7) * 3.4 * clamp(Vs / 130, .35, 1); if (al > .3) pc *= .45;
      }
      if (S._land && S.agl < 12 && c.thr < .3) qc = Math.min(qc, ((ft ? 12.3 : 10.8) / D - th) * 2); // 接地后弹起来也别把机头拉太高
      const up = (am - al) * 1.6 + G / Vs * .2; if (qc > up) qc = up; if (al < -.12) qc = Math.max(qc, (-.12 - al) * 2);
    } else { qc = y > 0 ? y * (ft ? .16 : .075) : y * .04; if (y > 0) qc = Math.min(qc, ((ft ? 12.3 : 10.8) / D - th) * 1.6); pc = clamp(-ph * 1.5, -.3, .3) + x * .15; S.gmRef = null; S.phRef = 0; }
    const cap = Q * T.S, lM = clamp(T.Ix * (pc - S.p) * (ft ? 9 : 3.2), -cap * T.b * (ft ? .06 : .045), cap * T.b * (ft ? .06 : .045));
    let mM = clamp(T.Iy * (qc - S.qq) * kq, -cap * T.c * 1.1, cap * T.c * 1.1); if (!air && Math.abs(y) < .05) mM = clamp(-T.Iy * S.qq * .8, -cap * T.c, cap * T.c); if (!air && y > .05) mM = Math.min(mM + T.m * G * -T.gx[1] * clamp(y * 2, 0, 1) * clamp(((ft ? 12.3 : 10.8) / D - th) * 14, 0, 1) * clamp((S.ias / T.vr) ** 2 * .95 - .1, 0, 1), cap * T.c * 1.4);
    let rud = ex(c.rud, 1.3); if (S.assist.rudder) { if (air) rud += clamp(-nEng / Math.max(1e4, cap * T.b * .115) + 3 * be, -.95, .95); else { const ps = Math.atan2(R[3], R[0]); if (Math.abs(c.rud) > .05 || S.hdRef == null) S.hdRef = ps + S.r * .5; else rud += clamp(4 * Math.atan2(Math.sin(S.hdRef - ps), Math.cos(S.hdRef - ps)) - 3 * S.r, -.8, .8); } } if (air) S.hdRef = null; rud = clamp(rud, -1, 1);
    const rc = air ? G / Vs * Math.sin(ph) * Math.cos(th) : 0; // 协调转弯需要的偏航角速度
    let l = lM, m = mM, nn = cap * T.b * ((ft ? .2 : .13) * be + .115 * rud) - cap * T.b * T.b / (2 * Vs) * .35 * (S.r - rc) * (ft ? 2.2 : 1) + nEng; nn -= clamp(T.Iz * (S.r - rc) * (ft ? 2 : 1.1), -cap * T.b * .05, cap * T.b * .05); // 偏航阻尼器
    S.sf = [clamp(lM / Math.max(1, cap * T.b * .02), -1, 1), clamp(y || S.qq * 4, -1, 1), rud];
    // 起落架
    let Fn = 0, Fe = 0, Fd = 0, cnt = 0, mains = 0; const gh = ground(S.n, S.e), paved = Math.abs(S.e) < RWY.half + 3 && S.n > -90 && S.n < RWY.len + 90;
    if (S.gear > .95 && S.h - gh < T.gz + 6) {
      const gs = Math.hypot(S.vn, S.ve);
      for (let i = 0; i < 3; i++) {
        const X0 = i ? T.gx[1] : T.gx[0], Y0 = i ? (i == 1 ? -T.gy : T.gy) : 0, Z0 = T.gz, rn = R[0] * X0 + R[1] * Y0 + R[2] * Z0, re = R[3] * X0 + R[4] * Y0 + R[5] * Z0, rd = R[6] * X0 + R[7] * Y0 + R[8] * Z0, pen = gh - (S.h - rd); if (pen <= 0) continue; cnt++; if (i) mains++;
        const wx = S.qq * Z0 - S.r * Y0, wy = S.r * X0 - S.p * Z0, wz = S.p * Y0 - S.qq * X0, pvn = S.vn + R[0] * wx + R[1] * wy + R[2] * wz, pve = S.ve + R[3] * wx + R[4] * wy + R[5] * wz, pvd = S.vd + R[6] * wx + R[7] * wy + R[8] * wz;
        const N = Math.max(0, (i ? T.km : T.kn) * pen + (i ? T.cm : T.cn) * pvd), sr = i ? 0 : rud * .3 / (1 + gs / 7), hd = Math.atan2(R[3], R[0]) + sr, cn = Math.cos(hd), sn = Math.sin(hd), vl = pvn * cn + pve * sn, vt = -pvn * sn + pve * cn;
        const mu = (paved ? .015 : .09) + (i ? .36 * c.brake : 0), f1 = -N * mu * clamp(vl / .3, -1, 1), f2 = -N * (paved ? .7 : .45) * clamp(vt / (.3 + .05 * gs), -1, 1), pn = f1 * cn - f2 * sn, pe = f1 * sn + f2 * cn;
        Fn += pn; Fe += pe; Fd -= N; const bx = R[0] * pn + R[3] * pe - R[6] * N, by = R[1] * pn + R[4] * pe - R[7] * N, bz = R[2] * pn + R[5] * pe - R[8] * N; l += Y0 * bz - Z0 * by; m += Z0 * bx - X0 * bz; nn += X0 * by - Y0 * bx;
      }
    }
    if (cnt && !S.contacts && S.airT > 1) {
      const t = { fpm: Math.round(S.vd * FT * 60), pitch: th * D, bank: ph * D, n: S.n, e: S.e, kt: S.ias, paved, crab: 0, aoa: al * D }; S.tdList.push(t); if (!S.td) S.td = t; S._land = true;
      if (t.fpm > T.hard) S.crash = 'hard'; else if (Math.abs(t.bank) > (ft ? 16 : 9)) S.crash = 'wing'; else if (t.pitch < -3 && t.fpm > 300) S.crash = 'nose'; else if (gh > 5) S.crash = 'hill'; else if (!paved && !ft) S.crash = 'grass';
    }
    if (cnt && S._V > 20 && th * D > T.tail) S.crash = S.crash || 'tail'; S.contacts = cnt; S.ground = cnt > 0; S.airT = cnt ? 0 : S.airT + dt; if (S.ground && c.thr > .5) S._land = false;
    if (S.h < gh + (S.gear > .95 ? 1 : T.cg * .55)) S.crash = S.crash || (gh > 5 ? 'hill' : S.gear > .95 ? 'nose' : 'belly'); if (cnt && gh > 5) S.crash = S.crash || 'hill';
    if (cnt) { S.gx *= .9; }
    // 积分
    S.vn += (R[0] * X + R[1] * Y + R[2] * Z + Fn) / T.m * dt; S.ve += (R[3] * X + R[4] * Y + R[5] * Z + Fe) / T.m * dt; S.vd += ((R[6] * X + R[7] * Y + R[8] * Z + Fd) / T.m + G) * dt; S.n += S.vn * dt; S.e += S.ve * dt; S.h -= S.vd * dt;
    S.p += l / T.Ix * dt; S.qq += m / T.Iy * dt; S.r += nn / T.Iz * dt; const [a, b, d, e] = S.q, h = dt / 2, q2 = [a + h * (-b * S.p - d * S.qq - e * S.r), b + h * (a * S.p + d * S.r - e * S.qq), d + h * (a * S.qq - b * S.r + e * S.p), e + h * (a * S.r + b * S.qq - d * S.p)], kk = 1 / Math.hypot(...q2); S.q = q2.map(z => z * kk);
    S._V = V; S._rho = rho; S.alpha = al * D; S.beta = be * D; S.stall = st; S.horn = air && al > am - .02 && !ft; S.ball += (Y / T.m / G - S.ball) * Math.min(1, dt * 5);
    // 过载对人的影响：越大越快，超过承受量就看不见，再久就昏过去
    if (ft) { const n = S.nz; S.gl = clamp(S.gl + (n > 5.2 ? (n - 5.2) * .055 : -.3) * dt, 0, 1.25); if (S.gl >= 1.2 && !(S.gloc > 0)) S.gloc = 9; if (S.gloc > 0) { S.gloc -= dt; if (S.gloc <= 0) S.gl = .5; } }
  }
  root.Jets = { TY, place, sub, vmax, vmin };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Jets;
