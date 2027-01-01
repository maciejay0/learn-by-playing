// 飞行模型：塞斯纳 172S 近似。单位内部用米、秒、弧度；S.ias / S.alt / S.vs 等显示值用节、英尺、英尺每分钟。
// 坐标：n 向北，e 向东，h 向上。36 号跑道入口在 n=0，长 1500 米，宽 40 米，中线 e=0。
(function (root) {
  const D = 180 / Math.PI, KT = 1.94384, FT = 3.28084, G = 9.81;
  const M = 1111, SW = 16.17, B = 10.91, C = 1.49, IX = 1285, IY = 1825, IZ = 2667;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const RWY = { len: 1500, half: 20, papi: 300, flat: 7000, type: 'c172' };
  // 小机场 1500 米；客机和战斗机用 3000 米的大跑道，周围平地也更大
  const FIELD = { c172: { len: 1500, half: 20, papi: 300, flat: 7000 }, jet: { len: 3000, half: 22.5, papi: 400, flat: 17000 } };
  const setField = t => Object.assign(RWY, FIELD[t == 'c172' ? 'c172' : 'jet'], { type: t });

  // 地形：机场周围 7 公里是平地，再往外是山丘
  function noise(x, y) {
    return Math.sin(x * 1.3 + 1.7 * Math.sin(y * .9)) * .5 + Math.sin(y * 1.7 + x * .6 + 2) * .3 + Math.sin(x * 3.1 - y * 2.3) * .2;
  }
  function ground(n, e) {
    const d = Math.hypot(n - 750, e), k = clamp((d - RWY.flat) / 6000, 0, 1);
    return k * k * (3 - 2 * k) * Math.max(0, 230 + 300 * noise(n / 2600, e / 2600));
  }

  // 空速表在低速时会少报：把校正空速换成表上的读数
  const casToIas = c => Math.max(0, c - Math.max(0, 68 - c) * .35);

  const FL = [0, 1 / 3, 2 / 3, 1]; // 襟翼 0 10 20 30
  const flapCL = f => .78 * Math.pow(f, .85), flapCD = f => .012 * f + .055 * f * f;

  function create() {
    return {
      n: 0, e: 0, h: 0, vn: 0, ve: 0, vd: 0, q: [1, 0, 0, 0], p: 0, qq: 0, r: 0,
      ctl: { x: 0, y: 0, rud: 0, thr: 0, brake: 0, flap: 0, gear: 1, spoil: 0, rev: 0 }, trim: 0, flap: 0, pw: 0,
      assist: { trim: true, rudder: true }, fail: { engine: false, pitot: false },
      wind: { n: 0, e: 0, gust: 0 }, t: 0, ground: false, slip: false, beRef: 0, contacts: 0, airT: 0, crash: null, td: null, tdList: [], _dp: 1, hdRef: null, psRef: null, _V: 0, _rho: 1.225, sf: [0, 0, 0],
      thRef: 0, phRef: 0, drop: 1, ias: 0, alt: 0, vs: 0, hdg: 0, pitch: 0, bank: 0, agl: 0, ball: 0, turn: 0, rpm: 0, horn: false, stall: 0, alpha: 0, pitotP: 0, gx: 0, gy: 0, nz: 1,
      type: 'c172', cg: 1.29, gear: 1, spoil: 0, pwL: 0, pwR: 0, mach: 0, gl: 0, ap: null, athr: 0, gmRef: null, ab: 0
    };
  }
  function fromEuler(ph, th, ps) {
    const a = Math.cos(ph / 2), b = Math.sin(ph / 2), c = Math.cos(th / 2), d = Math.sin(th / 2), f = Math.cos(ps / 2), g = Math.sin(ps / 2);
    return [a * c * f + b * d * g, b * c * f - a * d * g, a * d * f + b * c * g, a * c * g - b * d * f];
  }
  function mat(q) {
    const [w, x, y, z] = q;
    return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y),
      2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x),
      2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  }
  // ice 是结冰程度 0 到 1：升力变小，失速迎角提前
  function clAt(a, f, ice = 0) {
    const lin = (.31 + 5.143 * a + flapCL(f)) * (1 - .1 * ice), as = .275 - .03 * f - .075 * ice, s = 1 / (1 + Math.exp(-(a - as) * 70));
    const post = (.62 + .35 * f) + .9 * Math.max(0, a), neg = 1 / (1 + Math.exp((a + .3) * 40));
    return [lerp(lerp(lin, post, s), -.8, neg), s, as];
  }
  // 按给定速度和高度摆好一架配平过的飞机
  function place(S, o) {
    if (o.type && o.type != 'c172') return root.Jets.place(S, o, setField); setField('c172');
    const k = Object.assign({ n: 0, e: 0, alt: 0, kt: 0, hdg: 0, flap: 0, thr: 0, gamma: 0, trimErr: 0 }, o);
    Object.assign(S, create(), { wind: S.wind, assist: S.assist, fail: { engine: false, pitot: false } });
    S.n = k.n; S.e = k.e; S.ctl.flap = k.flap; S.flap = FL[k.flap]; S.ctl.thr = S.pw = k.thr;
    const ps = k.hdg / D;
    if (!k.kt) { S.h = ground(k.n, k.e) + 1.29; S.q = fromEuler(0, 0, ps); S.ground = true; }
    else {
      S.h = ground(k.n, k.e) + k.alt / FT; if (k.msl) S.h = k.alt / FT;
      let c = k.kt; for (let i = 0; i < 20; i++) c += k.kt - casToIas(c);
      const rho = 1.225 * Math.exp(-S.h / 9500), V = c / KT * Math.sqrt(1.225 / rho), qb = .5 * rho * V * V * SW;
      let a = 0; for (let i = 0; i < 60; i++) a += (M * G * Math.cos(k.gamma / D) / qb - clAt(a, S.flap)[0]) / 8;
      const th = a + k.gamma / D; S.q = fromEuler(0, th, ps); S.airT = 10;
      S.vn = V * Math.cos(k.gamma / D) * Math.cos(ps) + S.wind.n; S.ve = V * Math.cos(k.gamma / D) * Math.sin(ps) + S.wind.e; S.vd = -V * Math.sin(k.gamma / D);
      S.trim = (.015 + .89 * a + .03 * S.flap) / .5 + k.trimErr; S.thRef = th;
    }
    if (k.ctlThr != null) S.ctl.thr = k.ctlThr;
    derive(S, 0, true); return S;
  }

  // 下击暴流：中心 (n, e)、半径 r，四散的水平风在边上最大（a 米每秒），外缘很陡，所以空速会突然跳一下；中间下沉 b 米每秒。返回向北、向东、向下的风
  const N0 = [0, 0, 0];
  function burst(S) { const q = S.ws, x = S.n - q.n, y = S.e - q.e, d2 = (x * x + y * y) / (q.r * q.r), o = q.a / q.r * clamp((1.25 - Math.sqrt(d2)) * 4, 0, 1) * clamp(1.4 - S.agl / 1500, 0, 1); S.head = -x * o; return [x * o, y * o, S.sinkw = q.b * Math.exp(-d2) * clamp(S.agl / 200, 0, 1)]; }
  // 天气：越高越冷，云里又在零度以下就结冰，暖了再化掉
  function weather(S, dt) { const w = S.wx; S.oat = w.t0 - 1.98 * S.alt / 1000; const k = clamp((S.alt - w.base) / 300 + .5, 0, 1); S.mist = k * .9; if (k > .5 && S.oat < 0) S.ice = Math.min(1, S.ice + dt * w.k / 50); else if (S.oat > 0) S.ice = Math.max(0, S.ice - dt / 45); }
  function sub(S, dt) {
    const c = S.ctl, R = mat(S.q), rho = 1.225 * Math.exp(-S.h / 9500);
    // 突风
    const g = S.wind.gust; if (g) { S.gx += (-S.gx * .8 + (Math.random() - .5) * 26 * g) * dt; S.gy += (-S.gy * .8 + (Math.random() - .5) * 26 * g) * dt; }
    const hf = clamp(.55 + S.agl / 1200, .55, 1.3), wb = S.ws ? burst(S) : N0, wn = S.wind.n * hf + S.gx + wb[0], we = S.wind.e * hf + S.gy + wb[1], ice = S.ice || 0, Mi = M * (1 + .12 * ice);
    const an = S.vn - wn, ae = S.ve - we, ad = S.vd + S.gx * .5 - wb[2];
    const u = R[0] * an + R[3] * ae + R[6] * ad, v = R[1] * an + R[4] * ae + R[7] * ad, w = R[2] * an + R[5] * ae + R[8] * ad;
    const V = Math.hypot(u, v, w), Vs = Math.max(V, 8), al = V > 3 ? Math.atan2(w, Math.max(u, .5)) : 0, be = V > 3 ? Math.asin(clamp(v / V, -1, 1)) : 0;
    const Q = .5 * rho * V * V * SW, f = S.flap;
    const th = Math.asin(clamp(-R[6], -1, 1)), ph = Math.atan2(R[7], R[8]);
    // 舵面
    const ex = z => Math.sign(z) * Math.pow(Math.abs(z), 1.45);
    // 速度越快舵面越“重”，同样的杆量打出的角度越小
    let ele = ex(c.y) * .85 * clamp((37 / Vs) ** 2, .45, 1), ail = ex(c.x) * clamp(42 / Vs, .55, 1), rud = ex(c.rud);
    const air = !S.ground && S.airT > .6;
    if (S.assist.trim && air) {
      if (Math.abs(c.y) < .05) {
        if (al > .19) S.thRef -= .12 * dt;
        const er = S.thRef - th; S.trim = clamp(S.trim + er * .9 * dt, -.35, .8); ele += clamp(2.2 * er, -.5, .5) - .55 * S.qq;
      } else { S.thRef = th + S.qq * .25; if (al < .19 || c.y < 0) S.trim = clamp(S.trim + c.y * .13 * dt, -.35, .8); } // 有辅助时，一直拖着就一直抬
      if (Math.abs(c.x) < .05) {
        // 机翼水平时顺便守住航向，省得慢慢偏
        const ps = Math.atan2(R[3], R[0]); let ref = S.phRef;
        if (!ref && S.assist.rudder == 'hold' && S.slip) ref = 0; else if (!ref) { if (S.psRef == null) { if (Math.abs(ph) < .03) S.psRef = ps; } else ref = clamp(1.2 * Math.atan2(Math.sin(S.psRef - ps), Math.cos(S.psRef - ps)), -.06, .06); }
        const er = ref - ph; ail += clamp(1.6 * er, -.6, .6) - .5 * S.p; }
      else { S.psRef = null; S.phRef = ph + S.p * .3; if (Math.abs(S.phRef) < (S.slip ? .015 : .07)) S.phRef = 0; S.phRef = clamp(S.phRef, -.8, .8); }
      if (S.slip) ail += 2.1 * be; // 侧滑时机翼会自己往下风边倒，辅助帮忙顶住
    } else { S.thRef = th; S.phRef = 0; S.psRef = null; }
    if (S.soft && air) ele -= S.soft * Math.atan2(-S.vd, Math.max(20, V)); // 配平课：压住长周期的上下起伏，好看清配平的效果
    ele = clamp(ele, -1, 1); ail = clamp(ail, -1, 1);
    const eng = S.fail.engine ? 0 : c.thr; S.pw += (eng - S.pw) * Math.min(1, dt / .7);
    const tm = Math.max(0, 2700 - 1439 * Math.pow(Math.max(0, u) / 62, 1.5)) * rho / 1.225 * (1 - .1 * ice), T = tm * S.pw;
    const nEng = -190 * S.pw * clamp(1.3 - V / 70, .4, 1.2);
    if (S.assist.rudder) {
      // 侧风着陆用：踩着脚舵时机头跟着走，松开就守住当前的侧滑；升高以后慢慢回到不侧滑
      if (air && S.assist.rudder == 'hold') { if (Math.abs(c.rud) > .05) { S.beRef = clamp(be + S.r * -.25, -.35, .35); S.slip = true; } else if (S.agl > 260) S.beRef *= Math.exp(-dt / 2); if (Math.abs(S.beRef) < .01) { S.beRef = 0; S.slip = false; } const hold = (Math.abs(c.rud) > .05 ? 0 : 2.6 * (be - S.beRef)) - .8 * S.r; rud = rud * .55 + clamp(-nEng / Math.max(500, .0184 * Q * B) + (S.slip ? -3.4 * S.beRef : 0) + hold, -.9, .9); }
      else if (air) rud += clamp(-nEng / Math.max(500, .0184 * Q * B) + 2.6 * be, -.8, .8);
      else { // 地面：松开脚舵时帮忙稳住机头方向
        const ps = Math.atan2(R[3], R[0]);
        if (Math.abs(c.rud) > .05 || S.hdRef == null) S.hdRef = ps + S.r * .4;
        else rud += clamp(2.5 * Math.atan2(Math.sin(S.hdRef - ps), Math.cos(S.hdRef - ps)) - 1.2 * S.r, -.8, .8);
      }
    }
    if (air) S.hdRef = null;
    rud = clamp(rud, -1, 1);
    S.sf = [ail, ele, rud];
    // 气动力
    const [CL0, s, as] = clAt(al, f, ice), qh = S.qq * C / (2 * Vs), ph_ = S.p * B / (2 * Vs), rh = S.r * B / (2 * Vs);
    const CL = CL0 + 3.9 * qh + .1 * ele * .4, hb = Math.max(.1, (S.agl / FT + 1.5) / B), ge = (16 * hb) ** 2 / (1 + (16 * hb) ** 2);
    const wm = S.pw < .12 ? .012 * (1 - S.pw / .12) : 0;
    const CD = .031 + .058 * CL * CL * ge + flapCD(f) + s * .22 + .35 * be * be + wm + .034 * ice;
    const CY = -.45 * be - .04 * rud;
    const ca = Math.cos(al), sa = Math.sin(al), L = Q * CL, Dg = Q * CD;
    let X = L * sa - Dg * ca + T, Y = Q * CY, Z = -L * ca - Dg * sa;
    if (V > 5) { if (s > .35 && !S._st) S.drop = Math.random() < .5 ? -1 : 1; S._st = s > .35; S._dp = s > .35 ? Math.max(0, (S._dp ?? 1) - dt / 1.5) : 1; }
    let l = Q * B * (-.089 * be - .47 * ph_ * (1 - .75 * s) + .1 * rh + .042 * ail * (1 - .5 * s) + .003 * rud + S.drop * .012 * s * S._dp) - 40 * S.pw;
    let m = Q * C * (-.015 - .89 * al - 17 * qh - .03 * f + .5 * (ele + S.trim) - .16 * s);
    let nn = Q * B * (.065 * be - .03 * ph_ - .12 * rh - .004 * ail + .0184 * rud + S.drop * .003 * s * S._dp) + nEng;
    // 起落架
    let Fn = 0, Fe = 0, Fd = 0, cnt = 0;
    const gh = ground(S.n, S.e), paved = Math.abs(S.e) < RWY.half + 2 && S.n > -60 && S.n < RWY.len + 60;
    if (S.h - gh < 4) {
      const gs = Math.hypot(S.vn, S.ve);
      for (let i = 0; i < 3; i++) {
        const x = i ? -.28 : 1.42, y = i ? (i == 1 ? -1.3 : 1.3) : 0, z = 1.35;
        const rn = R[0] * x + R[1] * y + R[2] * z, re = R[3] * x + R[4] * y + R[5] * z, rd = R[6] * x + R[7] * y + R[8] * z;
        const pen = gh - (S.h - rd); if (pen <= 0) continue; cnt++;
        const wx = S.qq * z - S.r * y, wy = S.r * x - S.p * z, wz = S.p * y - S.qq * x;
        const pvn = S.vn + R[0] * wx + R[1] * wy + R[2] * wz, pve = S.ve + R[3] * wx + R[4] * wy + R[5] * wz, pvd = S.vd + R[6] * wx + R[7] * wy + R[8] * wz;
        const N = Math.max(0, (i ? 46000 : 22000) * pen + (i ? 5200 : 2600) * pvd);
        const st = i ? 0 : rud * .32 / (1 + gs / 9), hd = Math.atan2(R[3], R[0]) + st, cn = Math.cos(hd), sn = Math.sin(hd);
        const vl = pvn * cn + pve * sn, vt = -pvn * sn + pve * cn;
        const mu = (paved ? .022 : .07) + (i ? .42 * c.brake : 0);
        const fl = -N * mu * clamp(vl / .25, -1, 1), ft = -N * (paved ? .75 : .55) * clamp(vt / (.3 + .07 * gs), -1, 1);
        const pn = fl * cn - ft * sn, pe = fl * sn + ft * cn, pd = -N;
        Fn += pn; Fe += pe; Fd += pd;
        const bx = R[0] * pn + R[3] * pe + R[6] * pd, by = R[1] * pn + R[4] * pe + R[7] * pd, bz = R[2] * pn + R[5] * pe + R[8] * pd;
        l += y * bz - z * by; m += z * bx - x * bz; nn += x * by - y * bx;
      }
    }
    if (cnt && !S.contacts && S.airT > 1) {
      const t = { fpm: Math.round(S.vd * FT * 60), pitch: th * D, bank: ph * D, n: S.n, e: S.e, kt: S.ias, paved, crab: 0 };
      t.crab = Math.abs(((S.hdg * 1 - Math.atan2(S.ve, S.vn) * D + 540) % 360) - 180);
      S.tdList.push(t); if (!S.td) S.td = t;
      if (t.fpm > 1000) S.crash = 'hard'; else if (Math.abs(t.bank) > 18) S.crash = 'wing'; else if (t.pitch < -6 && t.fpm > 350) S.crash = 'nose'; else if (gh > 5) S.crash = 'hill';
    }
    S.contacts = cnt; S.ground = cnt > 0; S.airT = cnt ? 0 : S.airT + dt;
    if (S.h < gh + .5) { S.crash = S.crash || (gh > 5 ? 'hill' : 'nose'); }
    if (cnt && gh > 5) S.crash = S.crash || 'hill';
    // 积分
    const axn = (R[0] * X + R[1] * Y + R[2] * Z + Fn) / Mi, aye = (R[3] * X + R[4] * Y + R[5] * Z + Fe) / Mi, azd = (R[6] * X + R[7] * Y + R[8] * Z + Fd) / Mi + G;
    S.vn += axn * dt; S.ve += aye * dt; S.vd += azd * dt; S.n += S.vn * dt; S.e += S.ve * dt; S.h -= S.vd * dt;
    const P = S.p, Qq = S.qq, Rr = S.r;
    S.p += (l + (IY - IZ) * Qq * Rr) / IX * dt; S.qq += (m + (IZ - IX) * P * Rr) / IY * dt; S.r += (nn + (IX - IY) * P * Qq) / IZ * dt;
    const [a, b, d, e] = S.q, h = dt / 2; let q2 = [a + h * (-b * S.p - d * S.qq - e * S.r), b + h * (a * S.p + d * S.r - e * S.qq), d + h * (a * S.qq - b * S.r + e * S.p), e + h * (a * S.r + b * S.qq - d * S.p)];
    const k = 1 / Math.hypot(...q2); S.q = q2.map(z => z * k);
    S._V = V; S._rho = rho; S.alpha = al * D; S.beta = be * D; S.stall = s; S.horn = al > as + .055 * ice - .062 && V > 14 && S.airT > .3;
    S.ball += ((Y + (nEng * 0)) / M / G * 1 - S.ball) * Math.min(1, dt * 5); S.nz = -Z / Mi / G; S.f4 = [L, Dg, T, Mi * G]; S.as = as * D;
    S.flap += clamp(FL[c.flap] - S.flap, -dt / 6, dt / 6);
  }
  function derive(S, dt, init) {
    const R = mat(S.q), kk = (tau) => init ? 1 : Math.min(1, dt / tau);
    S.pitch = Math.asin(clamp(-R[6], -1, 1)) * D; S.bank = Math.atan2(R[7], R[8]) * D; S.hdg = (Math.atan2(R[3], R[0]) * D + 360) % 360;
    S.alt = Math.max(0, (S.h - S.cg) * FT); S.agl = Math.max(0, (S.h - S.cg - ground(S.n, S.e)) * FT); S.vsNow = -S.vd * FT * 60; S.vs += (S.vsNow - S.vs) * kk(.8);
    const cas = init ? Math.hypot(S.vn - S.wind.n, S.ve - S.wind.e, S.vd) * Math.sqrt(1.225 * Math.exp(-S.h / 9500) / 1.225) * KT : S._V * Math.sqrt(S._rho / 1.225) * KT;
    S.trueIas = S.type == 'c172' ? casToIas(cas) : cas; S.mach = cas / KT * Math.sqrt(1.225 / (1.225 * Math.exp(-S.h / 9500))) / (340 - Math.min(S.h, 11000) * .0041);
    if (S.fail.pitot) { if (!S.pitotP) { S.pitotP = 1; S.pi0 = S.trueIas; S.pa0 = S.alt; } S.ias = Math.max(0, S.pi0 + (S.alt - S.pa0) * .09); }
    else { S.pitotP = 0; S.ias += (S.trueIas - S.ias) * kk(.15); }
    S.turn += (S.r * D * Math.cos(S.bank / D) + S.qq * D * Math.sin(S.bank / D) - S.turn) * kk(.4);
    if (S.type != 'c172') { S.rpm = 1000 + S.pw * 1500; S.gs = Math.hypot(S.vn, S.ve) * KT; return; }
    S.rpm += ((S.fail.engine && S._V < 25 ? 0 : S.fail.engine ? 550 + 6 * (S._V || 0) : 650 + Math.sqrt(S.pw) * 1650 + 6.5 * (S._V || 0) * (.25 + .75 * S.pw)) - S.rpm) * kk(.3);
    S.gs = Math.hypot(S.vn, S.ve) * KT;
  }
  function step(S, dt) {
    if (S.crash) return; const k = Math.max(1, Math.ceil(dt * 200)), d = dt / k;
    for (let i = 0; i < k && !S.crash; i++) S.type == 'c172' ? sub(S, d) : root.Jets.sub(S, d); if (S.wx) weather(S, dt); S.t += dt; derive(S, dt);
  }
  // 从 PAPI 灯位置看，飞机在几度的下滑线上
  const slope = S => Math.atan2((S.h - 1.3), RWY.papi - S.n) * D;
  const papi = S => { const g = slope(S); return S.n > RWY.papi - 30 ? 0 : [2.5, 2.83, 3.17, 3.5].map(x => g > x ? 1 : 0).reduce((a, b) => a + b, 0); };

  root.Sim = { create, place, step, setField, fromEuler, derive, ground, slope, papi, mat, RWY, D, KT, FT, clamp, lerp };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Sim;
