// “轻松”难度：一步只让学员管一样东西，其余由教练管；学员这一样也有人扶着。脱离网页也能跑，好用程序试飞。
(function (root) {
  const { clamp, FT, RWY } = root.Sim, abs = Math.abs;
  // 原来要同时管几样的步骤，在轻松难度里改成只做一样：[手势, 手上怎么做]
  const A = 'S';
  const ONE = {
    climb: { 0: ['Sd', '驾驶杆<b>往下拖一点</b>，抬头后松手。'], 3: ['Su', '驾驶杆<b>往上推一点</b>，机头回到天地线后松手。'], 5: ['Sd', '高度到 <b>2380</b> 左右，驾驶杆<b>往下拖一点</b>，机头回到天地线就松手。'] },
    rto: { 0: ['Tu', '左边的油门<b>拖到顶</b>。'] }, to: { 0: ['Tu', '左边的油门<b>拖到顶</b>。'] },
    slow: { 1: ['Sd', '机头会想往下掉，驾驶杆<b>往下拖一点</b>，别让高度掉。'], 3: ['SdSu', '速度快了，驾驶杆<b>往下拖一点</b>；慢了，<b>往上推一点</b>。'] },
    stall: { 4: ['Sd', '等“空速”过 65，驾驶杆<b>往下拖一点</b>，慢慢抬头。'] },
    land: { 1: 0, 2: ['SlSr', '只管左右：跑道偏右就<b>往右拖一点</b>，偏左就<b>往左拖一点</b>，然后回正。'], 3: ['Sd', '离地 20 英尺左右，驾驶杆<b>往下拖一点点</b>，让机头抬平，等它自己落下去。'] },
    ga: { 0: ['SlSr', '跟上一课一样，只管左右，对准跑道。'] },
    circuit: { 0: ['Sd', '“空速”到 <b>55</b>，驾驶杆<b>往下拖一小半</b>，等它离地。'], 3: ['Sl', '再<b>往左拖一小半</b>，航向到 <b>190</b> 时往右拖，把机翼放平。'], 8: ['F+SlSr', '襟翼再点一下<b>“放”</b>到 30。然后只管左右，对准跑道。'], 9: ['Sd', '离地 20 英尺左右，驾驶杆<b>往下拖一点点</b>。'] },
    xw: { 1: ['SlSr', '只管左右，让飞机沿着中线走。<b>别去把机头摆正</b>。'], 2: ['Rr', '脚舵<b>往右拖一半</b>，机头正了就松手。'], 3: ['Sd', '离地 20 英尺左右，驾驶杆<b>往下拖一点点</b>。'] },
    atc: { 5: ['Sd', '“空速”到 <b>55</b>，驾驶杆<b>往下拖一小半</b>，等它离地。'], 9: ['Su', '高度到 1450，驾驶杆<b>往上推一点</b>，机头回到天地线就松手。'] },
    atc2: { 8: ['SlSr', '只管左右，对准跑道。'] },
    ice: { 5: ['Su', '驾驶杆<b>往上推一点</b>，让它往下走，速度别超过 110。'], 6: ['Sd', '到 2200 左右，驾驶杆<b>往下拖一点</b>，机头回到天地线就松手。'], 8: ['SlSr', '只管左右，对准跑道。<b>襟翼别碰</b>。'], 9: ['Sd', '离地 15 英尺左右，驾驶杆<b>往下拖一点点</b>就够。'] },
    shear: { 1: ['SlSr', '只管左右，对准跑道。'] },
    jto: { 0: ['Tu', '推力<b>拖到顶</b>。'] }, jv1: { 4: ['Sd', '速度到 130，侧杆<b>往下拖一半</b>。'], 6: ['SdSu', '速度慢了<b>往上推一点</b>，快了<b>往下拖一点</b>。'] },
    jland: { 4: ['Sd', '侧杆<b>往下拖一点点</b>，机头抬 2 度就松手。'] }, jdep: { 2: ['PSu', '先点<b>“减速板”</b>，再把侧杆<b>往上推一半</b>，降得够快就松手。'], 4: ['SdP', '12000 左右开始，侧杆<b>往下拖</b>改平。再点<b>“减速板”</b>收回。'] },
    fto: { 0: ['Tu', '推力<b>拖到顶</b>，过橙线。'], 5: ['Su', '高度过 9000，驾驶杆<b>往上推一半</b>，把机头压平。'] },
    fg: { 2: ['Sd', '驾驶杆<b>往下拖一大半，拖住</b>。滚转由教练来做。'] }, floop: { 0: ['Sd', '驾驶杆<b>往下拖一大半，拖住别松</b>。'], 2: ['Sd', '驾驶杆继续<b>往下拖住</b>。'] },
    fland: { 1: ['Sd', '等机翼斜过去，驾驶杆<b>往下拖一小半，拖住</b>。'], 3: ['SlSr', '机翼斜 <b>35 度</b>左右，看着跑道转，对准了改平。'], 4: ['SlSr', '只管左右，让航迹符号对着跑道。'], 5: ['Sd', '离地 35 英尺，驾驶杆<b>往下拖一点点</b>，让下沉变慢。'], 6: ['Sd', '驾驶杆<b>往下拖一小半，拖住</b>。'] }
  };
  const RE = /[STR][udlr]|F[+-]|M\+|[BVGPA]/g;
  // 这一步在轻松难度下的手势、文字，和哪些归学员管
  function view(l, i) { const s = l.steps[i]; if (!s) return null; const o = ONE[l.id]?.[i], g = o ? o[0].match(RE) : s.g, h = o ? o[1] : s.h, m = { x: g.some(q => q == 'Sl' || q == 'Sr'), y: g.some(q => q == 'Su' || q == 'Sd'), T: g.some(q => q[0] == 'T'), R: g.some(q => q[0] == 'R') }; return { g, h, m }; }
  // 教练替你管的东西，写在说明卡上
  function helps(S, l, i) { const m = view(l, i).m, s = l.steps[i], a = [], T = S.type == 'c172' ? '油门' : '推力'; if (s.tap || s.btns || s.pick) return ''; if (!m.y && m.x) a.push('高低'); if (!m.x && m.y) a.push('左右'); if (!m.T) a.push(T); if (!m.R) a.push('脚舵'); if (!m.x && !m.y && (m.T || m.R)) a.push(S.type == 'jet' ? '侧杆' : '驾驶杆'); return a.length ? `替你管${a.join('、')}` : ''; }
  class Help {
    constructor() { this.id = { x: 0, y: 0 }; this.on = false; this.x = this.y = 0; }
    // u：学员的手；q：教练此刻会怎么动（影子）；g：教练动作的平滑值
    mix(k, u, g, dt, S, fast, q) {
      const I = this.id, f = S.type == 'ftr'; if (abs(u) < .05) { if (I[k] > (fast ? 3.2 : 7)) { I[k] = 8; this.on = true; return q; } if (abs(g) < .1) { I[k] = Math.max(0, I[k] - dt); return 0; } I[k] += dt; const a = clamp((I[k] - (fast ? 1.2 : 5)) / 2, 0, 1); if (a > .1) this.on = true; return g * a; }
      I[k] = Math.max(0, I[k] - dt * 3); if (I[k] < .5) this.on = false; if (abs(g) < .1) return u * (f ? .12 : .4); return u * g > 0 ? u + (g - u) * .6 : f ? u * .08 + g * .9 : u * .25 + g * .5;
    }
    step(S, u, sh, g, l, i, dt) {
      const m = view(l, i).m, q = sh.ctl, c = S.ctl, fast = S.ground ? S.gs > 40 && abs(g.y) > .25 : S.agl < (S.type == 'c172' ? 220 : 500) || S.horn || S.stall > .3; if (S.gloc > 0) return;
      const mix = (k, on, h, f) => { const t = on ? this.mix(k, h, f, dt, S, fast, q[k]) : S.ap?.on ? 0 : q[k]; this[k] = this[k] + (t - this[k]) * Math.min(1, dt * 12); c[k] = abs(this[k]) < .05 ? 0 : this[k]; };
      if (!m.x && !m.y) { this.on = false; this.id.x = this.id.y = 0; } mix('x', m.x, u.x, g.x); mix('y', m.y, u.y, g.y); if (!m.R) c.rud = q.rud;
      if (!m.T) { if (S.athr && sh.athr === 0) S.athr = 0; if (!S.athr) c.thr += clamp(q.thr - c.thr, -dt * 1.1, dt * 1.1); }
    }
    // 快接地时把时间放慢
    slow(S) { const k = S.type == 'c172' ? 70 : 110; return !S.ground && S.agl < k && S.vs < 60 && S.n > -900 ? .6 : 1; }
  }
  // —— 光圈 ——
  const T3 = Math.tan(3 / 57.2958), path = (n0, n1, d, r) => { const a = []; for (let n = n0; n <= n1; n += d) a.push({ n, e: 0, h: T3 * (RWY.papi - n), r, dn: 1, de: 0 }); return a; };
  // 沿着教练飞过的航迹摆光圈
  function trace(a, d, r, from) { const o = []; let s = 0; for (let i = 1; i < a.length - 1; i++) { const p = a[i - 1], q = a[i], w = a[i + 1]; if (q.g) continue; s += Math.hypot(q.n - p.n, q.e - p.e); if (s < d || q.agl < from) continue; s = 0; const L = Math.hypot(w.n - p.n, w.e - p.e) || 1; o.push({ n: q.n, e: q.e, h: q.alt / FT, r, dn: (w.n - p.n) / L, de: (w.e - p.e) / L }); } return o; }
  const PATH = { land: () => path(-2400, -300, 450, 24), xw: () => path(-2400, -300, 450, 24), ga: () => path(-2400, -900, 450, 24), jland: () => path(-8000, -800, 1200, 55) }, TRACE = { circuit: [480, 34, 230], fland: [900, 60, 160] };
  // 每一帧数光圈：飞过它所在的平面就算下一个
  function tick(S) { const h = S.hoops?.[S.hi]; if (!h) return; const n = S.n - h.n, e = S.e - h.e, f = n * h.dn + e * h.de; if (f < 0) return; const side = Math.hypot(n - f * h.dn, e - f * h.de, S.h - h.h); if (S.hv && (f > 900 || side > 1200)) return; S.hi++; if (side < h.r * 1.08) { S.hg++; S.hp = S.t; } }
  root.Easy = { view, helps, Help, PATH, TRACE, trace, tick, ONE };
})(typeof window === 'undefined' ? globalThis : window);
