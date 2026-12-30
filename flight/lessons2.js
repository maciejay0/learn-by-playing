// 客机课和战斗机课。格式和 lessons.js 一样，多两个字段：ty 机型；步骤里的 on(S,c) 在进入这一步时执行一次。
(function (root) {
  const { place, papi, slope, clamp, FT, KT } = root.Sim, { list, ang, tdLines, CR } = root.Lessons, abs = Math.abs;
  const near = (a, b, d) => abs(a - b) <= d, free = S => abs(S.ctl.x) < .06 && abs(S.ctl.y) < .06, hd = (S, h, d) => abs(ang(S.hdg, h)) < d;
  list.forEach(l => l.ty = 'c172');
  const on = S => { S.assist = { trim: true, rudder: true }; };
  const fin = (ty, S, n, o) => place(S, Object.assign({ type: ty, n, alt: Math.tan(3 / 57.2958) * (400 - n) * FT, gamma: -3 }, o));
  function jetFinal(S) {
    const g = slope(S), x = S.e;
    if (S.ias > 150 && S.ctl.flap == 4) return '还快：自动推力在收油了，别再低头。';
    if (abs(x) > 28 && abs(x) > (400 - S.n) * .008) return x < 0 ? '偏左了：往右压一点点，再回正。' : '偏右了：往左压一点点，再回正。';
    if (g > 3.35) return '偏高：把航迹符号往下放一点，压到跑道头前面。'; if (g < 2.65) return '偏低：轻轻抬一点，让航迹变平。';
    return '稳定。航迹符号压在跑道头上，小动作。';
  }
  const runEnd = S => S.td && abs(S.td.e) > 21 ? '接地时就没对准跑道，轮子压到了外面。五边上早一点修正左右，低于 100 英尺还没对准就复飞。' : S.n > 3040 ? '冲出跑道尽头了。接地后要马上收光推力、反推、刹车。' : S.ground && abs(S.e) > 26 ? '偏出了跑道。滑跑时脚还要继续管方向。' : '';

  const JET = [
    {
      id: 'jfeel', g: '基础', t: '客机的手感', s: '电传操纵、发动机慢半拍', min: 3,
      why: ['这是一架 62 吨、两台发动机的客机，数据接近 A320。右手边是<b>侧杆</b>，它不直接连着舵面，而是告诉电脑“我想要什么”，电脑去动舵面，这叫<b>电传操纵</b>。',
        '所以它跟小飞机有个很大的不同：<b>松手，它会守住现在的坡度和航迹</b>，不会自己回平。要停止转弯，得你把它压回来。',
        '第二个不同是<b>发动机慢</b>。从慢车推到满推力要好几秒。所以客机飞行员从不把推力收光着进近。'],
      init: S => { on(S); place(S, { type: 'jet', n: -9000, alt: 6000, kt: 250, thr: .25 }); S.athr = 250; },
      steps: [
        { say: '往左压到 25 度左右，然后<b>松手</b>。看，它自己守住这个坡度。', hi: 'stick', tgt: { bank: [-32, -18] }, ok: S => free(S) && S.bank < -17 && S.bank > -34, hold: 3, tip: '压到 25 度就把手指抬起来。' },
        { say: '压回来改平，再松手。', hi: 'stick', tgt: { bank: [-3, 3] }, ok: S => free(S) && abs(S.bank) < 4, hold: 2 },
        { say: '拉杆，让机头抬到 7 度左右，松手。它会一直守住这条爬升线。', hi: 'stick', ok: S => free(S) && S.vs > 1200, hold: 3 },
        { say: '推回平飞。绿色的小圈是<b>航迹符号</b>，它指着飞机真正要去的地方，把它压在天地线上。', hi: 'stick', tgt: { vs: [-300, 300] }, ok: S => free(S) && abs(S.vs) < 450, hold: 3 },
        { say: '接下来管推力。把推力杆拉到底，自动推力会断开。看“推力”慢慢降下来。', hi: 'thr', ok: S => !S.athr && S.ctl.thr < .05 && S.pw < .1, hold: .5, tip: '左边竖条往下拖到底。' },
        { say: '马上推满！盯着“推力”那个数，数一数要几秒。', hi: 'thr', ok: S => S.ctl.thr > .9 && S.pw > .85, hold: .1 },
        { say: '推力收到 25% 左右，拉出<b>减速板</b>。机头没低，速度却在掉。', hi: 'spoil', ok: S => S.ctl.spoil > 0 && S.ctl.thr < .5 && S.spoil > .8, hold: 5, on: () => { } },
        { say: '用完马上收回减速板。忘了收，是真出过大事故的。', hi: 'spoil', ok: S => S.ctl.spoil == 0, hold: 1 }],
      tick: (S, c) => { if (c.i == 5) { if (S.ctl.thr > .9 && c.m.a == null) c.m.a = c.t; if (c.m.a != null) c.m.s = c.t - c.m.a; } },
      end: (S, c) => [`推力从慢车到接近满用了 <b>${(c.m.s || 0).toFixed(1)}</b> 秒。所以低空时，推力不能收光。`, '1995 年美航 965 航班撞山前，机组拉起时减速板还开着。从那以后，“减速板收回”成了死规矩。']
    },
    {
      id: 'jto', g: '起降', t: '客机起飞', s: 'V1、VR、V2 三个速度', min: 3,
      why: ['客机起飞前要算三个速度，每次都不一样，跟重量、温度、跑道长度有关。这一次是 <b>V1 125、VR 130、V2 135</b>。',
        '<b>V1</b>：决断速度。过了它，出任何事都要继续飞。<b>VR</b>：抬前轮。<b>V2</b>：一台发动机坏了也能安全爬升的速度。',
        '抬轮要慢，每秒大约 3 度。拉得太猛，机尾会擦到跑道。'],
      init: S => { on(S); place(S, { type: 'jet', n: 60, flap: 1 }); },
      steps: [
        { say: '襟翼在 1 档，跑道 3000 米。推力推满，脚舵守中线。', hi: 'thr', ok: S => S.ctl.thr > .92 && S.gs > 20, hold: .2 },
        { say: '80 节、100 节……过 125 就是 V1：<b>从这里开始只能飞</b>。', hi: 'ias', tgt: { ias: [125, 135] }, ok: S => S.ias > 126, hold: .05, no: runEnd },
        { say: 'VR，抬前轮！慢慢拉到 15 度，盯着机头角度。', hi: 'stick', ok: S => S.airT > 2 && S.pitch > 8, hold: .1, tip: '手指往下拖，大约一半就够，别拉到底。', no: S => S.n > 3000 && S.ground ? '跑道用完了还没离地。到 130 节就该拉杆。' : '' },
        { say: '在上升了，<b>收起落架</b>。机头保持 15 度左右。', hi: 'gear', ok: S => S.ctl.gear == 0 && S.vs > 500, hold: .5, no: S => S.ground && S.t > 60 ? '又落回去了。离地后先保持机头姿态。' : '' },
        { say: '到 1500 英尺，机头放到 8 度左右，让速度涨上去。', hi: 'ias', tgt: { ias: [190, 245] }, ok: S => S.agl > 1400 && S.ias > 190, hold: .5, tip: S => S.agl < 1400 ? '先稳稳爬升。' : '机头放低一点，速度才涨得快。' },
        { say: '过 190 节，襟翼收到 0。推力收到 80% 左右。', hi: 'flap', tgt: { ias: [190, 250] }, ok: S => S.ctl.flap == 0 && S.ctl.thr < .9, hold: .5, no: S => 0 },
        { say: '爬到 4000 英尺，速度不超过 250。1 万英尺以下，客机一般都有这个限速。', hi: 'alt', tgt: { ias: [200, 252] }, ok: S => S.alt > 3950, hold: .1, tip: S => S.ias > 250 ? '快了：抬一点头，或者收一点推力。' : '很好，保持。' }],
      tick: (S, c) => { if (S.ground) { c.m.d = S.n - 60; c.m.v = S.ias; c.m.off = Math.max(c.m.off || 0, abs(S.e)); } c.m.p = Math.max(c.m.p || 0, S.ground ? S.pitch : 0); if (S.gear > .02 && S.ias > 250 || S.ctl.flap == 1 && S.ias > 217) c.m.x = 1; },
      end: (S, c) => [`滑跑 <b>${c.m.d | 0}</b> 米，在 <b>${c.m.v | 0}</b> 节离地。离地前机头最多抬到 <b>${c.m.p.toFixed(1)}</b> 度，擦尾大约在 12 度。`, c.m.x ? '<b>襟翼或起落架超速了</b>。离地后先收轮，过 190 节就收襟翼。' : '收轮、收襟翼的时机都没有超速。']
    },
    {
      id: 'jv1', g: '保命', t: 'V1：停，还是飞', s: '同一个故障，两种相反的答案', min: 3,
      why: ['这一课会飞两次。同样是发动机坏了，<b>V1 之前必须停，V1 之后必须飞</b>。',
        '原因很简单：V1 之前刹车还停得住；过了 V1，剩下的跑道不够停了，而一台发动机足够让你飞起来。',
        '一台停了，另一台会把机头往坏的那边推。<b>踩活着的那一侧脚舵</b>，把机头顶回来。然后先飞稳，至少 400 英尺以上再去处理故障。'],
      init: S => { on(S); S.assist.rudder = false; place(S, { type: 'jet', n: 250, kt: 70, flap: 1, thr: 1 }); },
      steps: [
        { say: '第一次：速度 70 节，正在加速，V1 是 125。准备好。', ok: S => S.ias > 100, hold: .05 },
        { say: '左发着火！还没到 V1：<b>停</b>。推力收光，反推，刹车。', alarm: 1, hi: 'thr', on: S => { S.fail.side = 1; }, ok: S => S.gs < 4, hold: .3, no: S => S.airT > 1 ? '飞起来了。V1 之前坏了一台，应该果断停在跑道上。' : runEnd(S), tip: '推力拉到底，按住刹车，再点反推。' },
        { say: '停住了。真机上这时会叫消防车，由机长决定要不要撤离。', tap: '再来一次，这回在 V1 之后' },
        { say: '第二次：速度 118，马上到 V1……', on: S => { on(S); S.assist.rudder = false; place(S, { type: 'jet', n: 1100, kt: 116, flap: 1, thr: 1 }); }, ok: S => S.ias > 127, hold: .05 },
        { say: '左发停了！已经过 V1：<b>继续飞</b>。踩右舵守住中线，130 节抬轮。', alarm: 1, hi: 'rud', on: S => { S.fail.side = 1; }, ok: S => S.airT > 1.5, hold: .1, no: S => S.ground && S.ctl.thr < .3 && S.ias < 118 ? '过了 V1 再刹车，会冲出跑道尽头。V1 之后只有一个答案：飞。' : runEnd(S), tip: S => S.ias > 128 ? '拉杆，慢一点，抬到 12 度。' : '右舵踩住。' },
        { say: '离地了。收轮，机头 10 到 12 度，速度守在 135 到 155。右舵别松。', hi: 'gear', tgt: { ias: [133, 158] }, ok: S => S.ctl.gear == 0 && S.agl > 100, hold: .5, no: S => S.ground ? '掉回跑道了。先保住速度，机头别抬太高。' : '' },
        { say: '先飞飞机，爬到 800 英尺再说。小球偏哪边就踩哪边。', hi: 'ias', tgt: { ias: [133, 160] }, ok: S => S.agl > 800, hold: .2, no: S => S.ground ? '掉下来了。单发时速度就是命，低于 V2 就要低头。' : '', tip: S => S.ias < 134 ? '低于 V2 了，机头放低一点。' : S.ias > 165 ? '可以再抬一点头。' : '很好，稳住。' }],
      tick: (S, c) => { if (c.i == 1) { if (S.ctl.thr < .1 && c.m.r == null) c.m.r = c.t; } if (c.i > 4) { c.m.mn = Math.min(c.m.mn ?? 999, S.ias); c.m.of = Math.max(c.m.of || 0, abs(ang(S.hdg, 0))); } },
      end: (S, c) => [`第一次：<b>${(c.m.r ?? 0).toFixed(1)}</b> 秒后收光推力，停住了。`, `第二次：单发爬升最低 <b>${c.m.mn | 0}</b> 节，航向最多偏了 <b>${c.m.of | 0}</b> 度。`, '机长在 V1 时会把手从推力杆上拿开，就是为了防止自己临时反悔。']
    },
    {
      id: 'jap', g: '基础', t: '自动驾驶', s: '它很听话，但只做你设定的事', min: 4,
      why: ['客机大部分时间是自动驾驶在飞。飞行员转面板上的旋钮，告诉它<b>航向、高度、速度</b>。',
        '它不会思考。你设错了，它就老老实实飞错。所以每转一个旋钮，都要<b>看仪表确认它真的照做了</b>。',
        '不喜欢它在干什么，就断开，自己飞。随时都可以。'],
      init: S => { on(S); place(S, { type: 'jet', n: -9000, alt: 5000, kt: 230, thr: .25 }); S.athr = 230; S.ap = { on: false, hdg: 0, alt: 5000, spd: 230 }; },
      steps: [
        { say: '画面下方是自动驾驶面板。先点<b>接通</b>。', ap: 1, ok: S => S.ap.on, hold: 1 },
        { say: '把航向设到 090，看它自己压坡度转过去。', ap: 1, hi: 'hdg', tgt: { hdg: 90 }, ok: S => S.ap.on && S.ap.hdg == 90 && hd(S, 90, 6), hold: 1.5, tip: '点航向的加号，一次 10 度。' },
        { say: '把高度设到 7000。注意看升降和高度，确认它真的在爬。', ap: 1, hi: 'alt', tgt: { alt: [6900, 7100] }, ok: S => S.ap.on && S.ap.alt == 7000 && near(S.alt, 7000, 150), hold: 1, tip: '点高度的加号，一次 1000 英尺。' },
        { say: '速度设到 210。自动推力会自己收油。', ap: 1, hi: 'ias', tgt: { ias: [203, 217] }, ok: S => S.ap.on && S.ap.spd == 210 && near(S.ias, 210, 7), hold: 1.5 },
        { say: '突然有飞机靠近，管制让你立刻左转。<b>断开自动驾驶</b>，手动压到左坡度 25 度。', alarm: 1, ap: 1, tgt: { bank: [-34, -18] }, ok: S => !S.ap.on && S.bank < -17, hold: 1.5, tip: '先点断开，再压侧杆。动侧杆也会让它断开。' },
        { say: '避开了。改平，再把自动驾驶接回来。', ap: 1, ok: S => S.ap.on && abs(S.bank) < 12, hold: 1.5 }],
      end: () => ['自动驾驶减轻的是手上的活，不是脑子里的活。', '法航 447 的教训：自动驾驶在高空突然断开时，机组没认出飞机已经失速。手动飞行和看懂仪表，永远不能丢。']
    },
    {
      id: 'jland', g: '起降', t: '客机进近和着陆', s: '1000 英尺没稳定就复飞', min: 4,
      why: ['客机的规矩叫<b>稳定进近</b>：到离地 1000 英尺时，起落架放好、襟翼到位、速度对、位置对。<b>缺一样就复飞</b>，没有商量。',
        '自动推力帮你管速度，每放一档襟翼，目标速度自动往下走，最后是 135 节。你只管把<b>航迹符号</b>压在跑道头上。',
        '离地 30 英尺轻轻抬 2 度左右，听到“收油门”就把推力拉到底。接地后反推、刹车，扰流板会自动打开，把飞机压在跑道上。'],
      init: S => { on(S); fin('jet', S, -11500, { kt: 165, flap: 2, thr: .2 }); S.athr = 'M'; },
      steps: [
        { say: '已经在下滑线上，大约 6 海里。<b>放起落架</b>。', hi: 'gear', tgt: { ias: [130, 200] }, ok: S => S.ctl.gear == 1, hold: .5 },
        { say: '襟翼 3 档，再到“全”。每放一档先看速度：3 档 185，全 177 以下。', hi: 'flap', tgt: { ias: [130, 177] }, ok: S => S.ctl.flap == 4, hold: .5 },
        { say: S => S.agl > 1000 ? jetFinal(S) : '1000 英尺检查……', live: 1, hi: 'ias', tgt: { ias: [130, 145] }, ok: S => S.agl < 1000, hold: .05 },
        { say: S => '1000 英尺，稳定，继续。' + jetFinal(S), live: 1, on: (S, c) => { const p = []; if (S.gear < .99) p.push('起落架没放好'); if (S.flap < .97) p.push('襟翼没到位'); if (!near(S.ias, 135, 14)) p.push(`速度 ${S.ias | 0}`); if (!near(slope(S), 3, .8)) p.push(slope(S) > 3 ? '太高' : '太低'); if (abs(S.e) > 110) p.push('没对准跑道'); c.m.un = p.join('、'); }, tgt: { ias: [130, 145] }, ok: S => S.agl < 45, hold: .02, no: (S, c) => c.m.un ? `1000 英尺检查没通过：${c.m.un}。按规矩这时必须复飞。下次早一点放轮、放襟翼，早一点修正。` : S.agl < 60 && S.n < -400 ? '太低了，会落在跑道外面。' : S.n > 1300 ? '飞过接地区了，剩下的跑道不够。真飞必须复飞。' : '' },
        { say: '30，20……<b>收油门</b>！推力拉到底，轻轻抬 2 度。', hi: 'thr', ok: S => S.contacts > 0, hold: .02, no: S => S.n > 1700 ? '飘得太远了。推力要收光，机头别抬太多。' : '', tip: '推力拉到底，机头抬一点点，等它自己落。' },
        { say: '接地。机头放下，<b>反推</b>，按住刹车，脚舵守中线。', hi: 'rev', ok: S => S.gs < 25 && S.ground, hold: .5, no: runEnd }],
      tick: (S, c) => { if (c.i >= 3 && !S.ground) { c.m.a = Math.max(c.m.a || 0, abs(S.ias - 135)); } if (S.ctl.rev && S.ground) c.m.rv = 1; },
      end: (S, c) => [...tdLines(S), `1000 英尺以后，速度最多偏了 <b>${c.m.a | 0}</b> 节。${c.m.rv ? '' : '这次没用反推，湿滑跑道上差别会很大。'}`]
    },
    {
      id: 'jtcas', g: '保命', t: '空中避撞', s: '听机器的，不听管制的', min: 2,
      why: ['两架飞机快要相撞时，双方的 <b>TCAS</b> 会互相商量好：一架往上，一架往下。',
        '所以规矩非常硬：<b>它说什么就做什么，哪怕管制员喊的正好相反</b>。5 秒内开始动作。',
        '2002 年德国乌伯林根上空，一架听了 TCAS，另一架听了管制，两架都往下，撞在了一起。这条规矩就是那时写死的。'],
      init: S => { on(S); place(S, { type: 'jet', n: -9000, alt: 12000, kt: 270, thr: .35 }); S.athr = 270; S.ap = { on: true, hdg: 0, alt: 12000, spd: 270 }; S.tr = { n: 7200, e: 120, h: S.h - 25, hdg: 180, v: 150, vz: 0, ty: 'jet' }; },
      steps: [
        { say: '自动驾驶接通，平飞。地图上那个菱形是另一架飞机，正对着你来。', ok: S => S.tr.n - S.n < 11500, hold: .1 },
        { say: '“Traffic, traffic”。有飞机靠近，先往窗外找，手放到侧杆上，还不要动。', ok: S => S.tr.n - S.n < 7800, hold: .1 },
        { say: '“<b>Climb, climb！</b>”管制却说：“下降到一万一。”你怎么做？', alarm: 1, on: (S, c) => { c.m.h = S.alt; }, tgt: { vs: [1500, 2600] }, hi: 'vsi', ok: S => S.vs > 1350, hold: 2, tip: '拉侧杆，让升降指到绿色范围。自动驾驶会断开。', no: S => S.vs < -700 ? '你下降了，对方的 TCAS 也在让它下降，两架会撞到一起。永远听 TCAS。' : S.tr.n - S.n < 0 && abs(S.alt - S.tr.h * FT) < 350 ? '反应太慢，两架擦肩而过，只差一点点。' : '' },
        { say: '守住绿色范围，每分钟 1500 到 2500 英尺，别拉过头。', hi: 'vsi', tgt: { vs: [1500, 2600] }, ok: S => S.tr.n < S.n - 200, hold: .1, no: S => S.vs < -500 ? '还没解除就下降了。要等它说解除冲突。' : '' },
        { say: '“Clear of conflict”，解除了。回到 12000 英尺，告诉管制：刚才执行了 TCAS 指令。', hi: 'alt', tgt: { alt: [11800, 12250] }, ok: S => near(S.alt, 12000, 260) && abs(S.vs) < 900, hold: 1.5 }],
      tick: (S, c) => { const t = S.tr; t.n -= t.v * c.dt; if (c.i >= 2) { t.vz += (-7.5 - t.vz) * c.dt * .4 * (t.n > S.n - 400 ? 1 : 0); } if (c.i == 4) t.vz *= .97; t.h += t.vz * c.dt; if (c.i == 2 && c.m.r == null && S.vs > 700) c.m.r = c.t; if (c.i >= 2) { const d = Math.hypot(t.n - S.n, t.e - S.e); if (d < (c.m.d ?? 1e9)) { c.m.d = d; c.m.v = abs(S.alt - t.h * FT); } } },
      end: (S, c) => [`警告后 <b>${(c.m.r ?? 0).toFixed(1)}</b> 秒开始爬升，标准是 5 秒以内。`, `两架飞机交错时，上下差了 <b>${c.m.v | 0}</b> 英尺。不躲的话，只差不到 100 英尺。`]
    },
    {
      id: 'jdep', g: '保命', t: '高空失压', s: '先戴自己的面罩，再冲下去', min: 4,
      why: ['35000 英尺的空气太稀薄，<b>人清醒的时间可能不到一分钟</b>，而且你不会觉得难受，只会变得迷糊、开心，然后昏过去。',
        '所以第一步永远是<b>戴上自己的氧气面罩</b>，再做别的。乘客广播说“先给自己戴”，道理一样。',
        '然后尽快降到 <b>10000 英尺</b>，那里能正常呼吸：推力收光、减速板全开、低头冲下去。'],
      init: S => { on(S); place(S, { type: 'jet', n: -9000, alt: 35000, kt: 262, thr: .85 }); S.athr = 262; S.ap = { on: true, hdg: 0, alt: 35000, spd: 262 }; S.o2 = 0; },
      steps: [
        { say: '35000 英尺巡航，自动驾驶在飞。外面零下五十多度。', ok: () => 1, hold: 4 },
        { say: '砰的一声，座舱起雾了，座舱高度警告！第一件事？', alarm: 1, pick: [['马上推杆下降', '先别动杆。没有氧气，你可能还没降下去就迷糊了。'], ['戴上氧气面罩', ''], ['广播通知乘客', '客舱面罩会自动掉下来。先救能开飞机的人。']], hold: .1, no: (S, c) => c.t > 40 ? '40 秒过去了，你开始觉得很开心、很困……然后就没有然后了。面罩永远是第一件事。' : '' },
        { say: '面罩戴好了。推力收光，减速板全开，低头下降。', hi: 'spoil', on: S => { S.o2 = 1; }, ok: S => S.ctl.thr < .08 && S.ctl.spoil > 0 && S.vs < -3500, hold: 1.5, tip: S => S.ctl.thr > .08 ? '推力杆拉到底。' : !S.ctl.spoil ? '点“减速板”。' : '推杆，让每分钟下降超过 4000 英尺。' },
        { say: '保持下降，速度靠近红线但别进去。高空看马赫数，低空看空速。', hi: 'ias', tgt: { ias: [270, 345] }, ok: S => S.alt < 13500, hold: .1, tip: S => S.vs > -3500 ? '再低头一点，每分钟 5000 英尺以上才够快。' : '保持，注意别进红区。' },
        { say: '快到了，开始改平。守住 10000 英尺，收回减速板，加推力。', hi: 'alt', tgt: { alt: [9700, 10400] }, ok: S => near(S.alt, 10050, 450) && abs(S.vs) < 700 && S.ctl.spoil == 0 && S.ctl.thr > .12, hold: 3, no: S => S.alt < 8300 ? '冲过头了，山区可能会撞地。大约提前 2000 英尺开始改平。' : '', tip: S => S.ctl.spoil ? '收回减速板。' : S.ctl.thr < .12 ? '把推力加到 30% 左右。' : '机头放平，稳住。' }],
      tick: (S, c) => { if (c.i == 1) c.m.o = c.t; if (c.i == 2) c.m.t0 ??= S.t; if (c.i == 3 || c.i == 2) { c.m.x = Math.max(c.m.x || 0, S.ias - root.Jets.vmax(S)); c.m.t1 = S.t; } },
      no: S => S.mach > .9 || S.ias > 385 ? '严重超速，飞机结构可能会坏。冲得快，但要停在红线外面。' : '',
      end: (S, c) => [`<b>${c.m.o.toFixed(0)}</b> 秒戴好面罩，用 <b>${((c.m.t1 - c.m.t0) / 60).toFixed(1)}</b> 分钟从 35000 降到 13500。`, c.m.x > 3 ? `中途超速 <b>${c.m.x | 0}</b> 节，下次低头少一点。` : '全程没有超速。', '乘客头上的面罩大约能撑十几分钟，刚好够飞机下来。']
    }];

  const FTR = [
    {
      id: 'ffeel', g: '基础', t: '战斗机的手感', s: '滚转、加力、减速板', min: 3,
      why: ['这是一架 10 吨、单发带加力的战斗机，数据接近 F-16。它天生不稳定，全靠电脑每秒几十次地修正，人只管说想去哪。',
        '你会马上感觉到两件事：<b>滚转飞快</b>，一秒能转大半圈；<b>推力大得吓人</b>。推力杆推过 90% 就点燃<b>加力</b>，直接往尾喷口里喷油，非常猛，也非常费油。',
        '前面玻璃上的绿字叫<b>平显</b>：左边是速度，右边是高度，中间小圈是航迹符号，指着你真正要去的地方。这里只学飞行，不涉及武器。'],
      init: S => { on(S); place(S, { type: 'ftr', n: -9000, alt: 12000, kt: 350, thr: .55 }); },
      steps: [
        { say: '往左压，转到 60 度左右松手。它会停在那里。', hi: 'stick', tgt: { bank: [-75, -45] }, ok: S => free(S) && S.bank < -42 && S.bank > -80, hold: 1.5, tip: '轻轻拖一下就够，它很灵。' },
        { say: '改平。', hi: 'stick', tgt: { bank: [-6, 6] }, ok: S => abs(S.bank) < 8 && free(S), hold: 1.5 },
        { say: '来一个横滚：手指往右拖到底别松，转满一整圈再松手。', hi: 'stick', ok: (S, c) => c.m.roll > 330, hold: .05 },
        { say: '机翼改平，机头放回天地线。', hi: 'stick', tgt: { bank: [-6, 6] }, ok: S => abs(S.bank) < 8 && abs(S.pitch) < 7, hold: 1.5 },
        { say: '推力推到底，点燃加力！看平显左边的速度。', hi: 'thr', ok: S => S.ab > .8 && S.ias > 470, hold: .1, tip: '推过 90% 才有加力。' },
        { say: '推力收到底，打开减速板，把速度降回 350 以下。', hi: 'spoil', ok: S => S.ctl.spoil > 0 && S.ias < 350, hold: .1 },
        { say: '收回减速板，推力放到 55% 左右。', hi: 'thr', ok: S => S.ctl.spoil == 0 && S.ctl.thr > .3 && S.ctl.thr < .88, hold: 1 }],
      tick: (S, c) => { if (c.i == 2) c.m.roll = Math.max(0, (c.m.roll || 0) + S.p * 57.3 * c.dt); if (c.i == 4) { if (S.ab > .5) c.m.t = (c.m.t || 0) + c.dt; } c.m.v = Math.max(c.m.v || 0, S.ias); },
      end: (S, c) => [`开加力 <b>${(c.m.t || 0).toFixed(0)}</b> 秒，最快到了 <b>${c.m.v | 0}</b> 节。`, '加力全开时，油耗是平时的好几倍，几分钟就能烧光机内的油。所以它只在起飞和拼命时用。']
    },
    {
      id: 'fto', g: '起降', t: '加力起飞', s: '十几秒离地，然后竖着上去', min: 2,
      why: ['战斗机推力差不多等于自己的重量，加力起飞只要十几秒。但好日子也短：<b>起落架限速 300 节</b>，离地后几秒就到，要马上收轮。',
        '抬轮大约在 <b>145 节</b>，机头抬到 8 到 10 度，让它自己离地。'],
      init: S => { on(S); place(S, { type: 'ftr', n: 60 }); },
      steps: [
        { say: '推力推到底，加力点燃，脚舵守中线。', hi: 'thr', ok: S => S.ab > .6 && S.gs > 30, hold: .1 },
        { say: '145 节，轻轻拉到 8 到 10 度。', hi: 'stick', tgt: { ias: [140, 170] }, ok: S => S.airT > 1, hold: .05, no: S => abs(S.e) > 26 && S.ground ? '偏出跑道了。加速这么快，脚舵只能轻点。' : S.n > 3000 && S.ground ? '跑道用完了还没离地，到 145 节就要拉杆。' : '' },
        { say: '马上收起落架！300 节之前要收好。', hi: 'gear', ok: S => S.gear < .02, hold: .05, no: S => S.gear > .3 && S.ias > 330 ? '起落架超速了，舱门会被吹坏。离地后第一件事就是收轮。' : '' },
        { say: '平着加速到 350 节。', hi: 'ias', ok: S => S.ias > 350, hold: .05 },
        { say: '拉杆，把机头抬到 45 度以上，看高度疯涨。', hi: 'stick', ok: S => S.pitch > 42, hold: 2, tip: '手指往下拖，抬到位就松手。' },
        { say: '爬过 10000 英尺，推杆慢慢改平，推力收到 60%。', hi: 'alt', ok: S => S.alt > 9000 && abs(S.vs) < 2500 && S.ctl.thr < .88, hold: 1.5, tip: S => S.alt < 9000 ? '继续爬。' : '推杆到平飞，同时收推力。' }],
      tick: (S, c) => { if (S.ground) { c.m.d = S.n - 60; c.m.s = S.t; } c.m.vs = Math.max(c.m.vs || 0, S.vs); if (S.alt < 10000) c.m.t = S.t; },
      end: (S, c) => [`滑跑 <b>${c.m.d | 0}</b> 米，用了 <b>${c.m.s.toFixed(0)}</b> 秒。`, `最大爬升率每分钟 <b>${Math.round(c.m.vs / 1000)}</b> 千英尺，从松刹车到 10000 英尺用了 <b>${c.m.t | 0}</b> 秒。客机要好几分钟。`]
    },
    {
      id: 'fg', g: '保命', t: '过载和黑视', s: '飞机撑得住 9G，人不一定', min: 3,
      why: ['急转弯时你会变“重”。6G 就是身体重了六倍，血往腿上沉，脑子缺血：先是<b>看不见边缘，再变黑，最后昏过去</b>，这叫过载昏迷。',
        '飞行员靠<b>抗荷服</b>和绷紧腿、憋气发力来对抗，撑到 9G 也只能维持很短时间。昏过去醒来要十几秒，低空根本来不及。',
        '看到视野变窄，唯一正确的动作：<b>立刻松杆</b>。'],
      init: S => { on(S); place(S, { type: 'ftr', n: -9000, alt: 12000, kt: 430, thr: .9 }); },
      steps: [
        { say: '先热身。向左滚到 70 度左右，拉杆到 <b>4G</b>，转 90 度。真飞行员每次出动也先做这个。', hi: 'stick', tgt: { g: [3, 5] }, ok: (S, c) => c.m.tn > 85, hold: .05, tip: S => S.nz < 3 ? '再拉一点，看 G 表到 4。' : abs(S.bank) < 50 ? '坡度不够，再压一点。' : '保持。' },
        { say: '改平，喘口气，让血回来。', hi: 'stick', ok: S => abs(S.bank) < 12 && S.gl < .05, hold: 2.5 },
        { say: '来真的：开加力，滚到 80 度，拉到 <b>6 到 7G</b>，转够 150 度。看视野怎么变。', hi: 'stick', tgt: { g: [5.7, 7.4] }, on: (S, c) => { c.m.tn = 0; }, ok: (S, c) => c.m.tn > 150, hold: .05, no: S => S.gloc > 0 ? '你昏过去了。飞机没人管，地面在下面等着。视野一变窄就要松杆，别硬撑。' : '', tip: S => S.gl > .7 ? '视野快没了，松一点杆！' : S.nz < 5.5 ? '再拉一点，看 G 表。' : S.vs < -6000 ? '机头掉下去了，坡度回一点。' : '绷住，看着视野。' },
        { say: '松杆，改平。等视野完全恢复，再做下一个动作。', hi: 'stick', ok: S => S.gl < .05 && abs(S.bank) < 15, hold: 2 }],
      tick: (S, c) => { let d = ang(S.hdg, c.m.h ?? S.hdg); c.m.h = S.hdg; if (S.nz > 2.5 && (c.i == 0 || c.i == 2)) c.m.tn = (c.m.tn || 0) + abs(d); c.m.g = Math.max(c.m.g || 0, S.nz); c.m.l = Math.max(c.m.l || 0, S.gl); if (c.i == 2) c.m.v = S.ias; },
      end: (S, c) => [`最大过载 <b>${c.m.g.toFixed(1)}G</b>，视野最多收窄了 <b>${Math.min(100, c.m.l * 100) | 0}%</b>。`, `转完时速度 <b>${c.m.v | 0}</b> 节。拉得越狠，速度掉得越快，这就是空战里说的“能量”。`]
    },
    {
      id: 'floop', g: '基础', t: '斤斗', s: '用速度换高度，再换回来', min: 2,
      why: ['斤斗是一个竖着的圆。往上爬时，<b>速度变成高度</b>；翻过顶冲下来，高度又变回速度。',
        '进入前要两样东西：<b>足够的速度</b>（400 节以上）和<b>足够的高度</b>。一开始拉 5G 左右，到顶上速度小了，拉轻一点，下来再拉重。',
        '最要命的错误是高度不够。每次特技前都要先算好：<b>最低点离地还剩多少</b>。'],
      init: S => { on(S); place(S, { type: 'ftr', n: -9000, alt: 12000, kt: 420, thr: .88 }); },
      steps: [
        { say: '速度 420，高度 12000，都够。机翼保持水平，开加力，拉杆到 5G。', hi: 'stick', tgt: { g: [4, 6] }, ok: S => S.pitch > 55, hold: .05, no: (S, c) => 0, tip: '手指往下拖到大半，保持不动。' },
        { say: '一直拉着，别松。看天地线从头顶后面出现。', hi: 'stick', tgt: { g: [2.5, 6] }, ok: S => abs(S.bank) > 120 && S.pitch < 12, hold: .05, tip: '还要拉，松了就画不成圆。' },
        { say: '倒着过顶了，绿色的地在头顶。继续拉，推力收到 50%。', hi: 'thr', ok: S => S.pitch < -55, hold: .05, tip: '保持拉杆，机头往下转。' },
        { say: '直冲向下，速度涨得很快。拉到 5G，改出到平飞。', hi: 'stick', tgt: { g: [4, 7] }, ok: S => abs(S.bank) < 40 && S.pitch > -6 && S.vs > -3500, hold: .3, no: S => S.gloc > 0 ? '拉得太猛，昏过去了。' : '' },
        { say: '改平，松一口气。', hi: 'stick', ok: S => abs(S.bank) < 12 && abs(S.pitch) < 14, hold: 1 }],
      tick: (S, c) => { c.m.hi = Math.max(c.m.hi || 0, S.alt); if (c.i >= 2) c.m.lo = Math.min(c.m.lo ?? 1e9, S.alt); c.m.mn = Math.min(c.m.mn ?? 999, S.ias); c.m.g = Math.max(c.m.g || 0, S.nz); c.m.v = Math.max(c.m.v || 0, S.ias); },
      no: S => S.agl < 1500 ? '改出太晚，高度快用完了。冲下来时要早点拉，或者从更高的地方开始。' : S.gloc > 0 ? '过载太大，昏过去了。5G 左右就够。' : '',
      end: (S, c) => [`圆的高度大约 <b>${Math.round((c.m.hi - Math.min(12000, c.m.lo)) / 100) * 100}</b> 英尺，顶上最慢 <b>${c.m.mn | 0}</b> 节，最大 <b>${c.m.g.toFixed(1)}G</b>。`, `最低点是 <b>${c.m.lo | 0}</b> 英尺，进入时是 12000。${c.m.lo < 11500 ? '比进入时低，所以低空做这个会撞地。' : '守住了进入高度。'}`]
    },
    {
      id: 'fjoin', g: '基础', t: '编队靠拢', s: '难的不是追上，是停在旁边', min: 4,
      why: ['战斗机从不单飞，要跟长机编队。最容易犯的错是<b>冲得太快，刹不住</b>，直接撞上去。',
        '看平显上的<b>接近率</b>：你比它快多少节。远的时候快 50 节没问题，越近就要越慢，到旁边时正好是零。',
        '口诀：距离剩多少个 100 米，接近率就不超过多少个 10 节。快了就开减速板，别犹豫。'],
      init: S => { on(S); place(S, { type: 'ftr', n: -11000, e: 40, alt: 10000, kt: 330, thr: .5 }); S.tr = { n: -9300, e: 0, h: S.h + 3, hdg: 0, v: 0, ty: 'ftr' }; S.tr.v = Math.hypot(S.vn, S.ve) / 330 * 320; S.close = 1; },
      steps: [
        { say: '长机在正前方 1700 米，320 节。加点推力，比它快 40 节左右追上去。', hi: 'thr', ok: S => S.dist < 900, hold: .05, tip: S => S.cl < 15 ? '太慢了，推力加到 60% 左右。' : '很好，对准它。', no: S => abs(S.e) > 900 || abs(S.h - S.tr.h) > 500 ? '跟丢了长机。机头始终对着它。' : '' },
        { say: '900 米了，把接近率减到 30 节左右。', hi: 'thr', ok: S => S.dist < 450 && S.cl < 45, hold: .05, no: S => S.dist < 260 && S.cl > 60 ? '冲得太快，来不及停，险些撞上。远的时候就要开始减速。' : '', tip: S => S.cl > 45 ? '快了：收推力，不够就开减速板。' : S.cl < 5 ? '又太慢了，补一点。' : '刚好。' },
        { say: '接近率减到 10 节左右，慢慢挪到 150 米以内。', hi: 'thr', ok: S => S.dist < 170 && S.cl < 25, hold: .05, no: S => S.dist < 45 ? '太近了，会撞上。' : S.n > S.tr.n + 40 ? '冲到长机前面去了，这叫“超越”。快了就早点收推力、开减速板。' : '', tip: S => S.cl > 25 ? '太快：减速板！' : S.cl < 3 ? '停住了，补一点点推力。' : '慢慢来。' },
        { say: '就停在这里，跟它一样快，保持 60 到 220 米，8 秒。', hi: 'thr', ok: S => S.dist > 55 && S.dist < 230 && abs(S.cl) < 14, hold: 8, keep: 1, no: S => S.dist < 35 ? '太近了，会撞上。' : S.n > S.tr.n + 60 ? '冲到长机前面去了。' : '', tip: S => S.cl > 8 ? '还在往前冲，收一点。' : S.cl < -8 ? '掉队了，补一点。' : '漂亮，稳住。' }],
      tick: (S, c) => { const t = S.tr; t.n += t.v * c.dt; S.dist = Math.hypot(t.n - S.n, t.e - S.e, t.h - S.h); S.cl = (S.vn - t.v) * KT; c.m.mx = Math.max(c.m.mx || 0, S.dist < 500 ? S.cl : 0); c.m.mn = Math.min(c.m.mn ?? 9999, S.dist); },
      end: (S, c) => [`最近距离 <b>${c.m.mn | 0}</b> 米，500 米以内最大接近率 <b>${c.m.mx | 0}</b> 节。`, '真的密集编队，翼尖只隔一两米，靠的就是这种一点一点的小修正。']
    },
    {
      id: 'fland', g: '起降', t: '过顶着陆', s: '300 节飞过跑道，急转弯减速', min: 5,
      why: ['战斗机常用<b>过顶进场</b>：300 节、1500 英尺沿跑道飞过去，到中段猛地压坡度左转 180 度。急转弯会消耗速度，转完正好慢到能放轮。',
        '它不看速度落地，看<b>迎角</b>：保持 <b>11 度</b>左右，最多 13 度。重了就自动飞快一点，轻了就慢一点，永远合适。',
        '接地后机头别急着放下，保持 11 到 13 度，用整个机身当减速伞，90 节左右再放下来刹车。'],
      init: S => { on(S); place(S, { type: 'ftr', n: -5200, alt: 1500, kt: 300, thr: .42 }); },
      steps: [
        { say: '沿跑道飞进来，保持 1500 英尺、300 节。', hi: 'ias', tgt: { ias: [280, 320], alt: [1350, 1700] }, ok: S => S.n > 900, hold: .05, tip: S => S.ias > 320 ? '收一点推力。' : S.ias < 280 ? '加一点推力。' : '对准跑道飞过去。' },
        { say: '到中段了：推力收到 30%，左滚 60 到 70 度，拉 2 到 3G，转到航向 180。', hi: 'stick', tgt: { hdg: 180, g: [2, 3.6] }, ok: S => hd(S, 180, 14) && abs(S.bank) < 25, hold: .5, tip: S => hd(S, 180, 30) ? '改平。' : S.bank > -45 ? '坡度再大一点。' : '拉住杆，别掉高度。', no: S => S.agl < 700 ? '转弯时掉了太多高度。坡度大就要拉得更多。' : '' },
        { say: '速度低于 300，放起落架。往南飞，保持 1500 英尺，减到 200 节左右。', hi: 'gear', tgt: { hdg: 180, alt: [1300, 1750], ias: [180, 230] }, ok: S => S.gear > .99 && S.ias < 235 && S.n < -2800, hold: .1, tip: S => S.ias > 298 ? '还快，开减速板。' : S.gear < .5 ? '放起落架。' : S.ias > 235 ? '减速板开着，慢下来。' : S.ias < 175 ? '加点推力。' : '继续往南，跑道退到左后方再转。' },
        { say: '左转对准跑道，边转边降。迎角守在 11 度左右，坡度 35 度上下。', hi: 'aoa', tgt: { hdg: 0, aoa: [9, 13] }, ok: S => hd(S, 0, 14) && abs(S.e) < 330 && S.n < -1300, hold: .3, no: S => S.agl < 180 ? '太低了。转弯时要看着高度，1000 英尺左右转过一半。' : '', tip: S => S.alpha > 13.5 ? '迎角大了，加推力。' : S.vs > -300 ? '可以开始下降了，机头放低一点。' : S.vs < -2200 ? '下沉太快，加推力。' : '看着跑道转。' },
        { say: S => { const g = slope(S), x = S.e; return S.alpha > 13.5 ? '迎角太大：加推力！' : abs(x) > 25 && abs(x) > (400 - S.n) * .012 ? (x < 0 ? '偏左，往右修一点。' : '偏右，往左修一点。') : g > 3.6 ? '偏高：收一点推力。' : g < 2.4 ? '偏低：加推力，别拉杆。' : S.alpha < 8.5 ? '快了：收一点推力，迎角回到 11。' : '迎角、下滑线都好。航迹符号压在跑道头。'; }, live: 1, hi: 'aoa', tgt: { aoa: [9, 13] }, ok: S => S.agl < 35, hold: .02, no: S => S.agl < 60 && S.n < -450 ? '太低了，会落在跑道外面。' : S.n > 1500 ? '飞过头了，应该复飞。' : '' },
        { say: '轻轻拉平一点，推力慢慢收光，让主轮接地。', hi: 'thr', ok: S => S.contacts > 0, hold: .02, no: S => S.n > 1900 ? '飘得太远了。' : '' },
        { say: '接地。推力收光，拉住杆，让机头保持 10 度左右，用机身减速。', hi: 'stick', ok: S => S.gs < 100, hold: .05, no: runEnd, tip: S => S.pitch < 6 ? '机头已经放下了，那就直接刹车。' : '别超过 13 度，会擦尾。' },
        { say: '机头放下，刹车停住。', hi: 'brake', ok: S => S.gs < 20, hold: .3, no: runEnd }],
      tick: (S, c) => { if (c.i == 4) c.m.a = Math.max(c.m.a || 0, S.alpha); if (c.i == 1) c.m.g = Math.max(c.m.g || 0, S.nz); },
      end: (S, c) => [...tdLines(S), `五边最大迎角 <b>${c.m.a.toFixed(1)}</b> 度，接地迎角 <b>${S.td.aoa.toFixed(1)}</b> 度，急转弯拉了 <b>${c.m.g.toFixed(1)}G</b>。`]
    },
    {
      id: 'fej', g: '保命', t: '弹射决断', s: '飞机可以再造，你不行', min: 3,
      why: ['单发战斗机发动机停了，又滑不回机场，就只剩一条路：<b>弹射</b>。座椅会在几秒内把人送出去、打开伞。',
        '难的不是拉手柄，是<b>做决定</b>。军方的建议是：能控制时，<b>离地 2000 英尺以上</b>就要走；已经失控，6000 英尺以上就要走。',
        '一项对美国空军 1993 到 2013 年事故的研究发现，超过一半的机组拖到低于建议高度才弹。总想着“再试一次”，是最大的危险。'],
      init: S => { on(S); place(S, { type: 'ftr', n: 9500, e: 1500, hdg: 20, alt: 5500, kt: 330, thr: .6 }); },
      steps: [
        { say: '巡航中，机场在身后 6 公里以外。', ok: () => 1, hold: 3 },
        { say: '发动机停了！拉杆，<b>用速度换高度</b>，再稳在 210 节左右滑翔。', alarm: 1, on: (S, c) => { S.fail.engine = true; c.m.h = S.alt; }, hi: 'ias', tgt: { ias: [195, 235] }, ok: S => S.ias < 240 && S.ias > 185, hold: 2, tip: S => S.ias > 240 ? '抬头，拿速度换高度。' : '慢了，低一点头。' },
        { say: '高度还够，试一次重启。只试这一次。', tgt: { ias: [195, 235] }, btns: ['推力杆收到底，再推到慢车', '启动动力装置：开'], hold: 1.2 },
        { say: '没点着，滑不回去了。<b>前面偏左有座小镇</b>。左右转都行，让机头离开它，对着没人的田野。', tgt: { ias: [185, 240] }, hi: 'hdg', on: (S, c) => { c.m.hd = S.hdg; }, ok: (S, c) => abs(ang(S.hdg, c.m.hd)) > 45 && abs(S.bank) < 15, hold: 1, no: S => S.agl < 2000 ? '低于 2000 英尺还在转弯。决定做得太晚了，建议高度已经过了。' : '', tip: '压 30 度坡度，转 50 度左右再改平。' },
        { say: '机翼水平，速度稳定，2000 英尺以上：条件都好。<b>弹射！</b>', alarm: 1, tgt: { ias: [180, 250] }, btns: ['拉弹射手柄'], hold: .3, no: S => S.agl < 2000 ? '过了 2000 英尺还没拉。越低，伞越可能来不及打开。下次早点决定。' : '' }],
      tick: (S, c) => { if (c.i == 4) { c.m.a = S.agl; c.m.b = abs(S.bank); c.m.v = S.ias; } c.m.top = Math.max(c.m.top || 0, S.alt); },
      end: (S, c) => { S.eject = 1; return [`离地 <b>${c.m.a | 0}</b> 英尺弹出，坡度 <b>${c.m.b | 0}</b> 度，速度 <b>${c.m.v | 0}</b> 节。伞开了，人安全落地。`, `停车后你用速度换来了 <b>${Math.max(0, c.m.top - c.m.h) | 0}</b> 英尺高度，也就多了这些时间来想。`, '飞机没了可以再造。能救命的，是起飞前就想好“低于多少就走”，到时候不再犹豫。']; }
    }];
  JET.forEach(l => l.ty = 'jet'); FTR.forEach(l => l.ty = 'ftr'); list.push(...JET, ...FTR);
  Object.assign(CR, {
    tail: () => '机尾擦到跑道了。抬轮要慢，机头角度别超过 11 度左右。', belly: S => S.fail.side || S.fail.engine ? '没有守住速度和高度，掉回了地面。少了动力，机头要放低一点，先保住速度。' : '起落架没放，机腹着地。着陆前最后一眼永远看三个绿灯。',
    grass: () => '落在了跑道外的草地上。客机太重，轮子会陷进去。'
  });
  const w0 = root.Lessons.warn;
  root.Lessons.warn = S => {
    if (S.type == 'c172') return w0(S); if (S.ground) return ''; const ft = S.type == 'ftr', T = root.Jets.TY[S.type], vm = root.Jets.vmax(S);
    if (S.gloc > 0) return '你昏过去了……'; if (S.gl > .55) return '视野变窄：松杆！';
    if (S.agl < 2500 && S.vsNow < -(1200 + S.agl * (ft ? 4 : 1.6)) && S.agl > 60) return '近地警告：拉起来！';
    if (S.horn) return '迎角保护：加推力，低头'; if (ft && S.alpha > 24) return '迎角到极限了：松杆';
    if (S.ias > vm + 3) return S.gear > .01 && vm == T.Vle ? '起落架超速' : S.ctl.flap && vm == T.Vfe[S.ctl.flap] ? '襟翼超速：减速' : '超速：收推力，抬头';
    if (S.agl < 700 && S.gear < .5 && S.vsNow < -300 && S.ias < (ft ? 230 : 190) && S.airT > 40) return '太低了，起落架没放！'; if (!ft && abs(S.bank) > 38) return '坡度太大：客机一般不超过 30 度'; return '';
  };
  root.Lessons.jetFinal = jetFinal;
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Lessons;
