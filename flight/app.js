{
  const $ = i => document.getElementById(i), $$ = (s, r = document) => [...r.querySelectorAll(s)], { create, place, clamp, RWY } = Sim, { list, Run, warn, tdLines, CR } = Lessons, C = Cockpit;
  const KEY = 'flight-coach-1'; let sv = { done: {}, snd: true, talk: false, free: { at: 'rwy', wind: 'no', sky: 'day', vis: 'ok', trim: 1, rud: 1, bad: 0 }, qz: 0, qr: 0, qn: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) sv = Object.assign(sv, o, { free: Object.assign(sv.free, o.free) }); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) { } };
  const S = create(); let W = null, run = null, cur = null, paused = true, exM = false, view = 'cabin', look = { x: 0, y: 0 }, looking = false, trail = [], boxes = [], land = null;
  const cv = $('cv'); try { W = World.make(cv); } catch (e) { console.error(e); } if (!W) cv.remove();

  // —— 声音 ——
  let A = null; function audio() {
    if (A || !sv.snd) return A?.c.resume?.(); try {
      const c = new (window.AudioContext || webkitAudioContext)(), m = c.createGain(); m.gain.value = 0; m.connect(c.destination);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const eg = c.createGain(); f.connect(eg).connect(m); const o = [1, 2.01, .5].map((k, i) => { const x = c.createOscillator(), g = c.createGain(); x.type = i ? 'square' : 'sawtooth'; g.gain.value = [.5, .13, .3][i]; x.connect(g).connect(f); x.start(); return [x, k]; });
      const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; n.loop = true; const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.Q.value = .5; const ng = c.createGain(); n.connect(nf).connect(ng).connect(m); n.start();
      const h = c.createOscillator(), hg = c.createGain(); h.type = 'square'; h.frequency.value = 620; hg.gain.value = 0; h.connect(hg).connect(m); h.start(); A = { c, m, f, eg, o, nf, ng, hg, h, b };
    } catch (e) { }
  }
  function sound() {
    if (!A) return; const t = A.c.currentTime, set = (p, v) => p.setTargetAtTime(v, t, .06), on = sv.snd && !paused && run; set(A.m.gain, on ? .32 : 0); if (!on) return; const hz = Math.max(8, S.rpm / 60 * 2 / 2); A.o.forEach(([x, k]) => set(x.frequency, hz * k)); set(A.f.frequency, 160 + S.rpm * .22); set(A.eg.gain, S.rpm < 300 ? 0 : S.fail.engine ? .06 : .16 + S.pw * .34); const v = clamp(S._V / 70, 0, 1.3); set(A.nf.frequency, 350 + v * 900); set(A.ng.gain, v * v * .32 + (S.ground ? Math.min(.3, S.gs / 160) : 0)); set(A.hg.gain, S.horn ? .13 : 0);
  }
  function thud(v) { if (!A || !sv.snd) return; const s = A.c.createBufferSource(), g = A.c.createGain(), f = A.c.createBiquadFilter(); s.buffer = A.b; f.type = 'lowpass'; f.frequency.value = 900; const t = A.c.currentTime; g.gain.setValueAtTime(clamp(v / 700, .15, 1.2), t); g.gain.exponentialRampToValueAtTime(.001, t + .35); s.connect(f).connect(g).connect(A.m); s.start(t, Math.random()); s.stop(t + .4); }
  // 念提示：只有系统带中文语音时才出现按钮
  let voice = null; const sy = window.speechSynthesis, findV = () => { voice = sy?.getVoices().find(v => /^zh([-_]CN|[-_]Hans)?/i.test(v.lang)) || null; $('fv').hidden = !voice; }; if (sy) { findV(); sy.addEventListener?.('voiceschanged', findV); }
  const talk = t => { if (!voice || !sv.talk) return; sy.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, '')); u.voice = voice; u.lang = voice.lang; u.rate = 1.12; sy.speak(u); };

  // —— 课程列表 ——
  const next = () => list.findIndex(l => !sv.done[l.id]);
  function home() {
    const n = next(), G = [...new Set(list.map(l => l.g))], N = { 基础: '先学会让它听话', 起降: '起飞和降落', 保命: '保命课' };
    $('ll').innerHTML = `<div class="les">${list.map((l, i) => `<button data-l="${i}" class="${sv.done[l.id] ? 'did' : i == n ? 'nx' : ''}"><i>${sv.done[l.id] ? '✓' : i + 1}</i><span><b>${l.t}</b><small>${l.s}</small></span><small>${l.g}<br>约 ${l.min} 分钟</small></button>`).join('')}</div>`;
    $('cont').textContent = n < 0 ? '去自由飞行' : n == 0 ? '从第 1 课开始' : `继续第 ${n + 1} 课：${list[n].t}`;
    const o = sv.free, OP = [['at', '从哪开始', [['rwy', '跑道上'], ['air', '空中'], ['fin', '五边进近']]], ['wind', '风', [['no', '无风'], ['x1', '左侧风 8 节'], ['x2', '左侧风 14 节带阵风']]], ['sky', '时间', [['day', '白天'], ['dusk', '黄昏']]], ['vis', '能见度', [['ok', '好'], ['haze', '有霾']]], ['trim', '稳住姿态的辅助', [[1, '开'], [0, '关，像真的']]], ['rud', '自动配合脚舵', [[1, '开'], [0, '关']]], ['bad', '随机故障', [[0, '不要'], [1, '可能会来']]]];
    $('opts').innerHTML = OP.map(([k, t, v]) => `<div><b>${t}</b><div class="row">${v.map(([a, b]) => `<button data-o="${k}" data-v="${a}" aria-pressed="${String(o[k]) == String(a)}">${b}</button>`).join('')}</div></div>`).join('');
  }
  $('ll').onclick = e => { const b = e.target.closest('[data-l]'); if (b) open(+b.dataset.l); };
  $('cont').onclick = () => { const n = next(); n < 0 ? $('free').scrollIntoView({ behavior: 'smooth' }) : open(n); };
  $('opts').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; const v = b.dataset.v; sv.free[b.dataset.o] = isNaN(+v) ? v : +v; save(); home(); };

  // —— 开场图 ——
  const FIG = {
    aoa: ['<svg viewBox="0 0 340 170" id="fa"></svg><label for="far">迎角 <b id="fav"></b></label><input type="range" id="far" min="0" max="24" step="1" value="6">', () => {
      const f = () => { const a = +$('far').value, st = a > 15, L = st ? Math.max(38, 88 - (a - 15) * 7) : 16 + a * 4.9; let s = ''; for (let i = 0; i < 6; i++) { const y = 40 + i * 19, up = i < 3; s += `<path d="M0 ${y} C70 ${y},90 ${y - (up ? 9 + a * .7 : -4)},150 ${y - (up ? 12 - i * 3 + a * .3 : -8 - a * .4)} ${st && up ? `q22 -2 34 12 t22 -12 t22 16 t24 -14 t24 14 t30 -8` : `S260 ${y + a * .9 + (up ? 6 : 8)},340 ${y + a * 1.3}`}" fill="none" stroke="${st && up ? '#d8371f' : '#2f86d8'}" stroke-width="2"/>`; } s += `<g transform="rotate(${a} 170 94)"><path d="M96 94C104 78 150 76 252 98C200 104 116 106 96 94Z" fill="var(--ink)"/></g><path d="M150 82V${82 - L * .72}m-7 9l7-10l7 10" stroke="${st ? '#d8371f' : '#157a43'}" stroke-width="5" fill="none"/><text x="162" y="${Math.max(16, 86 - L * .72)}" font-size="15" font-weight="700" fill="var(--ink)">升力</text>`; $('fa').innerHTML = s; $('fav').textContent = `${a} 度：${a < 11 ? '气流贴着机翼，抬头就有更多升力' : a < 16 ? '快到极限，告警喇叭响了' : '气流脱开，升力垮掉，这就是失速'}`; }; $('far').oninput = f; f(); }],
    bank: ['<svg viewBox="0 0 340 170" id="fb"></svg><label for="fbr">坡度 <b id="fbv"></b></label><input type="range" id="fbr" min="0" max="60" step="5" value="20">', () => {
      const f = () => { const a = +$('fbr').value, r = a / 57.3, k = 1 / Math.cos(r), L = 52, x = 170 - Math.sin(r) * L * k, y = 100 - L * Math.cos(r) * k; $('fb').innerHTML = `<g transform="rotate(${-a} 170 100)"><path d="M84 92H256V97H84Z" fill="var(--ink)"/><ellipse cx="170" cy="104" rx="14" ry="15" fill="var(--ink)"/></g><path d="M170 118V158m-6-9l6 10l6-10" stroke="var(--soft)" stroke-width="4" fill="none"/><text x="182" y="156" font-size="14" fill="var(--ink)">重力</text><path d="M170 100L${x} ${y}" stroke="#cf430f" stroke-width="5"/><circle cx="${x}" cy="${y}" r="6" fill="#cf430f"/><path d="M170 100V${100 - L}" stroke="#2f86d8" stroke-width="3" stroke-dasharray="5 4"/><text x="180" y="42" font-size="14" fill="var(--ink)">托住飞机的那部分</text>`; $('fbv').textContent = `${a} 度：机翼要多出 ${Math.round((k - 1) * 100)}% 的力，失速速度从 48 变成 ${Math.round(48 * Math.sqrt(k))} 节`; }; $('fbr').oninput = f; f(); }],
    papi: [`<svg viewBox="0 0 340 150">${[['太高', 4], ['偏高', 3], ['正好', 2], ['偏低', 1], ['太低', 0]].map(([t, n], j) => `<text x="70" y="${26 + j * 28}" text-anchor="end" font-size="16" font-weight="${n == 2 ? 700 : 400}" fill="var(--ink)">${t}</text><rect x="86" y="${10 + j * 28}" width="112" height="24" rx="6" fill="#2b3a42"/>${[0, 1, 2, 3].map(i => `<circle cx="${102 + i * 27}" cy="${22 + j * 28}" r="8" fill="${i < n ? '#fff' : '#ff3b24'}"/>`).join('')}<text x="210" y="${26 + j * 28}" font-size="14" fill="var(--ink)">${['收油门', '收一点', '保持', '加一点', '马上加油门'][j]}</text>`).join('')}</svg>`],
    circuit: ['<svg viewBox="0 0 340 210"><rect x="243" y="78" width="12" height="70" fill="#3f464b"/><path d="M249 82V144" stroke="#fff" stroke-width="2" stroke-dasharray="7 5"/><path d="M249 140V24H92V188H249V152" fill="none" stroke="#cf430f" stroke-width="3" stroke-dasharray="8 5"/><path d="M243 34l6-11l6 11M86 104l6 11l6-11M243 176l6-11l6 11" fill="none" stroke="#cf430f" stroke-width="3"/><g font-size="14" fill="var(--ink)"><text x="262" y="58">一边 360</text><text x="126" y="18">二边 270</text><text x="8" y="100">三边 180</text><text x="8" y="118">1000 英尺</text><text x="126" y="206">四边 090</text><text x="262" y="176">五边 360</text><text x="262" y="117">36 跑道</text></g></svg>']
  };

  // —— 飞行界面 ——
  const sheet = h => { $('sh').innerHTML = h; $('sheet').hidden = false; $('sh').scrollTop = 0; paused = true; $$('#sh .go')[0]?.focus({ preventScroll: true }); };
  const shut = () => { $('sheet').hidden = true; };
  function enter() { $('fly').hidden = false; document.body.style.overflow = 'hidden'; if (W) $('view').prepend(cv); view = 'cabin'; $('vw').setAttribute('aria-pressed', false); }
  function leave() { run = cur = null; paused = true; exM = false; $('fly').hidden = true; document.body.style.overflow = ''; if (W) $('hero').prepend(cv); heroInit(); home(); sy?.cancel(); shut(); sound(); }
  function open(i) {
    cur = i; const l = list[i]; enter(); W?.setSky('day'); run = new Run(S, l); begin(); $('ft').textContent = `${i + 1}. ${l.t}`;
    sheet(`<h2>${l.t}</h2>${l.why.map(p => `<p>${p}</p>`).join('')}${l.fig ? FIG[l.fig][0] : ''}<div class="row"><button class="go" data-a="go">开始飞</button><button data-a="out">返回</button></div>`); if (l.fig) FIG[l.fig][1]?.();
  }
  function begin() { trail = []; land = null; look = { x: 0, y: 0 }; lastSay = ''; lastI = -1; paused = false; S.ctl.brake = 0; ui(true); frame(0, true); }
  function freeGo() {
    cur = 'free'; const o = sv.free; enter(); W?.setSky(o.sky, o.vis == 'haze' ? .22 : 1); $('ft').textContent = '自由飞行';
    const L = { init: S => { delete S.ob; S.assist = { trim: !!o.trim, rudder: !!o.rud }; S.wind = o.wind == 'x1' ? { n: 0, e: 4.1, gust: .25 } : o.wind == 'x2' ? { n: 1, e: 7.2, gust: 1 } : { n: 0, e: 0, gust: 0 }; o.at == 'rwy' ? place(S, { n: 40 }) : o.at == 'air' ? place(S, { n: -4500, alt: 2500, kt: 96, thr: .7 }) : place(S, { n: -4200, alt: 770, kt: 68, flap: 2, thr: .38, gamma: -3 }); } };
    run = new Run(S, L); run.badAt = o.bad && Math.random() < .7 ? 50 + Math.random() * 160 : 0; run.badK = Math.random() < .65 ? 'engine' : 'pitot'; begin();
  }
  $('freego').onclick = () => { audio(); freeGo(); };
  const HI = { stick: 'stick', thr: 'thr', rud: 'rud', flap: 'flap', trim: 'trim', brake: 'brake' };
  let lastSay = '', lastI = -1, sayAt = 0;
  function freeSay() {
    if (land) return land; if (S.ground && S.gs < 3 && S.ctl.thr < .2) return '在跑道上。油门推满，55 节拉杆，74 节爬升。'; if (S.fail.engine) return '发动机停了。68 节滑翔，先找地方。';
    if (S.n < -200 && Math.abs(S.e) < 500 && Math.abs(Lessons.ang(S.hdg, 0)) < 25 && S.agl < 1500 && S.airT > 3) return Lessons.onFinal(S); return S.ground ? '脚舵管方向，看着跑道尽头。' : '自由飞行中。想降落就飞到跑道南边，对准正北回来。';
  }
  function ui(force) {
    if (!run) return; const s = run.st, i = run.c.i, w = paused ? '' : warn(S); let t = cur == 'free' ? freeSay() : run.say();
    if (s?.live && t != lastSay && !force && i == lastI && performance.now() - sayAt < 1600) t = lastSay;
    if (t != lastSay || force) { $('s1').innerHTML = t; if (i != lastI || force || s?.live) talk(t); lastSay = t; sayAt = performance.now(); }
    const tp = run.note || run.tip(); if ($('s2').innerHTML != tp) $('s2').innerHTML = tp;
    $('pg').style.width = run.prog * 100 + '%'; $('say').classList.toggle('al', !!s?.alarm);
    if (i != lastI || force) { lastI = i; $$('.hi').forEach(e => e.classList.remove('hi')); if (s && HI[s.hi]) $(HI[s.hi]).classList.add('hi'); $('acts').innerHTML = !s ? '' : s.tap ? `<button class="go" data-t="tap">${s.tap}</button>` : s.btns ? s.btns.map((b, k) => `<button data-t="b${k}">${b}</button>`).join('') : s.pick ? s.pick.map((b, k) => `<button data-t="p${k}">${b[0]}</button>`).join('') : ''; }
    const wn = $('warn'); if (wn.textContent != w) wn.textContent = w; wn.hidden = !w || (cur != 'free' && list[cur].id == 'stall' && i < 3);
    const gd = S.ground || S.agl < 25; $('brake').hidden = !gd; $('trim').hidden = gd; if (s?.hi == 'trim') { $('trim').hidden = false; $('brake').hidden = true; }
    const th = Math.round(S.ctl.thr * 100), H = $('thr').clientHeight; $('thr').children[2].textContent = th; $('thr').children[2].style.bottom = 5 + S.ctl.thr * (H - 58) + 'px'; $('thr').children[0].style.height = 12 + S.ctl.thr * (H - 58) + 'px'; $('thr').setAttribute('aria-valuenow', th);
    $('fl').textContent = S.ctl.flap * 10; $('tl').textContent = S.assist.trim ? '自动' : (S.trim > 0 ? '+' : '') + Math.round(S.trim * 50);
    $('nums').innerHTML = [['航向', String(Math.round(S.hdg) % 360 || 360).padStart(3, '0')], ['坡度', Math.abs(S.bank).toFixed(0) + '°' + (S.bank < -2 ? '左' : S.bank > 2 ? '右' : '')], ['离地', Math.round(S.agl / 10) * 10], ['转速', Math.round(S.rpm / 20) * 20]].map(([a, b]) => `<span>${a} <b>${b}</b></span>`).join('');
    const pv = !S.ground && S.n < 250 && S.n > -9000 && Math.abs(S.e) < 900 && Math.abs(Lessons.ang(S.hdg, 0)) < 45 && S.cloud == null && (cur == 'free' || /^(land|ga|circuit)$/.test(list[cur].id) && S.airT > 3 && !S.fail.engine); $('pap').hidden = !pv; if (pv) { const n = Sim.papi(S); $$('#pap i').forEach((e, k) => e.classList.toggle('w', k < n)); }
    boxes = Gauges.panel($('gc'), S, s?.tgt, s?.hi); const m = $('map'); Gauges.map(m, S, { circuit: cur != 'free' && list[cur].id == 'circuit', trail });
  }
  $('acts').onclick = e => { const b = e.target.closest('[data-t]'); if (!b || !run) return; const k = b.dataset.t; if (k == 'tap') run.tap(); else if (k[0] == 'b') { run.press(+k[1]); b.classList.add('d'); b.textContent = '✓ ' + b.textContent.replace('✓ ', ''); } else run.pick(+k[1]); };
  function finish() {
    const ok = !!run.done, l = list[cur];
    if (cur == 'free') return sheet(`<h2>这次到这里</h2><p>${run.fail}</p><div class="row"><button class="go" data-a="again">再飞一次</button><button data-a="out">返回</button></div>`);
    if (ok) { sv.done[l.id] = 1; save(); const n = cur + 1; sheet(`<h2>${l.t}，过关</h2><ul>${run.done.map(x => `<li>${x}</li>`).join('')}</ul><div class="row">${n < list.length ? `<button class="go" data-a="next">下一课：${list[n].t}</button>` : '<button class="go" data-a="free">去自由飞行</button>'}<button data-a="again">再飞一次</button><button data-a="out">返回</button></div>`); talk('过关'); }
    else sheet(`<h2>这次没成</h2><p>${run.fail}</p><p class="soft">你在第 ${run.c.i + 1} 步，共 ${l.steps.length} 步。</p><div class="row"><button class="go" data-a="again">马上重来</button><button data-a="why">再看一遍讲解</button><button data-a="out">返回</button></div>`);
  }
  $('sheet').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; audio(); if (a == 'go') { shut(); begin(); } if (a == 'again') { shut(); W?.setSky(cur == 'free' ? sv.free.sky : 'day', cur == 'free' && sv.free.vis == 'haze' ? .22 : 1); if (cur == 'free') freeGo(); else { run.reset(); begin(); } } if (a == 'next') { shut(); open(cur + 1); } if (a == 'why') open(cur); if (a == 'out') leave(); if (a == 'free') { leave(); $('free').scrollIntoView(); } if (a == 'back') { shut(); if (!exM) paused = false; } };
  $('fx').onclick = leave; $('fp').onclick = () => { if (exM) exT(); paused = !paused; $('fp').textContent = paused ? '继续' : '暂停'; $('fp').setAttribute('aria-pressed', paused); };
  const sb = () => { $('fs').textContent = sv.snd ? '有声' : '静音'; $('fv').setAttribute('aria-pressed', !!sv.talk); }; $('fs').onclick = () => { sv.snd = !sv.snd; save(); sb(); if (sv.snd) audio(); }; $('fv').onclick = () => { sv.talk = !sv.talk; save(); sb(); sv.talk ? talk(lastSay) : sy.cancel(); }; sb();
  $('vw').onclick = () => { view = view == 'cabin' ? 'chase' : 'cabin'; $('vw').textContent = view == 'cabin' ? '外面看' : '回座舱'; look = { x: 0, y: 0 }; };
  // 认一认：暂停，点什么讲什么
  function exT() { exM = !exM; paused = exM; $('ex').setAttribute('aria-pressed', exM); $('fp').textContent = '暂停'; $('fp').setAttribute('aria-pressed', false); if (exM) { $('s1').textContent = '已暂停。点任何仪表或操纵装置，看它是什么。再点一次“认一认”继续飞。'; $('s2').textContent = ''; } else ui(true); }
  $('ex').onclick = exT; const info = k => { const x = C.items[k]; return `<h3>${x[0]}</h3><p>${x[1]}</p><p class="s">${x[2]}</p>`; };
  $('fly').addEventListener('pointerdown', e => { if (!exM || !$('sheet').hidden) return; let k = e.target.closest('[data-k]')?.dataset.k; if (e.target.id == 'gc') { const r = $('gc').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; k = boxes.find(b => x > b[1] && x < b[1] + b[3] && y > b[2] && y < b[2] + b[4])?.[0]; } if (!k) return; e.stopPropagation(); e.preventDefault(); sheet(info(k) + '<div class="row"><button class="go" data-a="back">知道了</button></div>'); }, true);

  // —— 操纵 ——
  function drag(el, dn, mv, up) { let id = null, x0, y0; el.addEventListener('pointerdown', e => { if (id != null || exM || e.target.closest('.vb,.acts')) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { el.setPointerCapture(id); } catch (_) { } dn?.(e); e.preventDefault(); audio(); }); el.addEventListener('pointermove', e => { if (e.pointerId == id) mv(e.clientX - x0, e.clientY - y0); }); const f = e => { if (e.pointerId == id) { id = null; up?.(); } }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, f); }
  let sx = 0, syy = 0, rd = 0, t0 = 0; const kn = $$('#stick b')[0], rn = $$('#rud b')[0];
  const knob = () => { const R = $('stick').clientWidth / 2 - 32, Q = $('stick').clientHeight / 2 - 32; kn.style.transform = `translate(${S.ctl.x * R}px,${S.ctl.y * Q}px)`; rn.style.transform = `translateX(${S.ctl.rud * ($('rud').clientWidth / 2 - 28)}px)`; };
  drag($('stick'), null, (x, y) => { const r = Math.min($('stick').clientWidth, 170) * .42; sx = clamp(x / r, -1, 1); syy = clamp(y / r, -1, 1); }, () => { sx = syy = 0; });
  drag($('rud'), null, x => { rd = clamp(x / ($('rud').clientWidth * .4), -1, 1); }, () => { rd = 0; });
  drag($('thr'), () => { t0 = S.ctl.thr; }, (x, y) => { S.ctl.thr = clamp(t0 - y / ($('thr').clientHeight - 58), 0, 1); });
  drag($('view'), () => { looking = true; }, (x, y) => { look.x = clamp(-x / 110, -2.2, 2.2); look.y = clamp(y / 220, -.7, .6); }, () => { looking = false; });
  drag($('brake'), () => { S.ctl.brake = 1; $('brake').classList.add('on'); }, () => { }, () => { S.ctl.brake = 0; $('brake').classList.remove('on'); });
  const flap = d => { if (run && !exM) S.ctl.flap = clamp(S.ctl.flap + d, 0, 3); }, trim = d => { if (!run || exM) return; if (S.assist.trim) S.thRef += d * .4; else S.trim = clamp(S.trim + d, -.4, .8); };
  $('f0').onclick = () => flap(-1); $('f1').onclick = () => flap(1); const rep = (el, d) => { let h; el.addEventListener('pointerdown', () => { if (exM) return; trim(d); h = setInterval(() => trim(d), 160); }); for (const t of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(t, () => clearInterval(h)); el.addEventListener('click', e => { if (!e.detail) trim(d); }); }; rep($('t0'), -.012); rep($('t1'), .012);
  const kd = {}; addEventListener('keydown', e => { if ($('fly').hidden || !$('sheet').hidden || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (/^arrow| /.test(k)) e.preventDefault(); if (!kd[k]) { if (k == 'f') flap(1); if (k == 'v') flap(-1); if (k == ' ') $('fp').click(); if (k == 'c') $('vw').click(); if (k == 'escape') leave(); if (k == 'enter' && !/BUTTON/.test(document.activeElement?.tagName)) $$('#acts .go')[0]?.click(); } if (k == '[') trim(.006); if (k == ']') trim(-.006); kd[k] = 1; audio(); }); addEventListener('keyup', e => { kd[e.key.toLowerCase()] = 0; }); addEventListener('blur', () => { for (const k in kd) kd[k] = 0; });
  let kb = false; function input(dt) {
    const g = (v, t, r) => v + clamp(t - v, -r * dt, r * dt), ax = (a, b) => (kd[a] ? 1 : 0) - (kd[b] ? 1 : 0), kx = ax('arrowright', 'arrowleft'), ky = ax('arrowdown', 'arrowup'), kr = ax('d', 'a');
    S.ctl.x = kx ? g(S.ctl.x, kx * .75, 1.6) : g(S.ctl.x, sx, sx ? 9 : 5); S.ctl.y = ky ? g(S.ctl.y, ky, 1.1) : g(S.ctl.y, syy, syy ? 9 : 4); S.ctl.rud = kr ? g(S.ctl.rud, kr * .8, 1.6) : g(S.ctl.rud, rd, 7); const kt = ax('w', 's'); if (kt) S.ctl.thr = clamp(S.ctl.thr + kt * .5 * dt, 0, 1); if (kd.b) { S.ctl.brake = 1; kb = true; } else if (kb) { S.ctl.brake = 0; kb = false; }
    if (!looking) { look.x *= Math.exp(-dt * 5); look.y *= Math.exp(-dt * 5); }
  }

  // —— 主循环 ——
  let H = create(), heroOn = true, lt = 0, nd = 0, ut = 0; function heroInit() { place(H, { n: -1500, e: -300, alt: 900, kt: 95, thr: .72 }); W?.setSky('day'); } heroInit();
  new IntersectionObserver(e => { heroOn = e[0].isIntersecting; }).observe($('hero'));
  function frame(dt, once) {
    if (run) {
      if (!paused && !once) {
        input(dt); const nt = S.tdList.length; run.tick(dt); knob(); if (S.tdList.length > nt) thud(S.tdList.at(-1).fpm);
        if (cur == 'free') { if (run.badAt && S.t > run.badAt && S.agl > 900) { S.fail[run.badK] = true; } if (S.td && S.ground && S.gs < 4 && !land) { land = '停稳了。' + tdLines(S).join(''); } if (land && S.airT > 3) { land = null; S.td = null; S.tdList = []; } }
        if ((nd += dt) > .8) { nd = 0; trail.push([S.n, S.e]); if (trail.length > 700) trail.shift(); }
      }
      if (!exM) { ut += dt; if (once || ut > .045) { ut = 0; ui(); } } W?.draw(S, { view, look, dt: paused ? 0 : dt }); sound(); if (!paused && (run.done || run.fail)) finish();
    } else if (W && heroOn && !$('home').hidden) { const rm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (!rm || once) { H.thRef += clamp((900 - H.alt) * 2 - H.vs, -300, 300) * 2e-6; H.phRef = -.16; Sim.step(H, dt || .016); if (Math.hypot(H.n, H.e) > 5000) heroInit(); } W.draw(H, { view: 'orbit', dt: rm ? 0 : dt, dist: innerWidth < 600 ? 16 : 14, lift: -1.4 }); }
  }
  function loop(t) { const dt = Math.min(.05, (t - lt) / 1000 || 0); lt = t; if (!window.__hold) frame(dt); requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && run && !paused) $('fp').click(); });
  window.__t = { S, frame, get run() { return run; }, open, free: freeGo, set paused(v) { paused = v; }, setView: v => { view = v; }, look: (x, y) => { look = { x, y }; } }; // 自动测试用

  // —— 座舱面板 ——
  const P = { horn: [6, 6, 104, 34], compass: [138, 2, 84, 42], fuel: [250, 6, 104, 34], ias: [8, 52, 80, 80], ai: [92, 52, 80, 80], alt: [176, 52, 80, 80], tc: [8, 136, 80, 80], dg: [92, 136, 80, 80], vsi: [176, 136, 80, 80], radio: [264, 52, 90, 62], xpdr: [264, 120, 90, 44], elt: [264, 170, 90, 44], rpm: [8, 222, 72, 72], oil: [86, 222, 84, 72], vac: [176, 222, 84, 72], alts: [266, 222, 88, 72], key: [8, 302, 64, 64], master: [78, 302, 56, 64], pump: [140, 302, 38, 64], beacon: [182, 302, 38, 64], land: [224, 302, 42, 64], pheat: [270, 302, 40, 64], avi: [314, 302, 40, 64], cb: [8, 372, 346, 38], park: [8, 418, 62, 76], thr: [76, 418, 66, 76], mix: [148, 418, 66, 76], flap: [220, 418, 60, 76], shut: [286, 418, 68, 76], trim: [8, 502, 58, 116], sel: [72, 502, 92, 116], yoke: [170, 502, 92, 56], ped: [170, 562, 92, 56], belt: [268, 502, 86, 56], ext: [268, 562, 86, 56] };
  const NM = { horn: '失速喇叭', compass: '磁罗盘', fuel: '油量表', radio: '无线电', xpdr: '应答机', elt: '应急定位', rpm: '转速', oil: '滑油', vac: '真空 电流', alts: '备用静压', key: '点火钥匙', master: '总电门', pump: '油泵', beacon: '防撞灯', land: '外部灯', pheat: '管加热', avi: '航电', cb: '断路器', park: '停留刹车', thr: '油门', mix: '混合比', flap: '襟翼', shut: '燃油切断', trim: '配平轮', sel: '油箱选择', yoke: '驾驶盘', ped: '脚舵', belt: '安全带', ext: '灭火器' };
  let on = {}, pm = 'look', psel = 'ias', pst = 0, ask = [], aq = 0, ar = 0;
  function art(k, x, y, w, h) {
    const cx = x + w / 2, cy = y + h / 2, t = (s, X, Y, z = 13, f = '#dfe6e9', a = 'middle') => `<text x="${X}" y="${Y}" font-size="${z}" fill="${f}" text-anchor="${a}">${s}</text>`, nm = (Y = y + h - 5) => t(NM[k], cx, Y), sw = (c = '#e9eef0', n = 1) => { let s = ''; for (let i = 0; i < n; i++) { const X = n > 1 ? cx - 12 + i * 24 : cx; s += `<rect x="${X - 9}" y="${y + 6}" width="18" height="34" rx="4" fill="#111618" stroke="#5d686d"/><rect x="${X - 7}" y="${on[k] ? y + 8 : y + 23}" width="14" height="15" rx="3" fill="${on[k] ? c : '#7c878c'}"/>`; } return s + nm(); }, dial = (r, Y) => `<circle cx="${cx}" cy="${Y}" r="${r}" fill="#0d1113" stroke="#667177" stroke-width="3"/>`;
    const nd = (a, r, Y, c = '#f3f5f4') => `<path d="M${cx} ${Y}L${cx + Math.sin(a / 57.3) * r} ${Y - Math.cos(a / 57.3) * r}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`, knobR = (c, out) => `<rect x="${cx - 3}" y="${cy - 14}" width="6" height="${out}" fill="#aab5ba"/><circle cx="${cx}" cy="${cy - 22 + out}" r="15" fill="${c}" stroke="#0008" stroke-width="2"/>`;
    switch (k) {
      case 'horn': return `<path d="M${x + 14} ${y + 13}v8h6l8 7V${y + 6}l-8 7z" fill="${on.horn ? '#ff5a3c' : '#dfe6e9'}"/>` + t(NM[k], x + 66, y + 22); case 'compass': return `<rect x="${x + 6}" y="${y + 2}" width="${w - 12}" height="24" rx="8" fill="#0d1113" stroke="#667177" stroke-width="2"/>` + t('33  北  3', cx, y + 19, 13, '#f3f5f4') + nm(y + 39); case 'fuel': return [0, 1].map(i => `<path d="M${x + 16 + i * 26} ${y + 24}a11 11 0 0 1 22 0" fill="none" stroke="#dfe6e9" stroke-width="3"/><path d="M${x + 27 + i * 26} ${y + 24}l6 -8" stroke="#ff7a33" stroke-width="2.5"/>`).join('') + t('油量', x + 86, y + 22);
      case 'radio': return `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="38" rx="5" fill="#0d1113"/>` + t(on.avi || pm != 'start' ? '118.10' : '', cx, y + 29, 19, '#ff9a5c') + nm(); case 'xpdr': return `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="22" rx="4" fill="#0d1113"/>` + t(on.avi || pm != 'start' ? '7000' : '', cx, y + 20, 16, '#ff9a5c') + nm(y + 39); case 'elt': return `<rect x="${x + 8}" y="${y + 5}" width="22" height="18" rx="3" fill="#d8371f"/>` + t('ELT', x + 58, y + 20, 14) + nm(y + 39);
      case 'rpm': return dial(28, y + 30) + nd(pm == 'start' && !on.key ? -130 : -80, 21, y + 30) + nm(); case 'oil': return dial(27, y + 29) + `<path d="M${cx - 17} ${y + 19}A20 20 0 0 1 ${cx + 6} ${y + 10}" stroke="#35d07f" stroke-width="5" fill="none"/>` + nd(pm == 'start' && !on.key ? -110 : -30, 19, y + 29) + nm(); case 'vac': return dial(27, y + 29) + `<path d="M${cx - 10} ${y + 11}A20 20 0 0 1 ${cx + 10} ${y + 11}" stroke="#35d07f" stroke-width="5" fill="none"/>` + nd(pm == 'start' && !on.key ? -90 : 0, 19, y + 29) + nm(); case 'alts': return knobR('#c9d2d6', 24) + nm();
      case 'key': return `<circle cx="${cx}" cy="${y + 24}" r="20" fill="#0d1113" stroke="#667177" stroke-width="3"/><g transform="rotate(${on.key ? 60 : -60} ${cx} ${y + 24})"><rect x="${cx - 4}" y="${y + 5}" width="8" height="34" rx="3" fill="#d9c27a"/></g>` + nm(); case 'master': return sw('#ff5a3c', 2); case 'pump': case 'beacon': case 'pheat': case 'avi': return sw(k == 'beacon' ? '#ff5a3c' : undefined); case 'land': return sw();
      case 'cb': { let s = ''; for (let i = 0; i < 11; i++) s += `<circle cx="${x + 18 + i * 24}" cy="${y + 19}" r="7" fill="#0b0e0f" stroke="#8a959a" stroke-width="2"/>`; return s + t(NM[k], x + 312, y + 24); }
      case 'park': return `<path d="M${x + 14} ${y + (on.park ? 36 : 20)}h34" stroke="#c9d2d6" stroke-width="8" stroke-linecap="round"/><path d="M${cx} ${y + 8}v${on.park ? 28 : 12}" stroke="#aab5ba" stroke-width="5"/>` + nm(); case 'thr': return knobR('#0b0e0f', on.thr ? 24 : 32) + nm(); case 'mix': return knobR('#d8371f', on.mix ? 14 : 32) + nm(); case 'shut': return knobR('#d8371f', 14) + nm();
      case 'flap': return `<path d="M${cx - 6} ${y + 6}v46" stroke="#0b0e0f" stroke-width="7"/>` + [0, 10, 20, 30].map((v, i) => t(v, cx + 15, y + 14 + i * 13, 12)).join('') + `<rect x="${cx - 20}" y="${y + 5}" width="24" height="10" rx="4" fill="#e9eef0"/>` + nm();
      case 'trim': return `<rect x="${cx - 13}" y="${y + 8}" width="26" height="82" rx="9" fill="#0b0e0f"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${cx - 11} ${y + 18 + i * 11}h22" stroke="#7c878c" stroke-width="2.5"/>`).join('') + nm(); case 'sel': return `<circle cx="${cx}" cy="${y + 52}" r="29" fill="#0d1113" stroke="#667177" stroke-width="3"/>` + t('双侧', cx, y + 17, 12) + t('左', x + 9, y + 57, 12) + t('右', x + w - 9, y + 57, 12) + `<g transform="rotate(${on.sel || pm != 'start' ? 0 : -90} ${cx} ${y + 52})"><path d="M${cx} ${y + 28}l8 40h-16z" fill="#d8371f"/></g>` + nm();
      case 'yoke': return `<path d="M${cx - 34} ${y + 8}v17q0 8 10 8h48q10 0 10 -8v-17" fill="none" stroke="#c9d2d6" stroke-width="8" stroke-linecap="round"/>` + nm(); case 'ped': return [-1, 1].map(s => `<rect x="${cx + s * 21 - 14}" y="${y + 5}" width="28" height="30" rx="4" fill="#7c878c"/><path d="M${cx + s * 21 - 9} ${y + 13}h18m-18 7h18m-18 7h18" stroke="#30383c" stroke-width="2"/>`).join('') + nm(); case 'belt': return `<path d="M${x + 8} ${y + 20}h70" stroke="#8a959a" stroke-width="9"/><rect x="${cx - 13}" y="${y + 9}" width="26" height="22" rx="4" fill="${on.belt || pm != 'start' ? '#e9eef0' : '#5d686d'}"/>` + nm(); case 'ext': return `<rect x="${cx - 9}" y="${y + 10}" width="18" height="27" rx="6" fill="#d8371f"/><path d="M${cx} ${y + 10}v-5h11" stroke="#dfe6e9" stroke-width="3" fill="none"/>` + nm();
    } return '';
  }
  function pit() { $('psvg').innerHTML = `<rect width="360" height="626" rx="14" fill="#394146"/><rect x="0" y="0" width="360" height="47" rx="14" fill="#1c2225"/><path d="M0 497H360" stroke="#262b2e" stroke-width="3"/>` + Object.entries(P).map(([k, [x, y, w, h]]) => `<g class="it ${pm == 'look' && k == psel ? 'sel' : ''} ${pm == 'start' && on[k] ? 'ok' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="${C.items[k][0]}">${/^(ias|ai|alt|tc|dg|vsi)$/.test(k) ? `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><canvas data-g="${k}" style="display:block;width:100%"></canvas></foreignObject>` : art(k, x, y, w, h)}<rect class="ring" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/></g>`).join(''); const D = { ias: pm == 'start' ? 0 : 98, bank: pm == 'start' ? 0 : -12, pitch: pm == 'start' ? 0 : 2, alt: pm == 'start' ? 0 : 2480, turn: pm == 'start' ? 0 : -2, ball: 0, hdg: 312, vs: 0 }; $$('#psvg canvas').forEach(c => Gauges.one(c, c.dataset.g, D)); $$('#pmode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m == pm)); }
  const pin = h => { $('pinfo').innerHTML = h; }; function pmode(m) { pm = m; on = {}; pst = 0; if (m == 'look') pin(info(psel)); if (m == 'start') stp(); if (m == 'ask') { ask = Object.keys(C.items).filter(k => C.items[k][3]).sort(() => Math.random() - .5).slice(0, 10); aq = ar = 0; qa(); } pit(); }
  const stp = m => { const s = C.start[pst]; pin(s ? `<h3>第 ${pst + 1} 步，共 ${C.start.length} 步</h3><p>${s[1]}。该动哪一个？</p>${m ? `<p class="s">${m}</p>` : ''}<button data-h="1">提示</button>` : `<h3>发动机转起来了</h3><p>十一步，顺序对了。真机上还要先绕机检查一圈，再念着检查单一项一项做，不靠背。</p><p class="s">记住为什么是这个顺序：先固定人和飞机，再供油供电，再让外面的人躲开，最后才点火。</p><button class="go" data-h="2">再来一遍</button>`); };
  const qa = m => { const k = ask[aq]; pin(k ? `<h3>${C.items[k][3]}</h3><p class="soft">第 ${aq + 1} 题，共 ${ask.length} 题。在面板上点出来。</p>${m ? `<p class="s">${m}</p>` : ''}` : `<h3>${ask.length} 题里一次答对 ${ar} 题</h3><p>${ar > 7 ? '座舱已经很熟了。' : '回到“认一认”，把答错的几个再点一遍。'}</p>${m ? `<p class="s">${m}</p>` : ''}<button class="go" data-h="3">再考一次</button>`); };
  let miss = 0; const mark = (k, c) => { const g = $$(`#psvg [data-k=${k}]`)[0]; g.classList.add(c); setTimeout(() => g.classList.remove(c), 900); };
  function tap(k) {
    if (pm == 'look') { psel = k; pin(info(k)); $$('#psvg .sel').forEach(x => x.classList.remove('sel')); $$(`#psvg [data-k=${k}]`)[0].classList.add('sel'); return; }
    if (pm == 'start') { const s = C.start[pst]; if (!s) return; if (k == s[0]) { on[k] = 1; pst++; stp('上一步：' + s[2]); pit(); } else { stp(on[k] ? `${C.items[k][0]}已经弄好了。` : C.early[k] || `${C.items[k][0]}现在还不用动。`); mark(k, 'bad'); } return; }
    const r = ask[aq]; if (!r) return; if (k == r) { if (!miss) ar++; miss = 0; mark(k, 'ok'); aq++; qa(`对，是${C.items[k][0]}。${C.items[k][2]}`); } else { miss++; mark(k, 'bad'); if (miss > 1) mark(r, 'ok'); qa(miss > 1 ? `答案是闪绿框的${C.items[r][0]}，点它继续。` : `那是${C.items[k][0]}。再找找。`); }
  }
  $('psvg').addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (g) tap(g.dataset.k); }); $('psvg').addEventListener('keydown', e => { if (e.key == 'Enter' || e.key == ' ') { const g = e.target.closest('[data-k]'); if (g) { e.preventDefault(); tap(g.dataset.k); } } });
  $('pmode').onclick = e => { const m = e.target.dataset.m; if (m) { miss = 0; pmode(m); } }; $('pinfo').onclick = e => { const h = e.target.dataset.h; if (h == 1) mark(C.start[pst][0], 'ok'); if (h == 2) pmode('start'); if (h == 3) pmode('ask'); };

  // —— 安全 ——
  $('grp').innerHTML = C.groups.map(([a, b, ks, l]) => `<div><h3>${a}</h3><p>${b}</p><div class="row">${ks.map(k => `<button data-p="${k}">${C.items[k][0]}</button>`).join('')}${l ? `<button class="go" data-go="${l}">去飞这一课</button>` : ''}</div></div>`).join('');
  $('lin').innerHTML = C.liner.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  const go = id => { tab('home'); open(list.findIndex(l => l.id == id)); };
  function quiz(p) {
    const q = C.quiz[sv.qz]; if (!q) { $('qz').innerHTML = `<p class="qs">十二题答对 ${sv.qr} 题。</p><p>${sv.qr > 9 ? '判断很稳。真遇到时，难的是在紧张里还记得顺序。' : '错的那几题，去对应的课里飞一遍会记得更牢。'}</p><button class="go" data-r="1">重新答一遍</button>`; return; }
    $('qz').innerHTML = `<p class="soft">第 ${sv.qz + 1} 题，共 ${C.quiz.length} 题</p><p class="qs">${q[0]}</p><div class="o">${q[1].map((o, i) => `<button data-i="${i}" ${p != null ? 'disabled' : ''} class="${p != null ? i == q[2] ? 'y' : i == p ? 'n' : '' : ''}">${o}</button>`).join('')}</div>${p != null ? `<p><b>${p == q[2] ? '对。' : '不对。'}</b>${q[3]}</p><div class="row"><button class="go" data-n="1">下一题</button>${q[4] ? `<button data-go="${q[4]}">去飞这一课</button>` : ''}</div>` : ''}`;
  }
  $('safe').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.p) { psel = d.p; tab('pit'); pmode('look'); } if (d.i != null) { if (+d.i == C.quiz[sv.qz][2]) sv.qr++; quiz(+d.i); } if (d.n) { sv.qz++; save(); quiz(); } if (d.r) { sv.qz = sv.qr = 0; save(); quiz(); } if (d.go) { if (b.closest('#qz')) { sv.qz++; save(); quiz(); } go(d.go); } }; quiz();

  // —— 速查 ——
  $('spd').innerHTML = [['全襟翼失速', '白弧起点', 40, 'r'], ['不放襟翼失速', '绿弧起点', 48, 'r'], ['抬前轮', '起飞', 55, ''], ['最陡爬升', '前面有障碍时', 62, ''], ['五边进近', '全襟翼', 65, 'g'], ['最远滑翔', '发动机停车', 68, 'g'], ['最快爬升', '平时爬升', 74, 'g'], ['襟翼 20、30 度上限', '白弧终点', 85, 'y'], ['襟翼 10 度上限', '', 110, 'y'], ['机动速度', '颠簸时别超过', 105, 'y'], ['正常巡航上限', '绿弧终点', 129, 'y'], ['绝不能超过', '红线', 163, 'r']].sort((a, b) => a[2] - b[2]).map(([a, b, v, c]) => `<li><span>${a}<small>${b}</small></span><i class="${c}" style="width:${v / 163 * 100}%">${v}</i></li>`).join('');
  $('cks').innerHTML = [['起飞', ['油门推满，瞄一眼转速和滑油', '脚舵守中线', '55 节轻轻拉杆', '74 节爬升']], ['着陆', ['五边 65 节，两红两白', '全襟翼，对准中线', '过入口收光油门', '看跑道尽头，慢慢带杆', '主轮先落，再刹车']], ['失速', ['推杆，减小迎角', '机翼改平', '油门推满', '速度起来再柔和拉起']], ['复飞', ['油门推满', '抬头到爬升姿态', '襟翼收到 20 度', '确认上升、过 60 节，再逐档收完']], ['空中停车', ['68 节滑翔', '选地方，朝它飞', '油箱双侧、油泵开、富油、点火', '121.5 喊 Mayday，应答机 7700', '确定能到，再放襟翼']], ['误入云中', ['只看姿态仪，先改平', '15 度坡度转 180 度', '保持高度，直到飞出去', '联系管制']]].map(([t, l]) => `<div><h3>${t}</h3><ol>${l.map(x => `<li>${x}</li>`).join('')}</ol></div>`).join('');
  $('keys').innerHTML = [['↑ ↓ ← →', '驾驶杆，↓ 是拉杆'], ['W S', '油门加减'], ['A D', '脚舵左右'], ['F V', '襟翼放、收'], ['[ ]', '配平抬头、低头'], ['B', '刹车'], ['C', '座舱、机外切换'], ['空格', '暂停']].map(([a, b]) => `<span><kbd>${a}</kbd> ${b}</span>`).join('');

  function tab(k) { for (const n of ['home', 'pit', 'safe', 'ref']) { $(n).hidden = n != k; $('t-' + n).setAttribute('aria-selected', n == k); } if (k == 'pit') pit(); scrollTo(0, 0); }
  for (const n of ['home', 'pit', 'safe', 'ref']) $('t-' + n).onclick = () => tab(n); pmode('look'); home();
  addEventListener('resize', () => { if (run) frame(0, true); }); document.fonts?.ready.then(() => { if (!$('pit').hidden) pit(); }); document.fonts?.load('700 18px "Barlow Semi Condensed"');
  if (!W) { const n = document.createElement('p'); n.className = 'soft'; n.textContent = '这台设备没能打开三维画面，窗外会是空的，但仪表照常工作，可以当“云里飞”来练。换个浏览器通常能解决。'; $('lessons').prepend(n); }
  requestAnimationFrame(loop);
}
