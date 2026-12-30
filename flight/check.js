// 抽查：只告诉你任务，不告诉你会出什么事（也可能什么都不出）。这里只管出题和评分，不碰界面，能脱离网页自动试飞。
(function (root) {
  const { place, step, FT } = root.Sim, { ang, CR } = root.Lessons, abs = Math.abs, rnd = (a, b) => a + Math.random() * (b - a), sec = v => ` ${v.toFixed(1)} 秒`;
  const T = {
    to: { t: '起飞，爬到 1500 英尺', d: '跑道上起步，一直朝北爬。', say: '起飞，朝北爬到 1500 英尺。', init: S => place(S, { n: 40 }), fin: S => S.agl > 1500 },
    cl: { t: '爬到 3500 英尺', d: '已经在空中，满油门、74 节，一直朝北爬。', say: '保持 74 节，朝北爬到 3500 英尺。', init: S => place(S, { n: -6200, alt: 1500, kt: 76, thr: 1, msl: 1, gamma: 4.5 }), fin: S => S.alt > 3500 },
    ap: { t: '五边进近，落地停稳', d: '襟翼已经放到 30 度，跑道就在前面。', say: '进近，落地，停稳。', init: S => { place(S, { n: -3400, alt: Math.tan(3 / 57.2958) * 3700 * FT, kt: 66, flap: 3, thr: .52, gamma: -3 }); }, fin: S => S.ground && S.gs < 3 }
  };
  // k 任务，kind 该认出的答案，at 何时出事，go 出事，act 算作“有反应”的动作，over 何时结束，items 评分：[做到没有, 标题, 说明]
  const C = [
    {
      id: 'roll', k: 'to', kind: 'engine', name: '滑跑时发动机停了', les: 'rto', w: 1, at: (S, m) => S.ground && S.ias > (m.v ??= rnd(28, 42)), go: S => { S.fail.engine = true; }, act: S => S.ctl.thr < .1 || S.ctl.brake > 0,
      tick: (S, m, t) => { if (S.ctl.thr < .1) m.th ??= t; if (S.ctl.brake) m.br ??= t; }, over: (S, m) => S.gs < 2,
      items: (S, m) => [[m.th < 4, '收油门', m.th == null ? '油门一直没收。发动机万一又转起来，飞机会往前冲。' : `用了${sec(m.th)}。${m.th < 4 ? '' : '目标是 4 秒以内。'}`], [m.br != null, '踩刹车', m.br == null ? '没踩刹车，是自己滑停的。' : `出事${sec(m.br)}后踩下。`], [S.n < 1560 && abs(S.e) < 21, '停在跑道上', `停下时离中线 ${abs(S.e).toFixed(0)} 米。`]]
    },
    {
      id: 'eftoo', k: 'to', kind: 'engine', name: '刚离地不久，发动机停了', les: 'eng', w: 2, at: (S, m) => S.agl > (m.v ??= rnd(380, 620)), go: S => { S.fail.engine = true; }, act: S => S.pitch < 2,
      tick: (S, m, t) => { if (S.agl > 250) { m.mn = Math.min(m.mn ?? 999, S.trueIas + S.flap * 8); m.hd = Math.max(m.hd || 0, abs(ang(S.hdg, 0))); } if (S.pitch < 0) m.dn ??= t; }, over: S => S.ground && S.gs < 3,
      items: (S, m) => [[m.dn < 5 && m.mn >= 55, '马上低头，保住速度', `${m.dn == null ? '机头一直没放下来' : `${sec(m.dn).trim()}后机头低到天地线以下`}，最低速度 ${m.mn ? m.mn | 0 : '—'} 节。${m.mn < 55 ? '低于 55 就离失速不远了。' : ''}`], [m.hd < 60, '前方找地方，不掉头', `航向最多偏了 ${m.hd | 0} 度。${m.hd < 60 ? '' : '低高度掉头回跑道，是最典型的失速事故。'}`], land(S)]
    },
    {
      id: 'engc', k: 'cl', kind: 'engine', name: '爬升中发动机停了', les: 'eng', w: 2, at: (S, m) => S.t > (m.v ??= rnd(14, 70)), go: S => { S.fail.engine = true; }, act: S => S.pitch < 3,
      tick: (S, m, t, dt) => { if (S.agl < 250) return; m.mn = Math.min(m.mn ?? 999, S.trueIas + S.flap * 8); if (m.st == null) { m.k = S.ias > 62 && S.ias < 77 && S.pitch < 2 ? (m.k || 0) + dt : 0; if (m.k > 3) m.st = t - 3; } }, over: S => S.ground && S.gs < 3,
      items: (S, m) => [[m.st < 25, '把速度稳在 68 节左右', m.st == null ? '一直没稳住。滑翔时速度乱跑，会少飞很远。' : `用了${sec(m.st)}。${m.st < 25 ? '' : '目标是 25 秒以内。'}`], [m.mn >= 52, '没有接近失速', `最低速度 ${m.mn ? m.mn | 0 : '—'} 节。`], land(S)]
    },
    {
      id: 'pitot', k: 'cl', kind: 'pitot', name: '空速管结冰，空速表读数是假的', les: 'pitot', w: 2, at: (S, m) => S.t > (m.v ??= rnd(12, 45)) && S.vs > 200, go: S => { S.fail.pitot = true; }, act: () => false,
      tick: (S, m, t) => { m.mn = Math.min(m.mn ?? 999, S.trueIas); m.mx = Math.max(m.mx ?? -99, S.pitch); m.fk = Math.max(m.fk || 0, S.ias); if (m.rep != null && t - m.rep > 14) S.fail.pitot = false; }, over: (S, m, t) => m.rep != null ? t - m.rep > 20 : t > 80 || S.alt > 4200,
      items: (S, m) => [[m.rep < 45, '看出空速表不可信', m.rep == null ? `没报出来。空速表涨到过 ${m.fk | 0} 节，可是油门和机头都没变。` : `出事${sec(m.rep)}后报了出来，空速管加热随之打开。`], [m.mx < 14, '没有跟着假读数去拉杆', `机头最高 ${m.mx | 0} 度。${m.mx < 14 ? '' : '爬升时 10 度左右就够，再高会失速。'}`], [m.mn >= 58, '真实速度够用', `最低 ${m.mn ? m.mn | 0 : '—'} 节。`]]
    },
    {
      id: 'cloud', k: 'cl', kind: 'cloud', name: '前面是云，能见度越来越差', les: 'imc', w: 2, pre: (S, m) => { S.cloud = rnd(-4700, -3300); }, at: S => S.n > S.cloud - 230, go: (S, m) => { m.h0 = S.alt; }, act: S => abs(S.bank) > 8,
      tick: (S, m, t, dt) => { m.bk = Math.max(m.bk || 0, abs(S.bank)); m.lo = Math.min(m.lo ?? 9e9, S.alt); if (S.n > S.cloud + 150) m.in = (m.in || 0) + dt; if (abs(ang(S.hdg, 180)) < 45) m.back ??= t; }, over: (S, m, t) => m.back != null && S.n < S.cloud - 200 && abs(ang(S.hdg, 180)) < 50 || t > 200 || S.n > S.cloud + 5000,
      items: (S, m) => [[m.back < 100 && S.n < S.cloud, '掉头，从来的地方出去', m.back == null ? '一直往云里飞。没受过仪表训练，这是最危险的选择。' : `${sec(m.back).trim()}后转到了反方向，${m.in ? `在云里待了 ${m.in | 0} 秒。` : '根本没进到浓云里，很漂亮。'}`], [m.bk <= 35, '坡度没超过 35 度', `最大 ${m.bk | 0} 度。`], [m.h0 - m.lo < 250, '没掉高度', `最多掉了 ${Math.max(0, m.h0 - m.lo) | 0} 英尺。`]]
    },
    {
      id: 'car', k: 'ap', kind: 'car', name: '跑道上开进来一辆车', les: 'ga', w: 2, at: (S, m) => S.agl < (m.v ??= rnd(170, 270)), go: S => { S.ob = { n: 420, on: 1 }; }, act: S => S.ctl.thr > .9,
      tick: (S, m, t, dt) => { m.lo = Math.min(m.lo ?? 9e9, S.agl); if (S.ctl.thr > .9) m.up ??= t; if (S.ground || m.gd) m.gd = (m.gd || 0) + dt; if (m.up != null && S.ctl.flap < 2 && S.vs < 100 && S.agl < 300) m.fl = 1; }, over: (S, m) => m.gd > 3 || m.up != null && S.agl > Math.max(400, m.lo + 250),
      items: (S, m) => [[m.up != null && !m.gd, '油门推满，复飞', m.gd ? '落到了有车的跑道上。进近时要一直看着跑道，不对就走。' : `车出现${sec(m.up)}后推满了油门。`], ...(m.gd ? [] : [[m.lo > 20, '及时止住下沉', `最低离地 ${m.lo | 0} 英尺。`], [!m.fl, '襟翼一档一档收', m.fl ? '还没升稳就把襟翼收多了，飞机会往下沉。' : '没有急着收光。']])]
    },
    ...['to', 'cl', 'ap'].map(k => ({ id: 'ok_' + k, k, kind: '', name: '什么都没坏', w: k == 'ap' ? 1.4 : .5, at: () => false, items: (S, m) => [[true, '完成任务', k == 'ap' ? '落地停稳了。' : '爬到了指定高度。'], [!m.no, '没有误判', m.no ? `你报了 ${m.no} 次问题，其实都正常。多看一眼没坏处，但别因此手忙脚乱。` : '没问题时就好好飞，这也算本事。']] }))
  ];
  function land(S) { const t = S.td; return [!S.crash && t && t.fpm < 700, '落地时人没事', t ? `接地时每分钟下沉 ${Math.max(0, t.fpm)} 英尺，${t.paved ? '落在跑道上。' : '落在野外的平地上，这就是成功。'}` : '没有落好。']; }
  const ASK = [['engine', '发动机没动力了'], ['pitot', '空速表不可信'], ['cloud', '能见度在变差'], ['car', '跑道上有东西']];
  // 抽一题：不和上一题重复
  function draw(last) { const p = C.filter(c => c.id != last); let x = Math.random() * p.reduce((a, c) => a + c.w, 0); for (const c of p) if ((x -= c.w) <= 0) return c.id; return p[0].id; }
  class Check {
    constructor(S, id) {
      this.S = S; this.C = C.find(c => c.id == id); this.T = T[this.C.k]; for (const k of ['ob', 'cloud', 'tr', 'o2', 'close', 'eject', 'dist', 'cl', 'soft', 'hoops', 'hi', 'hg', 'hv', 'hp', 'ws', 'wx', 'ice', 'oat', 'mist', 'cb', 'head', 'shaft']) delete S[k]; S.wind = { n: 0, e: 0, gust: 0 }; S.assist = { trim: true, rudder: true }; this.T.init(S);
      this.c = { i: 0, t: 0, m: {}, dt: 0 }; this.m = {}; this.t0 = null; this.done = this.fail = null; this.btn = new Set(); this.note = ''; this.C.pre?.(S, this.m);
    }
    get st() { return undefined; } get prog() { return 0; }
    say() { return this.T.say; }
    report(k) { if (this.t0 != null && k == this.C.kind) { this.m.rep ??= this.c.t - this.t0; return true; } this.m.no = (this.m.no || 0) + 1; return false; }
    tick(dt) {
      if (this.done || this.fail) return; const S = this.S, c = this.c, m = this.m; step(S, dt); c.t += dt; c.dt = dt;
      if (this.t0 == null && this.C.at(S, m)) { this.t0 = c.t; this.where = { t: S.t, agl: S.agl }; this.C.go(S, m); }
      const t = this.t0 == null ? 0 : c.t - this.t0; if (this.t0 != null) { if (m.act == null && t > .2 && this.C.act(S)) m.act = t; this.C.tick(S, m, t, dt); }
      if (S.crash) return this.end(CR[S.crash](S)); if (this.t0 != null ? this.C.over(S, m, t) : this.T.fin(S)) return this.end(); if (this.t0 == null && S.ground && S.airT == 0 && S.n > 1600) return this.end('冲出跑道尽头了。'); if (c.t > 900) return this.end('时间太长，先到这里。');
    }
    end(f) { const it = f && this.t0 == null ? [] : this.C.items(this.S, this.m); this.items = it; this.react = [this.m.rep, this.m.act].filter(x => x != null).sort((a, b) => a - b)[0]; this.pass = !f && it.every(x => x[0]); if (f) this.fail = f; else this.done = true; }
  }
  root.Check = { Run: Check, list: C, T, ASK, draw };
})(typeof window === 'undefined' ? globalThis : window);
