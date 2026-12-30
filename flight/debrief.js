// 飞后复盘：记下每一刻的位置和速度，落地后找出哪里飞偏了，画成图，和教练飞的同一课对比。
(function (root) {
  const { FT, RWY, clamp } = root.Sim, { ang } = root.Lessons, abs = Math.abs, r = Math.round;
  const sample = (S, i) => ({ t: S.t, n: S.n, e: S.e, agl: S.agl, alt: S.alt, ias: S.ias, al: S.alpha, hdg: S.hdg, thr: S.ctl.thr, g: S.contacts > 0 ? 1 : 0, i });
  // 每 0.4 秒记一次；从某一步重来时，把那之后的记录剪掉
  class Rec { constructor() { this.a = []; this.x = 9; } add(S, i, dt) { if ((this.x += dt) < .4) return; this.x = 0; this.a.push(sample(S, i)); } cut(t) { this.a = this.a.filter(p => p.t <= t); this.x = 9; } }
  const LAND = { land: 1, circuit: 1, xw: 1, eng: 1, jland: 1, fland: 1 };
  const TY = { c172: { v: [59, 75], n: '空速', u: '节', k: 'ias', far: 3400, side: 18, fpm: 340, late: 520 }, jet: { v: [128, 145], n: '空速', u: '节', k: 'ias', far: 8000, side: 25, fpm: 560, late: 950 }, ftr: { v: [8.5, 13.5], n: '迎角', u: '度', k: 'al', far: 2600, side: 25, fpm: 600, late: 1100 } };
  const slopeOf = p => Math.atan2(p.agl / FT, RWY.papi - p.n) * 57.3, dev = p => p.agl - Math.tan(3 / 57.3) * (RWY.papi - p.n) * FT; // 比 3 度线高多少英尺
  // 五边：从接地点往回找，直到还没对准跑道的地方
  function final(a, ty) { let z = a.length - 1; while (z > 0 && a[z].g) z--; if (z < 3) return null; const end = Math.min(a.length - 1, z + 1); let s = z; while (s > 0 && abs(ang(a[s].hdg, 0)) < 30 && abs(a[s].e) < 700 && a[s].n > -TY[ty].far && a[s - 1].n <= a[s].n + 1) s--; const f = a.slice(s, end + 1); return f.length > 6 && f[0].n < -500 ? f : null; }
  const km = p => p.n < 0 ? `离跑道头 ${abs(p.n) < 950 ? r(abs(p.n) / 50) * 50 + ' 米' : (abs(p.n) / 1000).toFixed(1) + ' 公里'}处` : '过了跑道头以后';
  // 找问题：连续偏出合适范围的一段，只报最严重的那一刻
  function worst(f, bad, by) { let best = null, cur = null; for (const p of f) { if (bad(p)) { cur ||= { n: 0, p, s: 0 }; cur.n++; if (by(p) > cur.s) { cur.s = by(p); cur.p = p; } if (cur.n >= 4 && (!best || cur.s > best.s)) best = cur; } else cur = null; } return best; }
  function find(f, ty, td, o) {
    const q = TY[ty], F = [], G = [], air = f.filter(p => p.n < -150 && !p.g), W = ty == 'c172' ? '油门' : '推力';
    if (!o.glide) {
      const hi = worst(air, p => slopeOf(p) > 3.5, p => dev(p)), lo = worst(air, p => slopeOf(p) < 2.5, p => -dev(p));
      const mn = { c172: 40, jet: 60, ftr: 110 }[ty]; if (hi?.s > mn) F.push({ s: hi.s / 60, p: hi.p, k: 0, t: `高了大约 ${r(hi.s / 10) * 10} 英尺`, d: `${km(hi.p)}。看到三白一红就收一点${W}，别等到全白。` }); if (lo?.s > mn) F.push({ s: lo.s / 35, p: lo.p, k: 0, t: `低了大约 ${r(lo.s / 10) * 10} 英尺`, d: `${km(lo.p)}。看到三红就马上加${W}，先平飞一会儿再接着下。` }); if (!(hi?.s > mn) && !(lo?.s > mn) && air.length > 8) G.push('下滑线一直在合适范围里');
      const V = air.filter(p => p.n > -q.far * .75), fa = worst(V, p => p[q.k] > q.v[1], p => p[q.k] - q.v[1]), sl = worst(V, p => p[q.k] < q.v[0], p => q.v[0] - p[q.k]), val = x => ty == 'ftr' ? x.p.al.toFixed(0) + ' 度' : r(x.p.ias) + ' 节';
      if (ty == 'ftr') { if (fa) F.push({ s: fa.s / 2, p: fa.p, k: 2, t: `迎角大到 ${val(fa)}`, d: `${km(fa.p)}。飞慢了，加推力，别拉杆。` }); if (sl) F.push({ s: sl.s / 3, p: sl.p, k: 2, t: `迎角只有 ${val(sl)}`, d: `${km(sl.p)}。飞快了，推力收一点。` }); }
      else { if (fa) F.push({ s: fa.s / 8, p: fa.p, k: 2, t: `快到 ${val(fa)}`, d: `${km(fa.p)}。${ty == 'c172' ? '机头抬一点点，油门收一点。快了落地会飘。' : '推力收一点，或者把自动推力接上。'}` }); if (sl) F.push({ s: sl.s / 4, p: sl.p, k: 2, t: `慢到 ${val(sl)}`, d: `${km(sl.p)}。${ty == 'c172' ? '先低一点头，再补油门。低空慢是最危险的。' : '马上加推力。'}` }); }
      if (!fa && !sl && V.length > 8) G.push(ty == 'ftr' ? '迎角守得很稳' : '速度守得很稳');
    }
    const near = f.filter(p => p.n > (ty == 'jet' ? -1800 : -700)), sd = near.reduce((m, p) => abs(p.e) > abs(m?.e || 0) ? p : m, null);
    if (sd && abs(sd.e) > q.side) F.push({ s: abs(sd.e) / q.side / 1.5, p: sd, k: 1, t: `偏${sd.e < 0 ? '左' : '右'} ${r(abs(sd.e))} 米`, d: `${km(sd)}。早一点、小一点地修，压一下坡度就回正。` }); else if (near.length > 4) G.push('一直对着中线');
    if (td) { const p = f.at(-1);
      if (td.fpm > q.fpm) F.push({ s: td.fpm / q.fpm, p, k: 0, t: '接地偏重', d: `每分钟下沉 ${td.fpm} 英尺。离地 ${ty == 'c172' ? 20 : 30} 英尺左右开始慢慢带杆，把下沉收住。` }); else G.push('接地很轻');
      if (td.n > q.late && !o.glide) F.push({ s: td.n / q.late / 1.3, p, k: 0, t: `飘了很远，${r(td.n / 10) * 10} 米才落地`, d: `过跑道头时${W}要收光，速度别带多。` }); if (td.paved && td.n < 40) F.push({ s: 1.4, p, k: 0, t: '落得太靠前', d: '差一点就落在跑道外面，瞄准点往里移。' });
      if (o.n > 1) F.push({ s: 1.3, p, k: 0, t: `弹跳了 ${o.n - 1} 次`, d: '落地后杆别乱动，拉平的动作再小一点。' }); if (td.crab > 6) F.push({ s: td.crab / 6, p, k: 1, t: `斜着接地，差 ${r(td.crab)} 度`, d: '接地前用脚舵把机头摆正。' }); }
    const T = F.sort((a, b) => b.s - a.s).slice(0, 3).sort((a, b) => a.p.t - b.p.t); return { F: T, G };
  }
  // 教练飞一遍同一课，分小段算，不卡界面
  const cache = {}; let job = 0;
  function coach(id, cb) {
    if (cache[id]) return cb(cache[id]); const L = root.Lessons.list.find(l => l.id == id), S = root.Sim.create(), my = ++job, run = new root.Lessons.Run(S, L), act = root.Coach.make(id, L.ty, S), rec = new Rec(); let k = 0; run.k = 0;
    const go = () => { if (my != job && !root.__all) return; // 换了课就停下
      const t = performance.now(); while (performance.now() - t < 14) { if (run.done || run.fail || k > 42000) { if (run.done) cb(cache[id] = { a: rec.a, td: S.td, n: S.tdList.length }); else cb(null); return; } if (k % 3 == 0) { run.k = k; act(run.c.i, run); } k++; run.tick(1 / 60); rec.add(S, run.c.i, 1 / 60); } setTimeout(go, 0); }; go();
  }
  const stop = () => { job++; };

  // —— 画图 ——
  const path = (a, X, Y) => { let s = '', on = 0; for (const p of a) { const x = X(p), y = Y(p); if (!isFinite(x + y)) continue; s += (on ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); on = 1; } return s; };
  const NUM = ['①', '②', '③'], tx = (x, y, s, a = 'start', c = 'tk') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
  // 三张小图共用一条横轴：离跑道头多远
  function chartLand(f, co, ty, F, w) {
    const q = TY[ty], x0 = Math.max(-q.far, Math.min(f[0].n, co?.[0]?.n ?? 0)), x1 = Math.max(500, f.at(-1).n + 60), X = n => 38 + (n - x0) / (x1 - x0) * (w - 46), PX = p => X(p.n), clip = a => a.filter(p => p.n >= x0 && p.n <= x1);
    const top = Math.max(200, ...clip(f).concat(co ? clip(co) : []).map(p => p.agl)) * 1.08, H = [18, 128], Yh = h => H[1] - h / top * (H[1] - H[0]), hh = (n, d) => Math.max(0, Math.tan(d / 57.3) * (RWY.papi - n) * FT), er = clamp(Math.max(...f.map(p => abs(p.e))) * 1.15, RWY.half * 2, 400), E = [160, 224], Ye = e => clamp((E[0] + E[1]) / 2 + e / er * 32, E[0], E[1]), v0 = ty == 'ftr' ? 4 : q.v[0] - 14, v1 = ty == 'ftr' ? 18 : q.v[1] + 18, Q = [256, 320], Yv = v => clamp(Q[1] - (v - v0) / (v1 - v0) * (Q[1] - Q[0]), Q[0], Q[1]), n0 = RWY.papi;
    const xs = []; const stepx = -x0 > 5000 ? 2000 : -x0 > 1800 ? 1000 : 500; for (let n = 0; n >= x0; n -= stepx) xs.push(n);
    const hy = top > 1200 ? 1000 : top > 500 ? 300 : top > 280 ? 200 : 100;
    let s = `<g class="gr">${[hy, hy * 2, hy * 3].filter(h => h < top).map(h => `<path d="M38 ${Yh(h)}H${w - 8}"/>`).join('')}</g>`;
    s += `<clipPath id="dk"><rect x="38" y="18" width="${w - 46}" height="110"/></clipPath><path class="ok" clip-path="url(#dk)" d="M${X(x0)} ${Yh(hh(x0, 3.5))}L${X(n0)} ${H[1]}L${X(x0)} ${Yh(hh(x0, 2.5))}Z"/>${tx(38, 12, '侧面看：离地高度（英尺）', 'start', 'tt')}${[hy, hy * 2, hy * 3].filter(h => h < top).map(h => tx(34, Yh(h) + 4, h, 'end')).join('')}<path class="ax" d="M38 ${H[1]}H${w - 8}"/><path class="rw" d="M${X(0)} ${H[1] + 2}H${w - 8}"/>`;
    s += `${tx(38, 154, '上面看：左右偏多少', 'start', 'tt')}<path class="ok" d="M38 ${Ye(-q.side)}H${X(0)}V${Ye(q.side)}H38Z"/><rect class="rwf" x="${X(0)}" y="${Ye(-RWY.half)}" width="${w - 8 - X(0)}" height="${Ye(RWY.half) - Ye(-RWY.half)}"/><path class="cl" d="M38 ${Ye(0)}H${w - 8}"/>${tx(34, E[0] + 10, '左', 'end')}${tx(34, E[1], '右', 'end')}`;
    s += `${tx(38, 250, `${q.n}（${q.u}）`, 'start', 'tt')}<rect class="ok" x="38" y="${Yv(q.v[1])}" width="${w - 46}" height="${Yv(q.v[0]) - Yv(q.v[1])}"/><path class="ax" d="M38 ${Q[1]}H${w - 8}"/>${tx(34, Yv(q.v[1]) + 5, r(q.v[1]), 'end')}${tx(34, Yv(q.v[0]) + 4, r(q.v[0]), 'end')}${xs.map(n => tx(X(n), 336, n ? (stepx < 1000 ? -n + ' 米' : -n / 1000 + ' 公里') : '跑道头', 'middle')).join('')}`;
    const L3 = (a, c) => { const b = clip(a), u = b.filter(p => !p.g); return `<path class="${c}" d="${path(b, PX, p => Yh(p.agl))}"/><path class="${c}" d="${path(b, PX, p => Ye(p.e))}"/><path class="${c}" d="${path(u, PX, p => Yv(p[q.k]))}"/>`; };
    if (co) s += L3(co, 'co'); s += L3(f, 'yo'); F.forEach((o, i) => { const x = clamp(X(o.p.n), 48, w - 18), y = o.k == 0 ? Yh(o.p.agl) : o.k == 1 ? Ye(o.p.e) : Yv(o.p[q.k]); s += `<circle class="mk" cx="${x}" cy="${y}" r="9"/>${tx(x, y + 4.5, i + 1, 'middle', 'mt')}`; });
    return { svg: `<svg viewBox="0 0 ${w} 344" role="img" aria-label="你和教练的进近路线对比图">${s}<path class="cu" d="M-9 18V320"/></svg>`, x: PX, pts: clip(f), read: p => `${p.n < 0 ? `离跑道头 ${abs(p.n) < 1000 ? r(abs(p.n) / 10) * 10 + ' 米' : (abs(p.n) / 1000).toFixed(1) + ' 公里'}` : `过跑道头 ${r(p.n / 10) * 10} 米`}：离地 <b>${r(p.agl)}</b>${p.n < 100 ? `（合适 ${r(hh(p.n, 3))}）` : ''}，${q.n} <b>${ty == 'ftr' ? p.al.toFixed(1) : r(p.ias)}</b>，${abs(p.e) < 2 ? '在中线上' : `偏${p.e < 0 ? '左' : '右'} <b>${r(abs(p.e))}</b> 米`}` };
  }
  // 其他课：横轴按步骤对齐，看高度和速度怎么走
  function chartTime(a, co, w, o = {}) {
    const N = o.steps || 0, tb = b => { if (!N) { const t0 = a[0].t, t1 = a.at(-1).t; return p => 38 + (p.t - t0) / Math.max(1, t1 - t0) * (w - 46); } const g = {}; for (const p of b) { const z = g[p.i] ||= [p.t, p.t]; z[1] = p.t; } return p => { const z = g[p.i]; return 38 + (p.i + clamp((p.t - z[0]) / Math.max(.4, z[1] - z[0] + .4), 0, 1)) / N * (w - 46); }; };
    const XA = tb(a), XC = co && tb(co), all = co ? a.concat(co) : a; let s = ''; const Y = {};
    [['alt', '高度（英尺）', 18, 116], ['ias', '空速（节）', 150, 226]].forEach(([k, t, y0, y1]) => { let lo = Math.min(...all.map(p => p[k])), hi = Math.max(...all.map(p => p[k])); const pad = Math.max((hi - lo) * .1, k == 'alt' ? 60 : 6); lo = Math.max(0, lo - pad); hi += pad; const y = Y[k] = v => y1 - (v - lo) / (hi - lo) * (y1 - y0), st = [5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(z => (hi - lo) / z <= 3.6) || 20000; s += tx(38, y0 - 6, t, 'start', 'tt') + `<path class="ax" d="M38 ${y1}H${w - 8}"/>`; for (let v = Math.ceil(lo / st) * st; v < hi; v += st) s += `<g class="gr"><path d="M38 ${y(v)}H${w - 8}"/></g>` + tx(34, y(v) + 4, v, 'end'); if (co) s += `<path class="co" d="${path(co, XC, p => y(p[k]))}"/>`; s += `<path class="yo" d="${path(a, XA, p => y(p[k]))}"/>`; });
    if (N) for (let i = 0; i < N; i++) { const x = 38 + (i + .5) / N * (w - 46); s += tx(x, 243, i + 1, 'middle'); if (i) s += `<path class="sp" d="M${38 + i / N * (w - 46)} 18V226"/>`; }
let lx = -99; (o.marks || []).forEach((m, i) => { const x = clamp(XA({ t: m.t }), 40, w - 12), y = x - lx < 19 ? 44 : 25; lx = x; s += `<path class="ev" d="M${x} 18V226"/><circle class="mk" cx="${x}" cy="${y}" r="9"/>${tx(x, y + 4.5, i + 1, 'middle', 'mt')}`; });
    return { svg: `<svg viewBox="0 0 ${w} ${N ? 250 : 234}" role="img" aria-label="高度和空速的变化图">${s}<path class="cu" d="M-9 18V226"/></svg>`, x: XA, pts: a, read: p => `${N ? `第 ${p.i + 1} 步` : `第 ${r(p.t - a[0].t)} 秒`}：高度 <b>${r(p.alt / 10) * 10}</b>，空速 <b>${r(p.ias)}</b>，航向 <b>${String(r(p.hdg) % 360 || 360).padStart(3, '0')}</b>` };
  }
  // 从上面看整条航迹
  function chartMap(a, co) { const all = co ? a.concat(co) : a, n = all.map(p => p.n).concat(0, RWY.len), e = all.map(p => p.e).concat(-200, 200), n0 = Math.min(...n), n1 = Math.max(...n), e0 = Math.min(...e), e1 = Math.max(...e), k = Math.min(300 / (e1 - e0), 230 / (n1 - n0)), W = 340, H = (n1 - n0) * k + 30, X = p => W / 2 + (p.e - (e0 + e1) / 2) * k, Y = p => 15 + (n1 - p.n) * k; return { svg: `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="从上面看的航迹">${`<path class="rw" style="stroke-width:5" d="M${X({ e: 0 })} ${Y({ n: 0 })}V${Y({ n: RWY.len })}"/>`}${tx(X({ e: 0 }) + 8, Y({ n: RWY.len / 2 }) + 4, '跑道')}${tx(W - 10, 16, '北 ↑', 'end')}${co ? `<path class="co" d="${path(co, X, Y)}"/>` : ''}<path class="yo" d="${path(a, X, Y)}"/><path class="cu" d="M-9 0"/></svg>`, map: { X, Y } }; }
  root.Debrief = { Rec, LAND, TY, final, find, coach, stop, chartLand, chartTime, chartMap, slopeOf, NUM };
})(typeof window === 'undefined' ? globalThis : window);
