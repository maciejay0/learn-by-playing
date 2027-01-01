// 窗外的世界：地面、机场、天空、飞机模型。只读飞行状态 S，不改它。
(function () {
  THREE.ColorManagement.legacyMode = false;
  const { RWY, ground, papi, mat, clamp } = Sim, T = THREE;
  const col = h => new T.Color(h);
  const SKY = {
    day: { top: '#2b7fd4', hor: '#cfe8f6', sun: '#fff6e0', si: 1.05, amb: .72, gnd: 1 },
    dusk: { top: '#3a4f93', hor: '#f6b98a', sun: '#ffb277', si: .85, amb: .5, gnd: .72 }
  };
  let R = 7; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  const Lm = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));

  // 用一串截面拼出机身
  function loft(sec, seg = 14, pow = 2.6) {
    const P = [], I = [];
    sec.forEach(([z, w, up, dn, y]) => { for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / pow); P.push(k(c) * w, y + k(s) * (s > 0 ? up : dn), z); } });
    for (let j = 0; j < sec.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; I.push(a, b, a + seg, b, b + seg, a + seg); }
    const cap = (j, f) => { for (let i = 1; i < seg - 1; i++) f ? I.push(j * seg, j * seg + i + 1, j * seg + i) : I.push(j * seg, j * seg + i, j * seg + i + 1); };
    cap(0, 1); cap(sec.length - 1, 0);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function plane() {
    const g = new T.Group(), W = Lm('#e9edee'), O = Lm('#f0561d'), K = Lm('#2a3136'), GL = Lm('#36566b', { transparent: true, opacity: .8 });
    const add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
    // z 为负是机头方向
    add(loft([[-2.32, .3, .2, .26, .02], [-2.2, .46, .3, .38, .02], [-1.5, .54, .36, .46, .02], [-.95, .56, .4, .5, .02]]), W).name = 'cowl';
    add(loft([[-.95, .56, .4, .5, .02], [-.3, .57, .42, .55, .0], [1, .55, .5, .52, .02], [2.2, .36, .42, .32, .1], [4.6, .1, .2, .1, .24], [5.1, .05, .1, .06, .28]]), W).name = 'skin';
    add(loft([[-2.21, .47, .05, .06, -.08], [-1.5, .553, .06, .07, -.08], [-.3, .585, .07, .08, -.08], [1, .56, .07, .08, -.04], [2.4, .35, .05, .06, .06], [4.4, .13, .03, .03, .2]]), O).name = 'stripe';
    const cab = new T.Group(); cab.name = 'glass'; g.add(cab);
    add(loft([[-1.02, .5, .06, .05, .4], [-.42, .52, .58, .06, .4], [.5, .52, .6, .06, .4], [1.7, .36, .3, .06, .4]]), GL, 0, 0, 0, cab);
    add(new T.BoxGeometry(1.06, .1, 1.5), W, 0, 1.0, .25, cab);
    const wing = (s) => {
      const w = new T.Group(); w.position.set(s * .5, 1.0, -.45); w.rotation.z = s * .03; w.name = 'wing'; g.add(w);
      const inner = 2.9, tot = 5; add(new T.BoxGeometry(tot, .17, 1.15), W, s * tot / 2, 0, .45, w); add(new T.BoxGeometry(tot, .09, .16), W, s * tot / 2, .0, -.17, w); add(new T.BoxGeometry(.3, .19, 1.62), O, s * (tot + .1), 0, .66, w);
      const fl = new T.Group(); fl.name = 'flap'; fl.position.set(0, 0, 1.03); w.add(fl); add(new T.BoxGeometry(inner - .1, .1, .42), W, s * inner / 2, 0, .22, fl);
      const ai = new T.Group(); ai.name = 'ail'; ai.position.set(0, 0, 1.03); w.add(ai); add(new T.BoxGeometry(tot - inner - .06, .1, .42), O, s * (inner + (tot - inner) / 2), 0, .22, ai);
      const st = add(new T.BoxGeometry(.07, 2.75, .15), W, s * 1.7, .33, -.12); st.rotation.z = -s * 1.12; st.name = 'strut'; return { fl, ai };
    };
    const wl = wing(-1), wr = wing(1);
    const tail = s => add(new T.BoxGeometry(1.65, .09, .72), W, s * .86, .34, 4.45).name = 'htail'; tail(1); tail(-1);
    const el = new T.Group(); el.name = 'elev'; el.position.set(0, .34, 4.82); g.add(el); add(new T.BoxGeometry(3.36, .07, .42), O, 0, 0, .22, el);
    const fin = new T.Shape(); fin.moveTo(3.4, .3); fin.lineTo(4.4, .5); fin.lineTo(4.95, 1.75); fin.lineTo(5.25, 1.75); fin.lineTo(5.05, .3);
    const fg = new T.ExtrudeGeometry(fin, { depth: .08, bevelEnabled: false }); const fm = add(fg, W, .04); fm.rotation.y = -Math.PI / 2; fm.name = 'fin';
    const ru = new T.Group(); ru.name = 'rud'; ru.position.set(0, .3, 5.1); g.add(ru); const rm = add(new T.BoxGeometry(.07, 1.42, .4), O, 0, .73, .28, ru); rm.rotation.x = .13;
    const wh = new T.CylinderGeometry(.21, .21, .14, 14); wh.rotateZ(Math.PI / 2);
    const gn = g.children.length; for (const [x, z] of [[-1.3, .28], [1.3, .28], [0, -1.42]]) { add(wh, K, x, -1.14, z); if (x) { const l = add(new T.BoxGeometry(.98, .06, .16), W, x * .66, -.76, .25); l.rotation.z = x > 0 ? -.72 : .72; add(new T.SphereGeometry(.2, 10, 8), W, x, -1.02, z).scale.set(.6, .8, 1.6); } else { add(new T.BoxGeometry(.08, .72, .1), W, 0, -.76, z); add(new T.SphereGeometry(.2, 10, 8), W, 0, -1.02, z).scale.set(.6, .8, 1.6); } }
    g.children.slice(gn).forEach(o => { o.name = 'gear'; }); const pr = new T.Group(); pr.name = 'prop'; pr.position.set(0, .02, -2.42); g.add(pr); add(new T.ConeGeometry(.17, .34, 14).rotateX(-Math.PI / 2), O, 0, 0, -.08, pr);
    const bl = add(new T.BoxGeometry(.13, 1.88, .04), K, 0, 0, 0, pr), disc = add(new T.CircleGeometry(.95, 28), new T.MeshBasicMaterial({ color: '#9fb0ba', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, pr);
    // 从里面看到的风挡立柱和遮光板
    const ins = new T.Group(); ins.name = 'ins'; g.add(ins); const DK = new T.MeshBasicMaterial({ color: '#20262a' });
    const bar = (x, y, z, w, h, r) => { const m = add(new T.BoxGeometry(w, h, .05), DK, x, y, z, ins); m.rotation.z = r; };
    bar(-.63, .75, -.62, .06, .9, .12); bar(.63, .75, -.62, .06, .9, -.12); bar(0, 1.12, -.6, 1.4, .1, 0);
    const gl = add(loft([[-1.0, .5, .05, .06, .36], [-.72, .56, .075, .3, .36]], 20), DK, 0, 0, 0, ins);
    // 结冰时才露出来的：机翼、尾翼前缘的冰，前窗四周的霜
    const IC = new T.MeshLambertMaterial({ color: '#a9dcf5', emissive: '#2c5468' }), icy = []; for (const w of g.children.filter(o => o.name == 'wing')) icy.push(add(new T.BoxGeometry(5, .26, .46), IC, Math.sign(w.position.x) * 2.5, 0, -.1, w)); for (const s of [1, -1]) icy.push(add(new T.BoxGeometry(1.65, .16, .3), IC, s * .86, .34, 4.12));
    const fc = document.createElement('canvas'); fc.width = 512; fc.height = 256; { const x = fc.getContext('2d'); for (let i = 0; i < 2600; i++) { const px = rnd() * 512, py = rnd() * 256, d = Math.hypot((px - 256) / 256, (py - 128) / 128) - .52; if (d < rnd() * .45) continue; const a = rnd() * 6.3, l = 6 + rnd() * 20; x.strokeStyle = `rgba(240,250,255,${.12 + rnd() * .3})`; x.lineWidth = 1 + rnd() * 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } }
    const frost = add(new T.PlaneGeometry(1.5, .8), new T.MeshBasicMaterial({ map: new T.CanvasTexture(fc), transparent: true, depthWrite: false, opacity: 0 }), 0, .79, -.68, ins); frost.renderOrder = 5;
    let prop = 0, fast = false; return {
      g, ice(k) { for (const m of icy) { m.visible = k > .03; m.scale.set(1, .72 + k * .5, .5 + k * .8); } frost.visible = k > .03; frost.material.opacity = Math.min(1, k * 1.25); }, eye: [0, .8, -.12], dist: 15, cy: -.055, sh: [4.6, 3.6], fly(S, sf, o) { wl.ai.rotation.x = sf[0] * .35; wr.ai.rotation.x = -sf[0] * .35; el.rotation.x = -sf[1] * .42; ru.rotation.y = sf[2] * .4; wl.fl.rotation.x = wr.fl.rotation.x = S.flap * .55; prop += S.rpm / 60 * 6.28 * (o.dt || .016); pr.rotation.z = -prop; fast = S.rpm > 400; disc.visible = fast; disc.material.opacity = o.view == 'cabin' ? .05 : .16; bl.visible = !fast || o.view != 'cabin'; },
      cabin(c) { cab.visible = !c; ins.visible = c; bl.visible = !fast || !c; },
      parts: { ail: [wl.ai, wr.ai], elev: [el], rud: [ru], flap: [wl.fl, wr.fl], prop: [pr], spoil: [] }, wing: { tip: 5.3, y: x => 1.1 + x * .03, le: () => -.5, te: () => .6, tail: [0, .4, 4.9], prop: [0, 0, -2.6], ail: 4.4 }
    };
  }

  function fields() { // 机场周围 14 公里见方的地面贴图
    const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), m = N / 14000;
    const X = e => (e + 7000) * m, Y = n => (7750 - n) * m;
    x.fillStyle = '#7fa65a'; x.fillRect(0, 0, N, N);
    const pal = ['#7da653', '#93b562', '#b7bd6c', '#c9b873', '#6a9449', '#a4ad5c', '#86a85b', '#bdae6c', '#5f8a45'];
    for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) { const w = N / 26, sx = i * w + (rnd() - .5) * 8, sy = j * w + (rnd() - .5) * 8; x.fillStyle = pal[rnd() * pal.length | 0]; x.fillRect(sx, sy, w * (.98 + rnd() * .1), w * (.98 + rnd() * .1)); if (rnd() < .6) { x.strokeStyle = 'rgba(60,80,30,.13)'; x.lineWidth = 1.4; x.beginPath(); const h = rnd() < .5; for (let k = 4; k < w; k += 5) h ? (x.moveTo(sx + k, sy), x.lineTo(sx + k, sy + w)) : (x.moveTo(sx, sy + k), x.lineTo(sx + w, sy + k)); x.stroke(); } if (rnd() < .3) { x.fillStyle = pal[rnd() * pal.length | 0]; x.fillRect(sx, sy, w / 2, w); } }
    const blob = (e, n, r, f) => { x.fillStyle = f; for (let k = 0; k < 26; k++) { x.beginPath(); x.arc(X(e + (rnd() - .5) * r * 1.6), Y(n + (rnd() - .5) * r * 1.6), r * m * (.2 + rnd() * .3), 0, 7); x.fill(); } };
    woods.forEach(w => blob(w[0], w[1], w[2], '#4f7a3f'));
    const river = (w, f) => { x.strokeStyle = f; x.lineWidth = w * m; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); for (let n = -6300; n <= 7800; n += 200) { const e = -3700 + 700 * Math.sin(n / 1500) + 260 * Math.sin(n / 610); n < -6200 ? x.moveTo(X(e), Y(n)) : x.lineTo(X(e), Y(n)); } x.stroke(); };
    river(330, '#c8c08a'); river(260, '#4e92b8'); river(120, '#5aa3c9');
    x.fillStyle = '#4e92b8'; x.beginPath(); x.ellipse(X(4200), Y(-2600), 800 * m, 520 * m, .5, 0, 7); x.fill();
    const road = (p, w, f) => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); p.forEach(([e, n], i) => i ? x.lineTo(X(e), Y(n)) : x.moveTo(X(e), Y(n))); x.stroke(); };
    const rd = [[[-7000, -2050], [0, -1850], [2600, -1500], [7000, -1900]], [[1500, -6300], [1350, -1700], [1250, 900], [2500, 3500], [2700, 7700]], [[-7000, 4600], [-2000, 4200], [2600, 3900], [7000, 4500]], [[330, 700], [1260, 760]]];
    rd.forEach(p => { road(p, 6, '#d9d6c6'); road(p, 3.4, '#8d9294'); });
    x.fillStyle = '#b3aea2'; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (Math.hypot(i - 4, j - 4) < 4.6) x.fillRect(X(1900 + i * 210), Y(3900 - j * 200 + 750), 24, 23);
    x.fillStyle = '#8fb768'; x.fillRect(X(-260), Y(1800), 640 * m, 2100 * m);
    const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; t.generateMipmaps = true; return t;
  }
  const woods = [[-1900, -900, 520], [-2300, 2300, 700], [2500, -3400, 650], [3300, 900, 560], [-600, 4300, 640], [-5200, -3800, 900], [5300, 2500, 800], [800, -4200, 480], [-5400, 1500, 700]];

  function make(cv) {
    let rd; try { rd = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    rd.outputEncoding = T.sRGBEncoding; rd.autoClear = false; rd.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    const sc = new T.Scene(), s2 = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, 4, 60000), c2 = new T.PerspectiveCamera(52, 1, .12, 120);
    sc.fog = new T.FogExp2('#cfe8f6', .00005);
    const sun = new T.DirectionalLight('#fff', 1), amb = new T.HemisphereLight('#dcefff', '#8a9a6a', .7), sun2 = sun.clone(), amb2 = amb.clone(); sun.position.set(-.55, .75, -.25); sun2.position.copy(sun.position); sc.add(sun, amb); s2.add(sun2, amb2);
    const skyU = { a: { value: col('#2b7fd4') }, b: { value: col('#cfe8f6') }, k: { value: 0 }, f: { value: col('#cdd6da') }, s: { value: sun.position.clone().normalize() }, sc: { value: col('#fff6e0') } };
    const sky = new T.Mesh(new T.SphereGeometry(50000, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: skyU, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,f,s,sc;uniform float k;void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec3 c=mix(b,a,pow(h,.55));float g=max(dot(d,s),0.);c+=sc*(pow(g,900.)*1.2+pow(g,18.)*.16);c=mix(c,f,k);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}' })); sky.renderOrder = -5; sky.frustumCulled = false; sc.add(sky);
    // 远处的地形：跟着飞机走的一大块网格，铺重复的田地花纹
    const tile = (() => { const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), k = 14, w = N / k, pal = ['#7da653', '#93b562', '#b7bd6c', '#c9b873', '#6a9449', '#a4ad5c', '#86a85b', '#bdae6c', '#5f8a45', '#4f7a3f']; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { x.fillStyle = pal[rnd() * pal.length | 0]; x.fillRect(i * w, j * w, w + 1, w + 1); if (rnd() < .4) { x.fillStyle = pal[rnd() * pal.length | 0]; rnd() < .5 ? x.fillRect(i * w, j * w, w / 2, w) : x.fillRect(i * w, j * w, w, w / 2); } } x.strokeStyle = '#a9a894'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, w * 4); x.lineTo(N, w * 4); x.moveTo(w * 9, 0); x.lineTo(w * 9, N); x.stroke(); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.encoding = T.sRGBEncoding; return t; })();
    const n = 128, CS = 640, gg = new T.PlaneGeometry(CS * n, CS * n, n, n); gg.rotateX(-Math.PI / 2); const pp = gg.attributes.position, uv = gg.attributes.uv, cc = new T.Float32BufferAttribute(new Float32Array(pp.count * 3), 3), px0 = Float32Array.from({ length: pp.count }, (_, i) => pp.getX(i)), pz0 = Float32Array.from({ length: pp.count }, (_, i) => pp.getZ(i)), c1 = col('#fdfdf6'), c3 = col('#a9c79a'), c4 = col('#c9cbb4'), tc = new T.Color(); gg.setAttribute('color', cc);
    const hill = new T.Mesh(gg, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, map: tile })); hill.frustumCulled = false; sc.add(hill); let hx = 1e9, hz = 0, hf = 0;
    function terrain(x, z) { x = Math.round(x / CS / 4) * CS * 4; z = Math.round(z / CS / 4) * CS * 4; if (Math.abs(x - hx) + Math.abs(z - hz) < CS * 9 && hf == RWY.flat) return; hx = x; hz = z; hf = RWY.flat; for (let i = 0; i < pp.count; i++) { const E = px0[i] + x, Z = pz0[i] + z, N = -Z, h = ground(N, E); pp.setXYZ(i, E, Math.abs(E) < 6900 && Math.abs(Z + 750) < 6900 && h < 8 ? -9 : h - 1, Z); uv.setXY(i, E / 7600, N / 7600); tc.copy(c1).lerp(h > 260 ? c4 : c3, clamp(h / 260, 0, 1)); cc.setXYZ(i, tc.r, tc.g, tc.b); } pp.needsUpdate = uv.needsUpdate = cc.needsUpdate = true; gg.computeVertexNormals(); }
    const plate = new T.Mesh(new T.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: fields() })); plate.position.set(0, 0, -750); sc.add(plate);
    // 贴在地面上的东西：跑道、滑行道、标线。关掉深度测试，远处不会闪
    const dc = document.createElement('canvas'); dc.width = dc.height = 32; const dx = dc.getContext('2d'), gr = dx.createRadialGradient(16, 16, 2, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 32, 32); const dot = new T.CanvasTexture(dc);
    const pr = rd.getPixelRatio(), M4 = new T.Matrix4(); hill.renderOrder = -3; plate.renderOrder = -2; let fg = sc;
    function field(len, half, papiN, big) {
    fg = new T.Group(); sc.add(fg); const g0 = fg;
    { // 机场附近的草地细纹，低空时才看得出速度和高度
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 420; i++) { x.fillStyle = rnd() < .5 ? `rgba(40,70,20,${.1 + rnd() * .3})` : `rgba(235,240,170,${.08 + rnd() * .22})`; const r = 1 + rnd() * 5; x.fillRect(rnd() * 128, rnd() * 128, r, r * .7); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(big ? 92 : 75, (len + 2580) / 24); t.anisotropy = 8; t.encoding = T.sRGBEncoding;
      const m = new T.Mesh(new T.PlaneGeometry(big ? 2200 : 1800, len + 2580).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: t, blending: T.CustomBlending, depthTest: false, depthWrite: false })); m.position.set(0, .01, -(len / 2 - 450)); m.renderOrder = -1; if (big) { const u = new T.Mesh(new T.PlaneGeometry(1300, len + 1500).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#8fb768', depthTest: false, depthWrite: false })); u.position.set(120, 0, -len / 2); u.renderOrder = -1.5; fg.add(u); } fg.add(m); 
    }
    const flat = (w, l, c, e, N, o = 2, r = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: c, depthTest: false, depthWrite: false })); m.position.set(e, 0.02, -N); m.rotation.y = r; m.renderOrder = o; fg.add(m); return m; };
    flat(big ? 25 : 18, len, '#6d7478', 150, len / 2, 1); for (const q of big ? [20, 800, 1600, 2300, len - 20] : [20, 750, len - 20]) flat(150, big ? 25 : 18, '#6d7478', 75, q, 1); big ? flat(330, 1100, '#7d8488', 330, 1400, 1) : flat(190, 330, '#7d8488', 250, 700, 1); flat(half * 2 + 12, len + 120, '#5e666a', 0, len / 2, 2); flat(half * 2, len, '#3f464b', 0, len / 2, 3);
    const marks = [], q = (w, l, e, N) => marks.push([w, l, e, N]);
    for (const s of [1, -1]) { const Z = d => s > 0 ? d : len - d; for (let i = 0; i < 5; i++) for (const k of [1, -1]) q(2, 30, k * (3 + i * 3.4), Z(22)); for (const k of [1, -1]) { q(6, 45, k * 8.5, Z(big ? 400 : 300)); for (let i = 0; i < 3; i++) q(1.8, 22, k * (6.5 + i * 3), Z(150)); for (let i = 0; i < 2; i++) q(1.8, 22, k * (6.5 + i * 3), Z(450)); } }
    for (let N = 110; N < len - 100; N += 60) q(.9, 36, 0, N); for (const k of [1, -1]) q(.9, len - 10, k * (half - 1), len / 2);
    const mg = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#f4f6f4', depthTest: false, depthWrite: false }), marks.length); marks.forEach(([w, l, e, N], i) => { M4.makeScale(w, 1, l); M4.setPosition(e, .03, -N); mg.setMatrixAt(i, M4); }); mg.renderOrder = 4; mg.frustumCulled = false; fg.add(mg);
    const num = (t, N, r) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f4f6f4'; x.font = '900 210px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 136, 240); const m = new T.Mesh(new T.PlaneGeometry(15, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false })); m.position.set(0, .03, -N); m.rotation.y = r; m.renderOrder = 5; fg.add(m); }; num('36', 62, 0); num('18', len - 62, Math.PI);
    // PAPI 和跑道灯
    const pts = (arr, size, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); const cs = arr.map(() => 1); g.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); const m = new T.Points(g, new T.PointsMaterial({ size, sizeAttenuation: false, vertexColors: !c, color: c || '#fff', fog: false, map: dot, transparent: true, depthWrite: false })); m.renderOrder = 8; m.frustumCulled = false; fg.add(m); return m; };
    const pap = pts([0, 1, 2, 3].flatMap(i => [-half - 14 - (3 - i) * 13, 1.2, -papiN]), 9 * pr); const e1 = []; for (let N = 0; N <= len; N += 60) e1.push(-half - 2, .5, -N, half + 2, .5, -N); if (big) for (let N = 60; N <= 840; N += 60) for (const q of N == 300 ? [-20, -10, 0, 10, 20] : [-1.5, 1.5]) e1.push(q, 1, N); const el = pts(e1, 3 * pr, '#fffbe6'), g1 = []; for (let i = -5; i <= 5; i++) g1.push(i * 4, .5, 2); const gl = pts(g1, 3.4 * pr, '#38e07a');
    return { g: g0, pap, el, gl };
    }
    // 建筑、树、小镇
    const box = (w, h, d, c, e, N, y = h / 2) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), Lm(c)); m.position.set(e, y, -N); fg.add(m); return m; };
    const FA = field(1500, 20, 300, false);
    for (let i = 0; i < 4; i++) { box(34, 9, 30, i % 2 ? '#e8ecee' : '#c9d6dd', 325, 580 + i * 48); const r = new T.Mesh(new T.CylinderGeometry(17, 17, 30, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(0), Lm('#d9552a')); r.scale.y = .35; r.position.set(325, 9, -(580 + i * 48)); r.rotation.z = Math.PI / 2 * 0; fg.add(r); }
    box(9, 24, 9, '#eef0ee', 330, 800); box(14, 5, 14, '#4a7389', 330, 800, 26.5); box(16, 1.2, 16, '#d9552a', 330, 800, 29.6); box(50, 8, 20, '#dfe3e0', 320, 850);
    const FB = field(3000, 22.5, 400, true);
    box(70, 14, 620, '#dfe5e6', 520, 1400); box(74, 3, 626, '#4a7389', 520, 1400, 15.5); for (let i = 0; i < 7; i++) { box(60, 4, 4, '#b9c3c9', 455, 1130 + i * 90, 6); if (i % 2) { box(4, 4, 34, '#f1f4f5', 400, 1130 + i * 90, 4); box(32, .8, 5, '#c5ced3', 400, 1130 + i * 90, 3); box(1, 7, 5, ['#1660a8', '#f0561d', '#157a43'][i % 3], 400, 1130 + i * 90 - 15, 8); } }
    box(12, 46, 12, '#eef0ee', 560, 1850); box(20, 7, 20, '#4a7389', 560, 1850, 49.5); box(22, 1.4, 22, '#d9552a', 560, 1850, 53.6); for (let i = 0; i < 3; i++) box(90, 24, 80, i % 2 ? '#e8ecee' : '#c9d6dd', 520, 2050 + i * 110);
    fg = sc;
    const inst = (geo, m, arr) => { const o = new T.InstancedMesh(geo, m, arr.length); arr.forEach((a, i) => { M4.compose(new T.Vector3(a[0], a[1], -a[2]), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a[6] || 0), new T.Vector3(a[3], a[4], a[5])); o.setMatrixAt(i, M4); if (a[7]) o.setColorAt(i, col(a[7])); }); o.frustumCulled = false; sc.add(o); return o; };
    const tr = []; woods.forEach(([e, N, r]) => { for (let i = 0; i < 95; i++) { const s = 9 + rnd() * 9, x = e + (rnd() - .5) * r * 2, y = N + (rnd() - .5) * r * 2; tr.push([x, s * .55, y, s * .55, s * 1.2, s * .55, 0, ['#3f6b38', '#4d7a3f', '#5a8746'][rnd() * 3 | 0]]); } }); for (let i = 0; i < 260; i++) { const e = (rnd() - .5) * 9000, N = (rnd() - .5) * 9000 + 700; if (Math.abs(e) < 480 && N > -900 && N < 2300) continue; const s = 8 + rnd() * 6; tr.push([e, s * .5, N, s * .6, s, s * .6, 0, '#4d7a3f']); }
    inst(new T.ConeGeometry(.8, 1, 6), Lm('#fff'), tr);
    const hs = [], hc = ['#e9e2d4', '#d7c8b0', '#f1efe9', '#c9b49a', '#dfe4e6']; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { if (Math.hypot(i - 4, j - 4) > 4.6) continue; for (let k = 0; k < 4; k++) { const core = Math.hypot(i - 4, j - 4) < 1.8, h = core ? 18 + rnd() * 46 : 6 + rnd() * 7; hs.push([1950 + i * 210 + (k % 2) * 75, h / 2, 4570 - j * 200 - (k > 1 ? 72 : 0), 34 + rnd() * 18, h, 30 + rnd() * 16, 0, hc[rnd() * 5 | 0]]); } } for (let i = 0; i < 40; i++) { const e = (rnd() - .5) * 8000, N = -1700 + (rnd() - .5) * 500; if (Math.abs(e) > 400) hs.push([e, 4, N, 14, 8, 11, rnd(), hc[rnd() * 5 | 0]]); }
    inst(new T.BoxGeometry(1, 1, 1), Lm('#fff'), hs);
    const sock = new T.Group(); sock.position.set(-60, 0, -430); const pole = new T.Mesh(new T.CylinderGeometry(.18, .18, 8), Lm('#ddd')); pole.position.y = 4; sock.add(pole); const sk = new T.Group(); sk.position.y = 8; sock.add(sk); for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.CylinderGeometry(.9 - i * .11, .79 - i * .11, 1.3, 10), Lm(i % 2 ? '#fff' : '#f0561d')); m.rotation.x = Math.PI / 2; m.position.z = -.8 - i * 1.3; sk.add(m); } sock.scale.setScalar(1.5); sc.add(sock);
    // 复飞课里停在跑道上的车
    const car = new T.Group(); const b = (w, h, d, c, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c })); m.position.set(0, y, z); car.add(m); }; b(5, 4.2, 9, '#f4c400', 2.8, 1.5); b(5, 3.2, 3.4, '#e23b2a', 2.2, -5); b(5.2, .8, 13, '#30363a', .7, -.6); car.visible = false; car.rotation.y = 1.2; car.traverse(o => o.renderOrder = 6); sc.add(car);
    // 引导光圈：下一个是橙色，后面的是白色
    const RG = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.TorusGeometry(1, .07, 8, 40), new T.MeshBasicMaterial({ color: '#fff', transparent: true, fog: false, depthWrite: false })); m.renderOrder = 8.5; m.visible = false; sc.add(m); RG.push(m); }
    const cN = col('#ff6a1f'), cW = col('#ffffff'); function ringsAt(S) { const t = performance.now() / 1000; RG.forEach((m, i) => { const h = S.hoops?.[(S.hi || 0) + i]; m.visible = !!h; if (!h) return; m.position.set(h.e, h.h, -h.n); m.rotation.set(0, Math.atan2(h.de, -h.dn) + Math.PI, 0); m.scale.set(h.r, h.r, h.r * (i ? 1 : 1.3)); m.material.color.copy(i ? cW : cN); m.material.opacity = i ? .62 - i * .09 : .8 + .18 * Math.sin(t * 5); }); }
    // 云
    const kc = document.createElement('canvas'); kc.width = 256; kc.height = 128; const kx = kc.getContext('2d'); for (let i = 0; i < 46; i++) { const px = 40 + rnd() * 176, r = 14 + rnd() * 26 * (1 - Math.abs(px - 128) / 150), py = 84 - rnd() * 44 * (1 - Math.abs(px - 128) / 130), g = kx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); kx.fillStyle = g; kx.fillRect(0, 0, 256, 128); } const kt = new T.CanvasTexture(kc), clouds = []; for (let i = 0; i < 30; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: kt, transparent: true, depthWrite: false, opacity: .92, fog: true })), w = 1500 + rnd() * 1800; s.scale.set(w, w * .42, 1); const a = rnd() * 6.3, d = 5000 + rnd() * 17000; s.position.set(Math.cos(a) * d, 1350 + rnd() * 900, Math.sin(a) * d - 750); s.renderOrder = 9; sc.add(s); clouds.push(s); }
    // 雷暴：一大团深色的云，顶上往东铺开成铁砧，底下是雨帘，偶尔闪电
    const ST = new T.Group(); ST.visible = false; sc.add(ST); const puff = (x, y, z, w, h, c, o, r) => { const s = new T.Sprite(new T.SpriteMaterial({ map: kt, color: c, transparent: true, depthWrite: false, opacity: o, fog: false })); s.position.set(x, y, z); s.scale.set(w, h, 1); s.renderOrder = r; ST.add(s); return s; };
    const rc = document.createElement('canvas'); rc.width = 64; rc.height = 64; { const x = rc.getContext('2d'); for (let i = 0; i < 64; i++) { const g = x.createLinearGradient(0, 0, 0, 64), a = (.35 + rnd() * .5) * Math.min(1, i / 14, (63 - i) / 14); g.addColorStop(0, `rgba(70,84,96,${a})`); g.addColorStop(1, `rgba(96,112,124,${a * .55})`); x.fillStyle = g; x.fillRect(i, 0, 1, 64); } x.globalCompositeOperation = 'destination-over'; const h = x.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(92,106,118,0)'); h.addColorStop(.3, 'rgba(92,106,118,.5)'); h.addColorStop(.7, 'rgba(92,106,118,.5)'); h.addColorStop(1, 'rgba(92,106,118,0)'); x.fillStyle = h; x.fillRect(0, 0, 64, 64); x.globalCompositeOperation = 'destination-in'; const v = x.createLinearGradient(0, 0, 0, 64); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.35, '#000'); v.addColorStop(1, '#000'); x.fillStyle = v; x.fillRect(0, 0, 64, 64); } const rt = new T.CanvasTexture(rc), curtain = p => { const s = new T.Sprite(new T.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, opacity: .9, fog: false })); s.renderOrder = 8.8; p.add(s); return s; };
    { const lay = [[.3, '#36404a', 1.05], [.42, '#45515b', 1.05], [.58, '#5d6a75', .95], [.78, '#7b8893', .88], [1, '#9aa7b0', .8], [1.25, '#b6c1c8', .74], [1.5, '#cdd6db', .7], [1.75, '#e0e7eb', .7]]; lay.slice().reverse().forEach(([y, c, k], j) => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + j * .7, d = i ? .5 * k : 0; puff(Math.cos(a) * d, y + (rnd() - .5) * .1, Math.sin(a) * d, 1.5 * k, .8 * k, c, 1, 9.05 + j * .05); } }); for (let i = 0; i < 16; i++) puff(-1 + i * .22, 1.98 + rnd() * .06, (rnd() - .5) * .6, 1.5, .42, i % 2 ? '#f2f6f8' : '#dfe6ea', 1, 9 + i * .002); }
    const rn1 = curtain(ST); rn1.scale.set(1.5, .42, 1); rn1.position.set(0, .16, 0); const flash = puff(0, .75, 0, 1.6, 1.3, '#fff6d8', 0, 9.6), bolt = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, .4, 0, .05, .3, 0, .05, .3, 0, -.03, .2, 0, -.03, .2, 0, .04, .1, 0, .04, .1, 0, 0, 0, 0], 3)); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#fffbe0', fog: false, transparent: true })); m.renderOrder = 9.7; m.visible = false; ST.add(m); return m; })(); let zap = 0, zt = 3;
    const shaft = curtain(sc); shaft.visible = false;
    function storm(S) { ST.visible = !!S.cb; shaft.visible = !!(S.ws && S.shaft); if (shaft.visible) { shaft.position.set(S.ws.e, 190, -S.ws.n); shaft.scale.set(S.ws.r * 1.9, 420, 1); shaft.material.opacity = .9 * clamp((Math.hypot(S.n - S.ws.n, S.e - S.ws.e) - S.ws.r * .5) / S.ws.r, 0, 1); } if (!S.cb) return; const r = S.cb.r; ST.position.set(S.cb.e, 0, -S.cb.n); ST.scale.setScalar(r); for (const s of ST.children) if (s.isSprite) s.material.rotation = 0; const t = performance.now() / 1000; if (t > zt) { zap = t; zt = t + 2.5 + Math.random() * 5; bolt.position.x = (Math.random() - .5) * .7; bolt.scale.x = Math.random() < .5 ? -1 : 1; } const k = Math.max(0, 1 - (t - zap) * 4); flash.material.opacity = k * .75; bolt.visible = k > .35; }
    // “原理”画面：在动的部件变黄，旁边画出气流推它的方向；机翼上贴一排小丝带，气流贴着就顺，失速就乱飘
    const HOT = new T.MeshLambertMaterial({ color: '#ffd633', emissive: '#8a6a00', side: T.DoubleSide }), arrow3 = c => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true }), a = new T.Mesh(new T.CylinderGeometry(.09, .09, 1, 8).translate(0, .5, 0), m), b = new T.Mesh(new T.ConeGeometry(.26, .55, 12).translate(0, .27, 0), m); g.add(a, b); a.renderOrder = b.renderOrder = 12; g.visible = false; g.set = (p, d, l, k) => { g.visible = l > .15; if (!g.visible) return; g.position.set(...p); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...d).normalize()); g.scale.setScalar(k); a.scale.y = l; b.position.y = l; }; return g; };
    const WA = [0, 1, 2, 3].map(() => arrow3('#45d483')), WT = arrow3('#ff9a5c'); s2.add(WT, ...WA); const tuft = new T.InstancedMesh(new T.BoxGeometry(.035, .03, .3).translate(0, 0, .15), new T.MeshBasicMaterial({ color: '#fff' }), 96); tuft.visible = false; tuft.frustumCulled = false; s2.add(tuft); const tm = new T.Matrix4(), te = new T.Euler(), tq = new T.Quaternion(), tp = new T.Vector3(), ts = new T.Vector3(); let lit = [];
    function whyOn(S, a) {
      for (const [m, o] of lit) m.material = o; lit = []; const p = P.parts, wg = P.wing, k = P.dist / 15; for (const n in p) if (a[n]) for (const g of p[n]) g.traverse(m => { if (m.isMesh && !(n == 'prop' && m.geometry.type == 'CircleGeometry')) { lit.push([m, m.material]); m.material = HOT; } });
      const f = S.sf || [0, 0, 0], sgn = P == PS.ftr ? 1 : 1, air = clamp((S.trueIas || 0) / 60, 0, 1); for (const g of [WT, ...WA]) { P.g.add(g); g.visible = false; }
      if (a.ail) for (const [i, s] of [[0, 1], [1, -1]]) { const d = -s * f[0]; WA[i].set([s * wg.ail, wg.y(wg.ail) + (d < 0 ? 1.4 * k : .15), wg.te(wg.ail)], [0, d < 0 ? -1 : 1, 0], clamp(Math.abs(d) * 2.6, 0, 1.7) * air, k); }
      if (a.elev) WA[2].set([0, wg.tail[1] + (f[1] > 0 ? 2.1 * k : -.1), wg.tail[2]], [0, f[1] > 0 ? -1 : 1, 0], clamp(Math.abs(f[1]) * 3.6, 0, 1.9) * air, k);
      if (a.rud) WA[3].set([-Math.sign(f[2]) * .15, wg.tail[1] + 1 * k, wg.tail[2] + .4], [-Math.sign(f[2]), 0, 0], clamp(Math.abs(f[2]) * 2.6, 0, 1.9) * air, k);
      if (a.prop) WT.set(wg.prop, [0, 0, -1], S.pw * 2.2, k);
      tuft.visible = true; P.g.add(tuft); const n = 96, row = n / 2 / 4, t = performance.now() / 1000, q = S.stall > .3 ? 1 : 0; tuft.material.color.set(q ? '#ff4a36' : '#1f6fb5'); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, r = (i >> 1) % 4, x = wg.tip * (.16 + .8 * Math.floor((i >> 1) / 4) / (row - 1)), le = wg.le(x), w = wg.te(x) - le, z = le + w * (.12 + .22 * r), j = i * 2.399; te.set(q ? .7 + .6 * Math.sin(t * 21 + j) : .02, q ? 2.2 * Math.sin(t * 17 + j * 3) : .05 * Math.sin(t * 9 + j), 0, 'YXZ'); tm.compose(tp.set(s * x, wg.y(x) + .03, z), tq.setFromEuler(te), ts.set(k * 1.4, k, k * (q ? 1.5 : .95))); tuft.setMatrixAt(i, tm); } tuft.instanceMatrix.needsUpdate = true;
    }
    function whyOff() { if (lit.length || tuft.visible) { for (const [m, o] of lit) m.material = o; lit = []; tuft.visible = false; for (const g of [WT, ...WA]) g.visible = false; } }
    const sh = new T.Mesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthTest: false, depthWrite: false })); sh.renderOrder = 7; sc.add(sh);
    const PS = { c172: plane(), jet: Planes.jet(loft), ftr: Planes.ftr(loft) }; let P = PS.c172; for (const k in PS) { s2.add(PS[k].g); PS[k].g.visible = false; } const other = {}; const mm = new T.Matrix4(), ey = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), eu = new T.Euler(), cp = new T.Vector3(), up = new T.Vector3(0, 1, 0), hor = col('#cfe8f6'), white = col('#cfd8dc');
    let mode = 'day', vis = 1;
    function setSky(m, v = 1) { mode = m; vis = v; const k = SKY[m]; skyU.a.value.set(k.top); skyU.b.value.set(k.hor); skyU.f.value.copy(white); skyU.sc.value.set(k.sun); hor.set(k.hor); for (const s of [sun, sun2]) { s.color.set(k.sun); s.intensity = k.si; } amb.intensity = k.amb; amb2.intensity = k.amb * .72; const low = m == 'dusk'; sun.position.set(low ? -.9 : -.55, low ? .28 : .75, -.25); sun2.position.copy(sun.position); skyU.s.value.copy(sun.position).normalize(); FA.el.material.size = FB.el.material.size = (low ? 5 : 3) * pr; }
    setSky('day');
    let W = 0, Hh = 0, orb = 2.4; const wl = new T.Color(), fw = new T.Vector3();
    // view: cabin 座舱 / chase 后面 / side 侧面 / top 上面 / orbit；look: 左右、上下转头的角度。o.mini 是小窗：[{ cv, view }]，先在大画布角上画好，再抄到小画布
    function draw(S, o) {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (w != W || h != Hh) { W = w; Hh = h; rd.setSize(w, h, false); }
      const ty = S.type || 'c172', FD = ty == 'c172' ? FA : FB; FA.g.visible = FD == FA; FB.g.visible = FD == FB; P = PS[ty]; for (const q in PS) PS[q].g.visible = q == ty; const r = mat(S.q); mm.set(r[4], -r[5], -r[3], 0, -r[7], r[8], r[6], 0, -r[1], r[2], r[0], 0, 0, 0, 0, 1);
      P.g.position.set(S.e, S.h, -S.n); P.g.quaternion.setFromRotationMatrix(mm); P.fly(S, S.sf || [0, 0, 0], o, performance.now() / 1000); PS.c172.ice(S.ice || 0); ringsAt(S); storm(S); whyOff();
      if (o.mini) for (const m of o.mini) { const pr = rd.getPixelRatio(), mw = Math.min(w, m.cv.clientWidth), mh = Math.min(h, m.cv.clientHeight); if (mw < 20 || mh < 20) continue; const pw = Math.round(mw * pr), ph = Math.round(mh * pr); rd.setViewport(0, 0, mw, mh); rd.setScissor(0, 0, mw, mh); rd.setScissorTest(true); shot(S, { view: m.view, dt: 0 }, mw, mh, FD); if (m.cv.width != pw || m.cv.height != ph) { m.cv.width = pw; m.cv.height = ph; } m.cv.getContext('2d').drawImage(cv, 0, cv.height - ph, pw, ph, 0, 0, pw, ph); rd.setScissorTest(false); rd.setViewport(0, 0, w, h); }
      if (o.view == 'why') whyOn(S, o.act || {}); shot(S, o, w, h, FD);
    }
    function shot(S, o, w, h, FD) {
      const pap = FD.pap, cabin = o.view == 'cabin'; P.cabin(cabin);
      const asp = w / h, fov = cabin ? clamp(58 - (asp - 1) * 9, 40, 62) : o.view == 'orbit' ? 48 : clamp(50 - (asp - 1) * 9, 34, 50); for (const c of [cam, c2]) if (c.aspect != asp || c.fov != fov) { c.aspect = asp; c.fov = fov; c.updateProjectionMatrix(); }
      c2.near = cabin ? .12 : .6; c2.far = cabin ? 120 : 700; c2.updateProjectionMatrix(); if (cabin) { ey.set(...P.eye).applyQuaternion(P.g.quaternion).add(P.g.position); q0.setFromEuler(eu.set((o.look?.y || 0) + P.cy, o.look?.x || 0, 0, 'YXZ')); cam.position.copy(ey); cam.quaternion.copy(P.g.quaternion).multiply(q0); }
      else if (o.view == 'side' || o.view == 'top') { const hr = S.hdg / 57.3; fw.set(Math.sin(hr), 0, -Math.cos(hr)); ey.copy(P.g.position); if (o.view == 'side') { const lx = (o.look?.x || 0) * 1.4, el = .05 - (o.look?.y || 0), a = hr - Math.PI / 2 + lx, d = P.dist * .95; cam.position.set(ey.x + Math.sin(a) * Math.cos(el) * d, ey.y + Math.sin(el) * d, ey.z - Math.cos(a) * Math.cos(el) * d); cam.position.y = Math.max(cam.position.y, ground(-cam.position.z, cam.position.x) + 1.2); cam.up.copy(up); cam.lookAt(ey); } else { const d = P.dist * (2.9 + (o.look?.y || 0) * 3); cam.position.copy(ey).addScaledVector(up, d); cam.up.copy(fw); cam.lookAt(ey); } }
      else if (o.view == 'why') { const a = S.hdg / 57.3 + Math.PI + .62 + (o.look?.x || 0) * 1.6, el = .42 - (o.look?.y || 0), d = P.dist * .95 / clamp(asp * .92, .62, 1.05); cam.position.set(S.e + Math.sin(a) * Math.cos(el) * d, S.h + Math.sin(el) * d, -S.n - Math.cos(a) * Math.cos(el) * d); cam.position.y = Math.max(cam.position.y, ground(-cam.position.z, cam.position.x) + 1.4); cam.up.copy(up); ey.copy(P.g.position); fw.set(0, 0, P.dist * .07).applyQuaternion(P.g.quaternion); ey.add(fw); cam.lookAt(ey); }
      else { const yaw = o.view == 'orbit' ? (orb += (o.dt || 0) * .09) : -S.hdg / 57.3 + (o.look?.x || 0) * 1.6, el = .16 - (o.look?.y || 0), d = P.dist * (o.view == 'orbit' ? (o.dist || 15) / 15 : 1); cp.set(Math.sin(yaw) * Math.cos(el) * d, Math.sin(el) * d + d / 15, Math.cos(yaw) * Math.cos(el) * d).add(P.g.position); cp.y = Math.max(cp.y, ground(-cp.z, cp.x) + 1.4); cam.position.copy(cp); cam.up.copy(up); ey.copy(P.g.position); if (o.view == 'orbit') ey.y += (o.lift ?? 0) * P.dist / 15; cam.lookAt(ey); }
      c2.position.copy(cam.position); c2.quaternion.copy(cam.quaternion); sky.position.copy(cam.position); terrain(cam.position.x, cam.position.z); for (const c of clouds) { for (const a of ['x', 'z']) { const d = c.position[a] - cam.position[a]; if (Math.abs(d) > 24000) c.position[a] -= Math.sign(d) * 48000; } }
      if (S.tr) { const t = S.tr; let m = other[t.ty]; if (!m) { m = other[t.ty] = t.ty == 'c172' ? plane() : Planes[t.ty](loft); m.ice?.(0); m.cabin(false); sc.add(m.g); } for (const k in other) other[k].g.visible = k == t.ty; m.g.position.set(t.e, t.h, -t.n); m.g.scale.setScalar(t.ty == 'c172' ? clamp(Math.hypot(t.e - S.e, t.n - S.n) / 700, 1, 2.6) : 1); /* 远处的小飞机画大一点，不然只有一两个像素 */ m.g.rotation.set((t.vz || 0) * .006, -t.hdg / 57.3, 0, 'YXZ'); m.fly({ flap: 0, spoil: 0, gear: 0, ab: 0, rpm: 2000 }, [0, 0, 0], o, 0); } else for (const k in other) other[k].g.visible = false;
      // 进云
      let k = 0; if (S.cloud != null) k = clamp((S.n - S.cloud + 250) / 420, 0, 1); k = Math.max(k, S.mist || 0); const dens = (.000045 / vis) + k * k * .02; sc.fog.density = dens; wl.copy(hor).lerp(skyU.f.value, k); sc.fog.color.copy(wl); skyU.k.value = clamp(k * 1.15, 0, 1); clouds.forEach(c => c.visible = k < .8);
      const n = papi(S), a = pap.geometry.attributes.color; for (let i = 0; i < 4; i++) { const wh = i < n; a.setXYZ(i, 1, wh ? 1 : .08, wh ? 1 : .05); } a.needsUpdate = true; const pd = Math.max(60, cam.position.distanceTo(ey.set(-RWY.half - 34, 1, -RWY.papi))); pap.material.size = clamp(13 / pd * h * 1.05 * .8, 3.2, 11) * pr; for (const l of [pap, FD.el, FD.gl]) l.material.opacity = clamp(1 - k * 2.5, 0, 1);
      sk.rotation.y = Math.atan2(-(S.wind.e || .3), S.wind.n || .3); sk.rotation.x = -clamp(.9 - Math.hypot(S.wind.n, S.wind.e) / 8, 0, .9);
      car.visible = !!S.ob?.on || !!(S.ob && S.agl < 330); if (S.ob) car.position.set(0, 0, -S.ob.n);
      const ag = S.h - ground(S.n, S.e); sh.visible = ag < 160 && !(cabin && ag < 6); if (sh.visible) { sh.position.set(S.e + ag * .7, ground(S.n, S.e) + .04, -S.n + ag * .33); sh.scale.set(P.sh[0], 1, P.sh[1]); sh.rotation.y = -S.hdg / 57.3; sh.material.opacity = .32 * (1 - ag / 170); }
      rd.clear(); rd.render(sc, cam); rd.clearDepth(); rd.render(s2, c2);
    }
    return { draw, setSky, slim() { if (rd.getPixelRatio() > 1) { rd.setPixelRatio(1); W = 0; return true; } }, get mode() { return mode; }, rd };
  }
  window.World = { make }; window.PlaneKit = { loft, plane };
})();
