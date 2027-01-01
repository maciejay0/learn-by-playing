// 飞行课：每课有开场说明、起始状态、一串步骤。Run 负责推进，不碰界面，所以能脱离网页自动试飞。
(function (root) {
  const { place, step, slope, papi, clamp, FT } = root.Sim;
  const ang = (a, b) => ((a - b + 540) % 360) - 180, near = (a, b, d) => Math.abs(a - b) <= d, abs = Math.abs;
  const lvl = S => abs(S.vs) < 250;
  const APP = (S, n, flap, thr) => place(S, { n, alt: Math.tan(3 / 57.2958) * (300 - n) * FT, kt: 66, flap, thr, gamma: -3 });
  // 进近时的实时纠正：先看速度，再看高低，最后看左右
  function onFinal(S) {
    if (S.ias < 58) return '速度低了：稍微低头，补一点油门。';
    const g = papi(S);
    if (S.ias > 76) return '快了：油门收一点，机头别往下扎。';
    if (g >= 4) return '四盏全白，太高了：收油门，保持速度往下落。';
    if (g == 3) return '三白一红，偏高一点：油门收一点点。';
    if (g == 0) return '四盏全红，太低了：现在加油门，先平飞一会儿。';
    if (g == 1) return '一白三红，偏低一点：油门加一点点。';
    const x = -S.e / Math.max(300, 300 - S.n) * 57.3;
    if (abs(S.e) > 12 && abs(x) > .6) return S.e < 0 ? '偏左了：轻轻往右压一点，再回正。' : '偏右了：轻轻往左压一点，再回正。';
    return '很好，保持住。小动作，多观察。';
  }
  const tdSay = f => f < 150 ? '非常轻' : f < 300 ? '正常' : f < 500 ? '有点重' : '很重，真飞机落地后要做重着陆检查';
  function tdLines(S) {
    const t = S.td; if (!t) return [];
    const a = [`接地时每分钟下沉 <b>${Math.max(0, t.fpm)}</b> 英尺，${tdSay(t.fpm)}。`];
    if (t.paved) a.push(`离中线 <b>${abs(t.e).toFixed(0)}</b> 米，离跑道入口 <b>${Math.round(t.n)}</b> 米。`);
    if (S.tdList.length > 1) a.push(`弹跳了 <b>${S.tdList.length - 1}</b> 次。下次拉平时动作再小一点。`);
    return a;
  }

  const L = [
    {
      id: 'feel', g: '基础', t: '四个动作', s: '拉杆、推杆、压坡度、油门，各管什么', min: 3,
      why: ['飞机能动的地方其实只有四样：<b>驾驶杆</b>前后管机头高低，左右管机翼倾斜；<b>脚舵</b>管机头左右；<b>油门</b>管发动机。',
        '最容易搞反的一点：<b>拉杆不等于往上飞</b>。拉杆只是抬头，速度会用掉。真正让你爬得高的是油门。这一课你会亲眼看到。',
        '驾驶杆在右下角，手指往下拖就是拉杆，跟真的一样。松手会自动回中，辅助会帮你稳住当前姿态。'],
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: -3000, alt: 2500, kt: 98, thr: .72, msl: 1 }); },
      steps: [
        { say: '你在 2500 英尺平飞。先看窗外的天地线，记住它在机头上方的位置，这就是平飞的样子。', tap: '记住了' },
        { say: '拉杆：手指慢慢往下拖，让机头高过天地线。', hi: 'stick', ok: S => S.pitch > 7, hold: 1, tip: '拖得再多一点，等姿态仪上的小飞机进到蓝色里。' },
        { say: '保持抬头，别动油门，看空速表。速度在掉，对吧？', hi: 'ias', ok: S => S.pitch > 5 && S.ias < 84, hold: .5, tip: '松手就行，辅助会保持抬头。等速度掉到 84 节以下。' },
        { say: '推杆：手指往上推，让机头低于天地线，速度就回来了。', hi: 'stick', ok: S => S.pitch < -2, hold: 1.5 },
        { say: '回到平飞：把机头放回天地线，升降表接近 0。', hi: 'vsi', tgt: { vs: [-250, 250] }, ok: S => abs(S.vs) < 250, hold: 3, tip: '升降表反应慢半拍。先摆好机头，等两秒再看。' },
        { say: '往左压杆，机翼倾斜到 20 度左右，松手。窗外在转，说明你在转弯。', hi: 'stick', tgt: { bank: [-28, -14] }, ok: S => S.bank < -14 && S.bank > -32, hold: 2.5, tip: '姿态仪顶上的刻度，每格 10 度。' },
        { say: '往右压，把机翼改平。要停止转弯，就得把机翼压回来。', hi: 'stick', tgt: { bank: [-4, 4] }, ok: S => abs(S.bank) < 4, hold: 2 },
        { say: '再往右来一次，20 度。', hi: 'stick', tgt: { bank: [14, 28] }, ok: S => S.bank > 14 && S.bank < 32, hold: 2.5 },
        { say: '改平。', hi: 'stick', tgt: { bank: [-4, 4] }, ok: S => abs(S.bank) < 4, hold: 2 },
        { say: '现在不动杆，把油门收到底。听声音变小，再看升降表：飞机开始下降。', hi: 'thr', ok: S => S.ctl.thr < .08 && S.vs < -200, hold: 1.5, tip: '左边的竖条是油门，往下拉。' },
        { say: '油门推满。看，不用拉杆，它自己就升起来了。', hi: 'thr', on: S => { S.thRef = Math.max(S.thRef, .06); }, /* 真飞机加动力会自己抬一点头，姿态辅助不能把它压住 */ ok: S => S.ctl.thr > .92 && S.vs > 150, hold: 2, tip: '推满后等几秒，让速度回来。' }],
      end: () => ['记一句话就够：<b>杆管姿态和速度，油门管高低</b>。后面降落全靠它。']
    },
    {
      id: 'trim', g: '基础', t: '平飞和配平', s: '让飞机松手也能自己飞稳', min: 3,
      why: ['真飞机的杆是有力的。速度一变，杆就会顶你的手。一直用力拉着，几分钟就累了，还没法腾手看地图。',
        '<b>配平轮</b>就是用来消掉这股力的。顺序永远是：<b>先用杆摆好姿态，再转配平，直到松手也不跑</b>。',
        '这一课关掉了自动配平，而且故意把配平调歪了，你来修好它。'],
      init: S => { S.assist = { trim: false, rudder: true }; place(S, { n: -4000, alt: 2500, kt: 96, thr: .7, msl: 1, trimErr: -.12 }); S.soft = 1; },
      steps: [
        { say: '先别碰杆。看，机头自己在往下掉，因为配平歪了。', ok: S => S.pitch < -2 || S.vs < -400, hold: .8 },
        { say: '拉杆，把机头放回天地线，然后稳稳拉住。', hi: 'stick', tgt: { vs: [-300, 300] }, ok: S => abs(S.vs) < 350, hold: 2.5 },
        { say: '拉住别松，同时点「配平」的「抬头」。每点几下，就把杆松一点，直到完全松手也能平飞。', hi: 'trim', tgt: { vs: [-300, 300] }, ok: S => abs(S.ctl.y) < .06 && abs(S.vs) < 300, hold: 5, tip: '松手后机头还往下掉，就再点抬头；往上翘，就点低头。每次两三下，等它反应。' },
        { say: '保持 2500 英尺，上下 150 英尺以内，坚持 20 秒。', hi: 'alt', tgt: { alt: [2350, 2650] }, ok: S => near(S.alt, 2500, 150), hold: 20, keep: 1, tip: '低了就轻轻抬一点头，高了就轻轻低一点。别追着指针跑，先摆姿态再等它变。' }],
      tick: (S, c) => { if (c.i == 3) { c.m.hi = Math.max(c.m.hi ?? 0, abs(S.alt - 2500)); } },
      end: (S, c) => ['配平不是用来操纵飞机的，是用来<b>让手休息</b>的。先用杆，后用配平。']
    },
    {
      id: 'turn', g: '基础', t: '转弯到指定航向', s: '转弯会掉高度，提前改平', min: 4,
      why: ['机翼倾斜以后，升力有一部分拿去拐弯了，托住飞机的就少了。所以转弯时不补一点杆，高度就会往下掉。',
        '坡度越大越明显：30 度时失速速度大约增加 7%，60 度时增加 41%。<b>低空、低速、大坡度</b>三样凑在一起最危险，平时转弯不超过 30 度。',
        '飞机改平需要时间，所以要<b>提前</b>：大约提前坡度的一半。20 度坡度，就提前 10 度开始改平。'],
      fig: 'bank',
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: -4000, alt: 2500, kt: 98, thr: .75, msl: 1 }); },
      steps: [
        { say: '往左压到 20 度左右，转向正西，航向 270。', hi: 'stick', tgt: { hdg: 270, bank: [-30, -12] }, ok: S => S.bank < -10, hold: 1.5 },
        { say: '转弯中：高度在掉就带一点杆。看着航向，快到 280 时开始改平。', hi: 'hdg', tgt: { hdg: 270, alt: [2300, 2700], bank: [-30, -12] }, ok: S => abs(ang(S.hdg, 270)) < 12 && abs(S.bank) < 6, hold: 2, tip: S => ang(S.hdg, 270) < -14 ? '转过头了，往右轻轻修回来。' : abs(S.bank) < 8 && abs(ang(S.hdg, 270)) > 15 ? '还没到，再往左压一点。' : '左边高度表对着绿色范围就好。' },
        { say: '保持航向 270，稳住 5 秒。', hi: 'hdg', tgt: { hdg: 270, alt: [2300, 2700] }, ok: S => abs(ang(S.hdg, 270)) < 12 && abs(S.bank) < 8, hold: 5 },
        { say: '再往右转回正北，航向 360。', hi: 'stick', tgt: { hdg: 0, alt: [2300, 2700], bank: [12, 30] }, ok: S => abs(ang(S.hdg, 0)) < 12 && abs(S.bank) < 6, hold: 3, tip: '往右压到 20 度，到 350 左右开始改平。' }],
      tick: (S, c) => { c.m.dev = Math.max(c.m.dev || 0, abs(S.alt - 2500)); c.m.bk = Math.max(c.m.bk || 0, abs(S.bank)); },
      end: (S, c) => [`整个过程高度最多偏了 <b>${c.m.dev | 0}</b> 英尺。练到 100 英尺以内就很稳了。`, `最大坡度 <b>${c.m.bk | 0}</b> 度。${c.m.bk > 35 ? '大了，养成 30 度以内的习惯。' : '控制得不错。'}`]
    },
    {
      id: 'climb', g: '基础', t: '爬升、改平、下降', s: '固定的顺序：姿态、油门、配平', min: 4,
      why: ['爬升用满油门，靠机头高低把速度定在 <b>74 节</b>。这是 172S 在海平面附近爬得最快的速度。',
        '机头抬得比这更高，不会爬得更快，只会越来越慢，最后失速。',
        '改平的时候先低头，等速度起来了再收油门。下降则是先收油门。'],
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: -4000, alt: 2000, kt: 90, thr: .64, msl: 1 }); },
      steps: [
        { say: '油门推满，慢慢抬头。', hi: 'thr', ok: S => S.ctl.thr > .92 && S.pitch > 5, hold: 1 },
        { say: '用机头高低把速度稳在 74 节。快了就再抬一点，慢了就放一点。', hi: 'ias', tgt: { ias: [68, 80] }, ok: S => S.ias > 68 && S.ias < 81 && S.vs > 300, hold: 6, tip: S => S.ias > 80 ? '快了：再抬一点头，等三秒。' : S.ias < 68 ? '慢了：放低一点机头。' : '就是这样，保持住。' },
        { say: '继续爬到 2800，准备改平。', hi: 'alt', tgt: { ias: [68, 80] }, ok: S => S.alt > 2780, hold: .1 },
        { say: '低头到天地线，等速度起来，再把油门收到 70% 左右。', hi: 'thr', tgt: { vs: [-250, 250] }, ok: S => abs(S.vs) < 300 && S.ctl.thr < .85, hold: 3 },
        { say: '下降：油门收到 40% 左右，让升降表指向每分钟下降 500 英尺。', hi: 'vsi', tgt: { vs: [-750, -300] }, ok: S => S.vs < -300 && S.vs > -800, hold: 5, tip: S => S.vs > -300 ? '还不够：油门再收一点，或者轻轻低头。' : '下得太快：轻轻带一点杆。' },
        { say: '到 2300 英尺改平：油门加回 70%，机头放回天地线。', hi: 'alt', tgt: { vs: [-250, 250] }, ok: S => S.alt < 2420 && abs(S.vs) < 250 && S.ctl.thr > .5, hold: 4, tip: '到 2350 左右就开始，别等到了才动。' }],
      tick: (S, c) => { c.m.mn = Math.min(c.m.mn ?? 999, S.trueIas); c.m.mx = Math.max(c.m.mx || 0, S.trueIas); },
      end: (S, c) => [`全程速度在 <b>${c.m.mn | 0}</b> 到 <b>${c.m.mx | 0}</b> 节之间。`, '顺序背下来：爬升和改平是<b>姿态、油门、配平</b>，下降是<b>油门、姿态、配平</b>。']
    },
    {
      id: 'rto', g: '起降', t: '滑跑和中断起飞', s: '地面用脚转向，不对劲就停', min: 2,
      why: ['在地面上，转驾驶杆是没用的，<b>方向靠脚舵</b>。油门一加大，螺旋桨会把机头往左带，所以起飞时要踩一点右舵。',
        '起飞滑跑的前半段是最后的反悔机会：仪表不对、声音不对、跑道上有东西，<b>收油门、刹车、停下来</b>。停在跑道上丢脸，总比带着问题飞起来强。'],
      init: S => { S.assist = { trim: true, rudder: false }; place(S, { n: 40 }); },
      steps: [
        { say: '你在 36 号跑道上，机头朝北。油门推满，用脚舵让飞机跟着中线走。', hi: 'rud', ok: S => S.ctl.thr > .9 && S.gs > 12, hold: .3, tip: '机头会往左偏，把脚舵往右拖一点点。' },
        { say: '盯着跑道尽头，别盯机头前面。小幅度修正，看空速表有没有动起来。', hi: 'rud', ok: S => S.ias > 38, hold: .1, no: S => abs(S.e) > 21 ? '冲出跑道边了。脚舵动作要小、要早：一偏就轻点一下，马上回中。' : '' },
        { say: '滑油压力突然掉了！中断起飞：油门收到底，踩住刹车。', alarm: 1, hi: 'brake', ok: S => S.gs < 2, hold: .5, no: S => S.airT > 1.5 ? '已经离地了。这种情况要在还没离地的时候就果断收油门。' : abs(S.e) > 24 ? '刹停时冲出了跑道边。刹车的同时，脚还要继续管方向。' : '', tip: '先收油门，再按住刹车不放。' }],
      tick: (S, c) => { c.m.off = Math.max(c.m.off || 0, abs(S.e)); if (c.i == 2) { c.m.n0 ??= S.n; c.m.react ??= null; if (S.ctl.thr < .1 && c.m.react == null) c.m.react = c.t; } },
      end: (S, c) => [`从警告到收光油门用了 <b>${(c.m.react ?? 0).toFixed(1)}</b> 秒，又滑了 <b>${Math.round(S.n - c.m.n0)}</b> 米才停。`, `最多偏离中线 <b>${c.m.off.toFixed(0)}</b> 米。`]
    },
    {
      id: 'to', g: '起降', t: '起飞', s: '55 节抬前轮，74 节爬升', min: 2,
      why: ['顺序：满油门，脚舵保持方向，看空速表开始走，<b>55 节轻轻拉杆</b>抬起前轮，飞机会自己离地，然后用 <b>74 节</b>爬升。',
        '别硬拽。速度不够就硬拉起来，离开地面那几米以后就飞不动了，会重新掉下来。',
        '起飞后万一发动机停了，记住：<b>低头，前方找地方落，不要掉头回跑道</b>。低高度掉头是最典型的失速事故。'],
      init: S => { S.assist = { trim: true, rudder: false }; place(S, { n: 40 }); },
      steps: [
        { say: '油门推满，脚舵保持在中线上。', hi: 'thr', ok: S => S.ctl.thr > .92 && S.gs > 10, hold: .3 },
        { say: '空速表动了。到 55 节时轻轻拉杆。', hi: 'ias', tgt: { ias: [55, 62] }, ok: S => S.airT > 1.2, hold: .1, no: S => abs(S.e) > 24 && S.ground ? '冲出跑道边了。机头一偏就轻踩反方向的脚舵，早动、少动。' : S.n > 1500 && S.ground ? '跑道用完了还没离地。检查油门有没有推满，55 节就该拉杆。' : '', tip: S => S.ias > 53 ? '现在，手指往下拖一点，拉起前轮。' : '方向稳住，等速度。' },
        { say: '离地了。机头放稳，让速度长到 74 节。', hi: 'ias', tgt: { ias: [68, 80] }, ok: S => S.ias > 67 && S.ias < 84 && S.vs > 250, hold: 3, tip: S => S.ias > 82 ? '快了，再抬一点。' : '慢了就低一点头，千万别再拉。' },
        { say: '保持 74 节，爬到 500 英尺。', hi: 'alt', tgt: { ias: [68, 80] }, ok: S => S.agl > 500, hold: .1 }],
      tick: (S, c) => { if (S.ground) { c.m.off = Math.max(c.m.off || 0, abs(S.e)); c.m.v = S.trueIas; c.m.d = S.n - 40; } else if (S.airT > 3) c.m.mn = Math.min(c.m.mn ?? 999, S.trueIas); },
      no: S => S.tdList.length > 2 || (S.tdList.length && S.ground && S.t > 30) ? '又落回跑道了。拉杆太猛或太早，离地后要让机头稳住，先长速度。' : '',
      end: (S, c) => [`滑跑 <b>${c.m.d | 0}</b> 米，在 <b>${c.m.v | 0}</b> 节离地。`, `滑跑时最多偏离中线 <b>${(c.m.off || 0).toFixed(0)}</b> 米，爬升时最低速度 <b>${c.m.mn | 0}</b> 节。${c.m.mn < 60 ? '偏慢，离地后机头别抬那么高。' : ''}`]
    },
    {
      id: 'slow', g: '起降', t: '襟翼和慢速飞行', s: '降落前要先学会慢慢飞', min: 4,
      why: ['<b>襟翼</b>是机翼后缘往下放的那块。放下来以后，同样的速度能产生更多升力，也多了阻力，所以能飞得更慢、降得更陡，还看得见前面的跑道。',
        '它怕快：10 度最多 <b>110 节</b>，再往下放最多 <b>85 节</b>。超速放襟翼会伤到结构。空速表上的<b>白色弧线</b>就是全襟翼能用的范围。',
        '收襟翼要一档一档来。在低速时一下子全收，升力突然没了，飞机会往下掉。'],
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: -5000, alt: 2500, kt: 98, thr: .72, msl: 1 }); },
      steps: [
        { say: '速度在 110 节以内，放第一档襟翼：10 度。', hi: 'flap', ok: S => S.ctl.flap >= 1, hold: 1 },
        { say: '油门收到 40% 左右，机头慢慢抬起来保持高度，等速度降到 85 节以下。', hi: 'thr', tgt: { ias: [60, 84], alt: [2350, 2650] }, ok: S => S.ias < 84, hold: .5 },
        { say: '进白弧了。襟翼放到 20 度，再到 30 度。', hi: 'flap', tgt: { ias: [60, 84] }, ok: S => S.flap > .97, hold: .5 },
        { say: '保持 60 到 70 节，高度别跑太远，坚持 12 秒。速度用机头管，高度用油门管。', hi: 'ias', tgt: { ias: [59, 71], alt: [2250, 2750] }, ok: S => S.ias > 58 && S.ias < 72, hold: 12, keep: 1, tip: S => S.ias < 59 ? '慢了：低一点头，加点油门。' : S.ias > 71 ? '快了：抬一点头。' : S.vs < -350 ? '在掉高度：油门加到 60% 左右。' : '稳住。' },
        { say: '改出：油门推满，襟翼先收到 20 度。', hi: 'flap', ok: S => S.ctl.thr > .92 && S.ctl.flap == 2, hold: 1, no: S => 0 },
        { say: '速度过 60 节，再一档一档收完。', hi: 'flap', tgt: { ias: [60, 85] }, ok: S => S.flap < .03 && S.ias > 66, hold: 1.5, tip: S => S.ias < 60 ? '等速度过 60 再收下一档。' : '收一档，等两秒，再收一档。' }],
      tick: (S, c) => { if (S.flap > .02 && S.ias > 112 || S.flap > .4 && S.ias > 87) c.m.vfe = 1; c.m.lo = Math.min(c.m.lo ?? 9999, S.alt); c.m.mn = Math.min(c.m.mn ?? 999, S.trueIas); },
      end: (S, c) => [c.m.vfe ? '<b>中途襟翼超速了</b>。养成习惯：手碰襟翼之前先看一眼空速表。' : '全程没有襟翼超速。', `最低速度 <b>${c.m.mn | 0}</b> 节，高度最多掉了 <b>${Math.max(0, 2500 - c.m.lo) | 0}</b> 英尺。`]
    },
    {
      id: 'stall', g: '保命', t: '失速和改出', s: '最重要的一课：先松杆，再加油门', min: 3,
      why: ['<b>失速不是发动机停了</b>，是机翼和迎面气流的夹角（迎角）太大，气流贴不住机翼，升力突然垮掉。任何速度、任何姿态都可能失速。',
        '下沉时人会本能地拉杆，这恰恰让它更糟。改出只有一个关键动作：<b>推杆，减小迎角</b>。然后改平机翼、加满油门、柔和拉起。',
        '拖动下面的滑块，看看迎角过了临界点会发生什么。飞的时候点<b>“看原理”</b>，再开慢动作，能亲眼看到气流脱开，又贴回去。'],
      fig: 'aoa',
      init: S => { S.assist = { trim: false, rudder: true }; place(S, { n: -5000, alt: 3500, kt: 80, thr: .5, msl: 1 }); },
      steps: [
        { say: '在 3500 英尺，够高，很安全。先把油门收到底。', hi: 'thr', ok: S => S.ctl.thr < .06, hold: .5 },
        { say: '慢慢拉杆，努力保住高度。速度会越来越低，听到告警喇叭也先别松。', hi: 'stick', ok: S => S.horn, hold: .3, tip: '继续往下拖，不让机头掉下去。' },
        { say: '这个声音就是失速告警，比真正失速早 5 到 10 节响。继续拉，直到机头自己掉下去。', hi: 'stick', ok: S => S.stall > .5, hold: .4, tip: '拉到底，别松。' },
        { say: '失速了！<b>推杆低头</b>，别拉。', alarm: 1, hi: 'stick', ok: S => S.stall < .15 && !S.horn, hold: .5, tip: '手指往上推，让机头低过天地线。' },
        { say: '机翼改平，油门推满，等速度过 65 再柔和拉起。', hi: 'thr', tgt: { ias: [65, 95], bank: [-6, 6] }, ok: S => S.ctl.thr > .9 && S.vs > 0 && S.ias > 60 && abs(S.bank) < 12 && S.stall < .1, hold: 2, tip: S => S.stall > .3 ? '又失速了：再推一下杆。' : abs(S.bank) > 12 ? '先把机翼压平。' : S.ias < 60 ? '速度还低，机头再放低一点等一等。' : '可以轻轻拉起来了。' }],
      tick: (S, c) => { if (c.i >= 2) { if (c.i == 3 && c.m.h0 == null) { c.m.h0 = S.alt; c.m.v = S.trueIas; c.m.w = S.t; } if (c.i >= 3) c.m.lo = Math.min(c.m.lo ?? 9999, S.alt); if (c.i > 3) c.m.re ??= S.t - c.m.w; } },
      end: (S, c) => { const d = Math.max(0, c.m.h0 - c.m.lo); return [`在 <b>${c.m.v | 0}</b> 节失速，<b>${(c.m.re || 0).toFixed(1)}</b> 秒后恢复，一共掉了 <b>${d | 0}</b> 英尺。${d > 400 ? '再练几次，推杆更快、更果断，能压到 300 以内。' : '这个反应很好。'}`, '所以低空千万不能慢：在 300 英尺高失速，可能就没有高度改出了。']; }
    },
    {
      id: 'land', g: '起降', t: '进近和着陆', s: '两红两白，65 节，轻轻拉平', min: 3,
      why: ['好着陆是好进近带来的。五边上只管三件事：<b>速度 65 节、对准中线、下滑线两红两白</b>。',
        '跑道左边那四盏灯叫 <b>PAPI</b>。白多了是高，红多了是低。口诀：<b>全红就危险</b>。',
        '快到跑道时收光油门，视线移到<b>跑道尽头</b>，慢慢带杆，让主轮先接地。', '任何一项不对，别硬落，下一课就教复飞。'],
      fig: 'papi',
      init: S => { S.assist = { trim: true, rudder: true }; APP(S, -3600, 2, .37); },
      steps: [
        { say: '跑道就在正前方。它左边有四盏灯，太远看不清，所以在地图下面放大给你看：现在是两红两白。', tap: '看到了' },
        { say: '速度在白弧里，放全襟翼 30 度，再补一点油门。', hi: 'flap', ok: S => S.ctl.flap == 3, hold: .5 },
        { say: S => onFinal(S), live: 1, hi: 'thr', tgt: { ias: [60, 72] }, ok: S => S.agl < 60 && S.n > -900, hold: .05, no: S => S.n < -250 && S.agl < 40 ? '太早太低了，会落在跑道外面。看到三红就要加油门。' : S.n > 900 ? '飞过头了，剩下的跑道不够停。这种时候应该复飞。' : '' },
        { say: '过入口了。油门收光，眼睛看跑道尽头，轻轻带杆让下沉变慢。', hi: 'thr', ok: S => S.contacts > 0, hold: .05, tip: '手指往下拖一点点，让它自己落下去，别往上飘。', no: S => S.contacts > 0 && !S.td?.paved ? '落在跑道外面了。五边上先对准中线，再管高低；对不准就复飞。' : S.n > 1200 ? '飘得太远了。油门没收光，或者带杆太多。这时应该复飞。' : '' },
        { say: '主轮接地！机头轻轻放下，脚舵保持方向，踩刹车。', hi: 'brake', ok: S => S.gs < 3 && S.ground, hold: .5, no: S => S.n > 1560 ? '冲出跑道尽头了。接地后要马上刹车，油门确认收光。' : abs(S.e) > 24 && S.ground ? '落地后跑偏出了跑道。' : '' }],
      end: S => tdLines(S)
    },
    {
      id: 'ga', g: '保命', t: '复飞', s: '不满意就走，不丢人', min: 2,
      why: ['跑道上有车、有动物，速度不对，没对准，或者单纯心里不踏实，都可以<b>复飞</b>。它是一个正常动作，不是失败。',
        '顺序：<b>油门推满，机头抬到爬升姿态，襟翼先收到 20 度</b>。确认真的在上升了，再收剩下的。',
        '最常见的错误是一把收光襟翼：升力突然没了，会直接掉下去。'],
      init: S => { S.assist = { trim: true, rudder: true }; APP(S, -2500, 3, .47); S.ob = { n: 420, on: 0 }; },
      steps: [
        { say: S => onFinal(S), live: 1, hi: 'thr', tgt: { ias: [60, 72] }, ok: S => S.agl < 270, hold: .05 },
        { say: '跑道上有车！复飞：<b>油门推满</b>。', alarm: 1, hi: 'thr', ok: S => S.ctl.thr > .92, hold: .1, no: S => S.ground ? '落到了有车的跑道上。听到复飞，第一反应就是油门推到底。' : '' },
        { say: '抬头到爬升姿态，襟翼收到 20 度。', hi: 'flap', ok: S => S.ctl.flap <= 2 && S.pitch > 2, hold: .5, no: S => S.ground ? '还是落下去了。油门推满后要马上抬头，止住下沉。' : S.ctl.flap < 2 && S.vs < 100 ? '还在下沉就把襟翼收多了。先收到 20 度，等升降表稳稳向上再收。' : '' },
        { say: '看升降表，稳定上升、过 60 节，再一档一档收襟翼。', hi: 'vsi', tgt: { ias: [60, 80], vs: [250, 1000] }, ok: S => S.flap < .05 && S.vs > 200, hold: 1, no: S => S.ground ? '又沉下去了。' : '', tip: S => S.ias < 60 ? '速度不够 60，机头放低一点点。' : S.vs < 200 ? '还没升稳，先别动襟翼，机头抬一点。' : '收一档，等两秒，再收一档。' },
        { say: '保持 74 节爬到 700 英尺。之后就可以转一圈，重新来过。', hi: 'ias', tgt: { ias: [68, 80] }, ok: S => S.agl > 700, hold: .1 }],
      tick: (S, c) => { S.ob.on = c.i > 0; if (c.i == 1) { c.m.r = c.t; } if (c.i > 0) c.m.lo = Math.min(c.m.lo ?? 9999, S.agl); },
      end: (S, c) => [`听到指令后 <b>${c.m.r.toFixed(1)}</b> 秒推满油门，最低降到离地 <b>${c.m.lo | 0}</b> 英尺。`, '记住顺序：<b>油门、姿态、襟翼</b>。']
    },
    {
      id: 'eng', g: '保命', t: '发动机停了', s: '先飞飞机，再找地方，最后才排故障', min: 5,
      why: ['发动机停了，飞机不会掉下来，它变成了一架<b>滑翔机</b>。172 每降 1000 英尺，大约还能往前滑 1.5 海里。',
        '顺序不能乱：<b>一、68 节滑翔；二、选好落地点朝它飞；三、有时间再试着重启；四、呼救</b>。很多事故是光顾着排故障，忘了飞飞机。',
        '落在平整的田里也算成功。人没事最重要，飞机不重要。'],
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: -4300, alt: 2000, kt: 95, thr: .7, msl: 1 }); },
      steps: [
        { say: '正常巡航中，跑道在正前方大约 2 海里多。', ok: () => 1, hold: 4 },
        { say: '发动机停了！抬头把多余的速度换成高度，再把速度稳在 <b>68 节</b>。', alarm: 1, hi: 'ias', tgt: { ias: [62, 75] }, ok: S => S.ias > 61 && S.ias < 76, hold: 4, tip: S => S.ias > 75 ? '还快：轻轻抬头。' : '慢了：低头。别为了多飞一会儿去拉杆，那样反而更近。' },
        { say: '选地方：跑道够得着，机头对准它。要是够不着，就选附近平整的田。', tap: '选好了', tgt: { ias: [62, 75] } },
        { say: '有高度，试着重启。逐个检查：', tgt: { ias: [62, 75] }, btns: ['油箱选择阀：双侧', '燃油泵：开', '混合比：全富油', '点火：双磁电机'], hold: .2 },
        { say: '没有反应，别再试了。呼救，让别人知道你在哪。', tgt: { ias: [62, 75] }, btns: ['121.5 喊 Mayday，应答机 7700'], hold: .2 },
        { say: S => S.agl < 60 ? '拉平：慢慢带杆，尽量轻地落下去。' : S.ias > 80 ? '快了，抬一点头，回到 68。' : S.ias < 60 ? '慢了！低头，保持 68。' : S.n > -1200 && S.agl > (900 - S.n) * .55 ? '偏高了：放襟翼，或者左右绕一绕来消高度。' : S.n < -500 && S.agl < (150 - S.n) * .33 ? '可能够不着跑道，先别放襟翼，留意前方平整的田。' : S.n > -900 ? '确定能到了，再放襟翼。没有动力，不能复飞。' : '保持 68 节，朝着跑道飞。', live: 1, tgt: { ias: [62, 75] }, hi: 'ias', ok: S => S.ground && S.gs < 4, hold: .5 }],
      tick: (S, c) => { if (c.i > 0) S.fail.engine = true; if (c.i > 1) c.m.mn = Math.min(c.m.mn ?? 999, S.ground ? 999 : S.trueIas); },
      end: S => [S.td?.paved ? '你把它滑回了跑道，非常漂亮。' : '落在了野外的平地上，人没事，这就是成功。', ...tdLines(S)]
    },
    {
      id: 'imc', g: '保命', t: '误入云中', s: '身体会骗你，相信姿态仪，掉头出去', min: 3,
      why: ['没受过仪表训练的飞行员飞进云里，是小飞机最致命的事故类型之一。看不见天地线后，内耳会给出错误的感觉：明明在转弯，你却觉得是平的。',
        '办法很简单：<b>眼睛回到姿态仪，改平，缓缓转 180 度，从来的地方出去</b>。',
        '转弯坡度 15 度左右就够了。别急，别低头找地面，别突然转头。'],
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: -6000, alt: 2500, kt: 98, thr: .72, msl: 1 }); S.cloud = -5500; },
      steps: [
        { say: '前面的能见度越来越差。真飞的时候，现在就该掉头了。这次我们故意进去看看。', ok: S => S.n > S.cloud + 260, hold: .1 },
        { say: '什么都看不见了。眼睛只看<b>姿态仪</b>，让小飞机的翅膀和分界线平齐。', alarm: 1, hi: 'ai', tgt: { bank: [-5, 5], vs: [-300, 300] }, ok: S => abs(S.bank) < 6 && abs(S.pitch) < 8, hold: 4 },
        { say: '往左压 15 度左右，转到航向 180。', hi: 'ai', tgt: { hdg: 180, bank: [-22, -10], alt: [2250, 2750] }, ok: S => abs(ang(S.hdg, 180)) < 14 && abs(S.bank) < 8, hold: 1.5, tip: S => S.bank < -28 ? '坡度大了，回一点。' : ang(S.hdg, 180) < -16 ? '转过头了，往右修一点。' : abs(S.vs) > 500 ? '看升降表，先把机头摆回分界线。' : '慢慢来，转一圈半分钟以上很正常。190 左右开始改平。' },
        { say: '保持航向 180，机翼水平，直到飞出去。', hi: 'ai', tgt: { hdg: 180, alt: [2250, 2750], bank: [-5, 5] }, ok: S => S.n < S.cloud - 60, hold: .5 }],
      tick: (S, c) => { if (S.n > S.cloud) { c.m.bk = Math.max(c.m.bk || 0, abs(S.bank)); c.m.dv = Math.max(c.m.dv || 0, abs(S.alt - 2500)); c.m.s = (c.m.s || 0) + c.dt; } },
      no: S => abs(S.bank) > 65 ? '坡度超过 65 度，进入了盘旋俯冲。在云里的头几秒，先把姿态仪摆平，再做别的。' : '',
      end: (S, c) => [`在云里待了 <b>${c.m.s | 0}</b> 秒，最大坡度 <b>${c.m.bk | 0}</b> 度，高度最多偏了 <b>${c.m.dv | 0}</b> 英尺。`, '出来后别再往里试。真飞时还要马上联系管制，告诉他们你进过云。']
    },
    {
      id: 'pitot', g: '保命', t: '空速表骗人', s: '空速管结冰，靠姿态和油门飞', min: 2,
      why: ['空速表靠机翼下面一根小管子（<b>空速管</b>）吃进来的风。它要是被冰、虫子或忘摘的套子堵住，读数就是假的。',
        '管口和排水孔都堵死时，空速表会变成高度表：<b>越爬升，显示的速度越快</b>。飞行员以为超速去拉杆，结果真的失速。',
        '应对：<b>不追假读数</b>。熟悉的姿态加熟悉的油门，就等于熟悉的速度。再打开空速管加热。'],
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: -4500, alt: 3000, kt: 76, thr: 1, msl: 1, gamma: 4.5 }); },
      steps: [
        { say: '满油门爬升，速度大约 74 节。记住现在姿态仪上机头的高度，大约 10 度。', hi: 'ai', ok: () => 1, hold: 6 },
        { say: '继续爬升，留意空速表。', hi: 'ias', ok: S => S.ias > S.trueIas + 18, hold: .1, tip: '让它保持爬升就好。' },
        { say: '空速一直涨，可是机头和油门都没变。你怎么做？', alarm: 1, pick: [['拉杆，把速度压下来', '别拉！真实速度其实没变，再抬头就会失速。'], ['保持姿态，打开空速管加热', '']], hold: .1 },
        { say: '加热打开了，冰化开要一会儿。别看空速表，把机头保持在 7 到 12 度。', hi: 'ai', ok: S => S.pitch > 5.5 && S.pitch < 13, hold: 14, keep: 1, tip: S => S.pitch >= 13 ? '机头太高了，放低一点。' : S.pitch <= 5.5 ? '低了，抬回 10 度左右。' : '很好，就这样。' },
        { say: '冰化了，空速表回来了。看，真实速度一直都在 74 节附近。', hi: 'ias', tap: '明白了' }],
      tick: (S, c) => { if (c.i == 1) S.fail.pitot = true; if (c.i == 4) S.fail.pitot = false; if (c.i > 0) { c.m.fk = Math.max(c.m.fk || 0, S.ias); c.m.mn = Math.min(c.m.mn ?? 999, S.trueIas); } },
      end: (S, c) => [`空速表最高骗你到 <b>${c.m.fk | 0}</b> 节，而真实速度最低是 <b>${c.m.mn | 0}</b> 节。`, '所以飞行前一定要亲眼看一遍空速管，确认没有套子、没有虫子。']
    },
    {
      id: 'circuit', g: '起降', t: '完整起落航线', s: '起飞，绕一圈，自己落回来', min: 7,
      why: ['把前面学的全串起来。航线是个长方形，高度 1000 英尺，全部左转：<b>一边起飞、二边、三边（也叫下风边）、四边、五边进近、着陆</b>。',
        '每条边只做一两件事。地图在左上角，绿线就是该走的路。用手指在窗外画面上横着拖，可以<b>转头看跑道</b>，松手就回正。', '觉得哪里不对，随时可以复飞或者重来。'],
      fig: 'circuit',
      init: S => { S.assist = { trim: true, rudder: true }; place(S, { n: 40 }); },
      steps: [
        { say: '满油门，保持中线，55 节抬前轮。', hi: 'thr', tgt: { ias: [55, 62] }, ok: S => S.airT > 1.5, hold: .1, no: S => abs(S.e) > 24 && S.ground ? '冲出跑道边了。' : S.n > 1500 && S.ground ? '跑道用完了还没离地。' : '' },
        { say: '74 节直线爬升到 700 英尺。', hi: 'ias', tgt: { ias: [68, 82], hdg: 0 }, ok: S => S.agl > 690, hold: .1 },
        { say: '左转到航向 270，这是二边。继续爬升到 1000 英尺。', hi: 'hdg', tgt: { hdg: 270, ias: [68, 85] }, ok: S => abs(ang(S.hdg, 270)) < 18 && S.e < -900, hold: .1 },
        { say: '左转到航向 180，进入三边。到 1000 英尺改平，油门收到 60% 左右。', hi: 'hdg', tgt: { hdg: 180, alt: [900, 1150] }, ok: S => abs(ang(S.hdg, 180)) < 15 && near(S.alt, 1020, 180) && S.n < 1900, hold: 1, tip: S => S.alt > 1180 ? '高了：低头，油门收到 60%。' : S.alt < 860 ? '低了：抬一点头。' : '保持航向 180，跑道应该在你左边。' },
        { say: '和跑道平行往南飞，保持 1000 英尺。跑道入口到你正左边时，开始准备下降。', hi: 'alt', tgt: { hdg: 180, alt: [900, 1150] }, ok: S => S.n < 100, hold: .1 },
        { say: '正切入口：油门收到 35% 左右，放襟翼 10 度，开始下降。', hi: 'flap', tgt: { hdg: 180, ias: [70, 90] }, ok: S => S.ctl.flap >= 1 && S.ctl.thr < .55 && S.n < -2000, hold: .1, tip: S => S.n > -1900 ? '继续往南飞一会儿，跑道会退到左后方。' : '油门收下来，襟翼 10 度。' },
        { say: '左转到航向 090，这是四边。襟翼 20 度。坡度别超过 30 度。', hi: 'hdg', tgt: { hdg: 90, ias: [65, 80] }, ok: S => abs(ang(S.hdg, 90)) < 25 && S.e > -950, hold: .1, tip: '三边转四边，左转 90 度。' },
        { say: '左转到航向 360，进入五边，对准跑道。低空转弯，速度不能低于 65。', hi: 'hdg', tgt: { hdg: 0, ias: [65, 78] }, ok: S => abs(ang(S.hdg, 0)) < 22 && abs(S.e) < 260, hold: .5, tip: S => S.e > 100 ? '已经转过头，往左修回中线。' : '看着跑道转，让它滑到机头正前方。' },
        { say: S => S.ctl.flap < 3 && S.agl > 100 && S.ias < 84 && papi(S) >= 2 ? '对准了就放襟翼 30 度。' : onFinal(S), live: 1, hi: 'thr', tgt: { ias: [60, 72] }, ok: S => S.agl < 60 && S.n > -900, hold: .05, no: S => S.n < -250 && S.agl < 40 ? '太低了，会落在跑道外面。' : S.n > 900 ? '太高太远，跑道不够了。真飞就该复飞。' : '' },
        { say: '油门收光，看跑道尽头，轻轻带杆。', hi: 'thr', ok: S => S.contacts > 0, hold: .05, no: S => S.contacts > 0 && !S.td?.paved ? '落在跑道外面了。五边上先对准中线，再管高低；对不准就复飞。' : S.n > 1250 ? '飘得太远了，应该复飞。' : '' },
        { say: '落地了！刹车，保持中线，停稳。', hi: 'brake', ok: S => S.gs < 3 && S.ground, hold: .5, no: S => S.n > 1560 ? '冲出跑道尽头了。' : '' }],
      tick: (S, c) => { if (c.i == 4) c.m.dv = Math.max(c.m.dv || 0, abs(S.alt - 1020)); if (S.airT > 3) c.m.bk = Math.max(c.m.bk || 0, abs(S.bank)); },
      end: (S, c) => ['你独立飞完了一整圈。真的学飞，这就是放单飞之前反复练的内容。', ...tdLines(S), `三边高度最多偏了 <b>${(c.m.dv || 0) | 0}</b> 英尺，最大坡度 <b>${c.m.bk | 0}</b> 度。`]
    },
    {
      id: 'xw', g: '起降', t: '侧风着陆', s: '斜着飞进来，接地前用脚舵摆正', min: 3,
      why: ['跑道不会跟着风转，所以大多数落地都带点侧风。风从左边来，飞机会被往右推。',
        '进近时让机头<b>偏向来风那边</b>，飞机就能沿着中线直直地走。看起来像螃蟹，叫<b>偏流进近</b>。',
        '可是轮子不能斜着落地，会把起落架往旁边掰。所以离地 150 英尺左右换一个姿势：<b>右脚舵把机头摆正，左压杆顶住风</b>。上风那边的轮子会先接地，这是对的。',
        '拖动滑块看看：风越大，机头要偏得越多。'],
      fig: 'crab',
      init: S => { S.assist = { trim: true, rudder: 'hold' }; S.wind = { n: 0, e: 6.2, gust: 0 }; APP(S, -2900, 3, .46); const w = 6.2 * .95, V = Math.hypot(S.vn, S.ve - S.wind.e); S.q = root.Sim.fromEuler(0, S.pitch / 57.2958, -Math.asin(w / V)); S.vn = V * Math.cos(Math.asin(w / V)); S.ve = 0; root.Sim.derive(S, 0, true); },
      steps: [
        { say: '机头指着跑道左边，飞机却正对着跑道走。', tap: '看懂了' },
        { say: S => onFinal(S), live: 1, tgt: { ias: [60, 72] }, ok: S => S.agl < 160, hold: .05, no: S => S.n < -450 && S.agl < 40 ? '太低了，会落在跑道外面。' : S.n > 500 ? '太高了，这种时候应该复飞。' : '' },
        { say: '右脚舵把机头摆正，同时轻轻往左压杆。', tgt: { hdg: 0, bank: [-9, -1] }, ok: S => abs(ang(S.hdg, 0)) < 3.5, hold: .6, no: S => S.contacts > 0 ? '还斜着就接地了。离地 150 英尺左右就要开始摆正。' : S.n > 1100 ? '飘得太远了，这时应该复飞。' : '', tip: S => S.ve > 1.2 ? '在往右漂：再往左压一点杆。' : S.ve < -1.2 ? '左边压多了，松一点。' : '' },
        { say: '收光油门，轻轻拉平，保持左边低一点。', tgt: { hdg: 0 }, ok: S => S.contacts > 0, hold: .05, no: S => S.contacts > 0 && !S.td?.paved ? '落在跑道外面了。五边上先对准中线，再管高低；对不准就复飞。' : S.n > 1250 ? '飘得太远了，这时应该复飞。' : '' },
        { say: '刹车，守住中线，停稳。', ok: S => S.gs < 3 && S.ground, hold: .5, no: S => S.n > 1560 ? '冲出跑道尽头了。' : abs(S.e) > 24 && S.ground ? '被风吹出了跑道边。落地后脚舵还要继续管方向。' : '' }],
      tick: (S, c) => { if (c.i == 1) c.m.cr = Math.max(c.m.cr || 0, abs(ang(S.hdg, 0))); if (c.i > 1 && !S.contacts) c.m.off = Math.max(c.m.off || 0, abs(S.e)); },
      end: (S, c) => [`进近时机头最多偏了 <b>${c.m.cr | 0}</b> 度，接地时和前进方向只差 <b>${S.td.crab.toFixed(0)}</b> 度。${S.td.crab > 6 ? '还有点斜，摆正后别太早松脚舵。' : '轮子很正。'}`, ...tdLines(S)]
    }];

  const CR = {
    hard: S => S.td.fpm > 2500 ? '撞到地面了。发现下沉太快时，先改平机翼，再柔和拉起，别等到最后。' : `接地太重了，每分钟下沉 ${S.td.fpm} 英尺。最后几十英尺要慢慢带杆，把下沉收住。`,
    wing: () => '接地时机翼没有改平，翼尖会擦地。低高度先把坡度改平。',
    nose: () => '前轮先接地，或者机头扎到了地面。前轮很脆弱，要让主轮先落。',
    hill: () => '撞到了山坡。机场四周 7 公里以外有山，别飞太低。'
  };
  class Run {
    constructor(S, les) { this.S = S; this.L = les; this.reset(); }
    reset() { const S = this.S; for (const k of ['ob', 'cloud', 'tr', 'o2', 'close', 'eject', 'dist', 'cl', 'soft', 'hoops', 'hi', 'hg', 'hv', 'hp', 'ws', 'wx', 'ice', 'oat', 'mist', 'cb', 'head', 'shaft']) delete S[k]; S.wind = { n: 0, e: 0, gust: 0 }; this.L.init(S); this.c = { i: 0, t: 0, m: {}, dt: 0 }; this.hold = 0; this.done = this.fail = null; this.btn = new Set(); this.picked = false; this.tapped = false; this.note = ''; }
    get st() { return this.L.steps?.[this.c.i]; }
    say() { const s = this.st; return s ? typeof s.say == 'function' ? s.say(this.S) : s.say : ''; }
    tip() { const s = this.st; if (!s?.tip || this.c.t < 6) return ''; return typeof s.tip == 'function' ? s.tip(this.S) : s.tip; }
    tap() { this.tapped = true; }
    press(i) { this.btn.add(i); }
    pick(i) { const p = this.st?.pick?.[i]; if (!p) return; if (p[1]) this.note = p[1]; else { this.picked = true; this.note = ''; } }
    tick(dt) {
      if (this.done || this.fail) return; const S = this.S, c = this.c, L = this.L;
      if (S.ap?.on && (abs(S.ctl.x) > .25 || abs(S.ctl.y) > .25)) S.ap.on = false; step(S, dt); c.t += dt; c.dt = dt; L.tick?.(S, c); if (S.hoops) root.Easy.tick(S);
      if (S.crash) return void (this.fail = (S.crash == 'hard' && S.type != 'c172' && S.td.fpm < 2500 ? `接地太重了，每分钟下沉 ${S.td.fpm} 英尺。离地 30 英尺左右要轻轻抬头，把下沉收住。` : CR[S.crash](S)));
      const s = this.st; if (!s) return;
      const bad = s.no?.(S, c) || L.no?.(S, c); if (bad) return void (this.fail = bad);
      const ok = s.tap ? this.tapped : s.btns ? this.btn.size >= s.btns.length : s.pick ? this.picked : s.ok(S, c);
      if (ok) this.hold += dt; else this.hold = s.keep ? Math.max(0, this.hold - dt * 2) : 0;
      if ((ok || s.keep) && this.hold >= (s.hold ?? 0)) { c.i++; c.t = 0; this.st?.on?.(S, c); this.hold = 0; this.tapped = this.picked = false; this.btn = new Set(); this.note = ''; if (!this.st) this.done = L.end(S, c); }
    }
    get prog() { const s = this.st; return s?.hold > 1 ? clamp(this.hold / s.hold, 0, 1) : 0; }
  }
  // 任何时候都有效的安全提醒，按紧急程度排
  function warn(S) {
    if (S.ground) return '';
    if (S.stall > .5) return '失速：推杆低头，再加满油门';
    if (S.horn) return '快失速了：松杆，低头';
    if (S.vsNow < -1500 && S.agl < 1000) return '下沉太快：改平机翼，拉起来';
    if (S.ias > 163) return '超过极限速度：收油门，柔和拉起';
    if (abs(S.bank) > 45) return '坡度太大：先改平机翼';
    if (S.ctl.flap > 1 && S.ias > 88 || S.ctl.flap == 1 && S.ias > 113) return '襟翼超速：减速或收襟翼';
    if (S.ias > 131) return '进了黄弧：收一点油门';
    return '';
  }
  root.Lessons = { list: L, Run, warn, ang, tdLines, CR, onFinal };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Lessons;
