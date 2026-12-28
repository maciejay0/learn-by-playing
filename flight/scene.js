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
    add(loft([[-2.32, .3, .2, .26, .02], [-2.2, .46, .3, .38, .02], [-1.5, .54, .36, .46, .02], [-.95, .56, .4, .5, .02]]), W);
    add(loft([[-.95, .56, .4, .5, .02], [-.3, .57, .42, .55, .0], [1, .55, .5, .52, .02], [2.2, .36, .42, .32, .1], [4.6, .1, .2, .1, .24], [5.1, .05, .1, .06, .28]]), W);
    add(loft([[-2.21, .47, .05, .06, -.08], [-1.5, .553, .06, .07, -.08], [-.3, .585, .07, .08, -.08], [1, .56, .07, .08, -.04], [2.4, .35, .05, .06, .06], [4.4, .13, .03, .03, .2]]), O);
    const cab = new T.Group(); g.add(cab);
    add(loft([[-1.02, .5, .06, .05, .4], [-.42, .52, .58, .06, .4], [.5, .52, .6, .06, .4], [1.7, .36, .3, .06, .4]]), GL, 0, 0, 0, cab);
    add(new T.BoxGeometry(1.06, .1, 1.5), W, 0, 1.0, .25, cab);
    const wing = (s) => {
      const w = new T.Group(); w.position.set(s * .5, 1.0, -.45); w.rotation.z = s * .03; g.add(w);
      const inner = 2.9, tot = 5; add(new T.BoxGeometry(tot, .17, 1.15), W, s * tot / 2, 0, .45, w); add(new T.BoxGeometry(tot, .09, .16), W, s * tot / 2, .0, -.17, w); add(new T.BoxGeometry(.3, .19, 1.62), O, s * (tot + .1), 0, .66, w);
      const fl = new T.Group(); fl.position.set(0, 0, 1.03); w.add(fl); add(new T.BoxGeometry(inner - .1, .1, .42), W, s * inner / 2, 0, .22, fl);
      const ai = new T.Group(); ai.position.set(0, 0, 1.03); w.add(ai); add(new T.BoxGeometry(tot - inner - .06, .1, .42), O, s * (inner + (tot - inner) / 2), 0, .22, ai);
      const st = add(new T.BoxGeometry(.07, 2.75, .15), W, s * 1.7, .33, -.12); st.rotation.z = -s * 1.12; return { fl, ai };
    };
    const wl = wing(-1), wr = wing(1);
    const tail = s => add(new T.BoxGeometry(1.65, .09, .72), W, s * .86, .34, 4.45); tail(1); tail(-1);
    const el = new T.Group(); el.position.set(0, .34, 4.82); g.add(el); add(new T.BoxGeometry(3.36, .07, .42), O, 0, 0, .22, el);
    const fin = new T.Shape(); fin.moveTo(3.4, .3); fin.lineTo(4.4, .5); fin.lineTo(4.95, 1.75); fin.lineTo(5.25, 1.75); fin.lineTo(5.05, .3);
    const fg = new T.ExtrudeGeometry(fin, { depth: .08, bevelEnabled: false }); const fm = add(fg, W, .04); fm.rotation.y = -Math.PI / 2;
    const ru = new T.Group(); ru.position.set(0, .3, 5.1); g.add(ru); const rm = add(new T.BoxGeometry(.07, 1.42, .4), O, 0, .73, .28, ru); rm.rotation.x = .13;
    const wh = new T.CylinderGeometry(.21, .21, .14, 14); wh.rotateZ(Math.PI / 2);
    for (const [x, z] of [[-1.3, .28], [1.3, .28], [0, -1.42]]) { add(wh, K, x, -1.14, z); if (x) { const l = add(new T.BoxGeometry(.98, .06, .16), W, x * .66, -.76, .25); l.rotation.z = x > 0 ? -.72 : .72; add(new T.SphereGeometry(.2, 10, 8), W, x, -1.02, z).scale.set(.6, .8, 1.6); } else { add(new T.BoxGeometry(.08, .72, .1), W, 0, -.76, z); add(new T.SphereGeometry(.2, 10, 8), W, 0, -1.02, z).scale.set(.6, .8, 1.6); } }
    const pr = new T.Group(); pr.position.set(0, .02, -2.42); g.add(pr); add(new T.ConeGeometry(.17, .34, 14).rotateX(-Math.PI / 2), O, 0, 0, -.08, pr);
    const bl = add(new T.BoxGeometry(.13, 1.88, .04), K, 0, 0, 0, pr), disc = add(new T.CircleGeometry(.95, 28), new T.MeshBasicMaterial({ color: '#9fb0ba', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, pr);
    // 从里面看到的风挡立柱和遮光板
    const ins = new T.Group(); g.add(ins); const DK = new T.MeshBasicMaterial({ color: '#20262a' });
    const bar = (x, y, z, w, h, r) => { const m = add(new T.BoxGeometry(w, h, .05), DK, x, y, z, ins); m.rotation.z = r; };
    bar(-.63, .75, -.62, .06, .9, .12); bar(.63, .75, -.62, .06, .9, -.12); bar(0, 1.12, -.6, 1.4, .1, 0);
    const gl = add(loft([[-1.0, .5, .05, .06, .36], [-.72, .56, .075, .3, .36]], 20), DK, 0, 0, 0, ins);
    return { g, wl, wr, el, ru, pr, bl, disc, cab, ins };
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
    // 远山
    const H = 26000, n = 110, gg = new T.PlaneGeometry(H * 2, H * 2, n, n); gg.rotateX(-Math.PI / 2); const pp = gg.attributes.position, cc = [], c1 = col('#86a45a'), c3 = col('#5f7f4a'), c4 = col('#8d9a72'), tc = new T.Color();
    for (let i = 0; i < pp.count; i++) { const N = -pp.getZ(i) + 750, E = pp.getX(i), h = ground(N, E), d = Math.hypot(N - 750, E); pp.setY(i, d < 7400 && h < 8 ? -9 : h - 1); tc.copy(c1).lerp(h > 260 ? c4 : c3, clamp(h / 260, 0, 1) * .9 + (Math.sin(E / 410) * Math.sin(N / 530)) * .12); cc.push(tc.r, tc.g, tc.b); }
    gg.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); gg.computeVertexNormals(); const hill = new T.Mesh(gg, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })); hill.position.z = -750; sc.add(hill);
    const plate = new T.Mesh(new T.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: fields() })); plate.position.set(0, 0, -750); sc.add(plate);
    // 贴在地面上的东西：跑道、滑行道、标线。关掉深度测试，远处不会闪
    { // 机场附近的草地细纹，低空时才看得出速度和高度
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 420; i++) { x.fillStyle = rnd() < .5 ? `rgba(40,70,20,${.1 + rnd() * .3})` : `rgba(235,240,170,${.08 + rnd() * .22})`; const r = 1 + rnd() * 5; x.fillRect(rnd() * 128, rnd() * 128, r, r * .7); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(75, 170); t.anisotropy = 8; t.encoding = T.sRGBEncoding;
      const m = new T.Mesh(new T.PlaneGeometry(1800, 4080).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: t, blending: T.CustomBlending, depthTest: false, depthWrite: false })); m.position.set(0, .01, -300); m.renderOrder = -1; sc.add(m); hill.renderOrder = -3; plate.renderOrder = -2;
    }
    const flat = (w, l, c, e, N, o = 2, r = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: c, depthTest: false, depthWrite: false })); m.position.set(e, 0.02, -N); m.rotation.y = r; m.renderOrder = o; sc.add(m); return m; };
    flat(18, 1500, '#6d7478', 150, 750, 1); for (const q of [20, 750, 1480]) flat(150, 18, '#6d7478', 75, q, 1); flat(190, 330, '#7d8488', 250, 700, 1); flat(52, 1620, '#5e666a', 0, 750, 2); flat(RWY.half * 2, 1500, '#3f464b', 0, 750, 3);
    const marks = [], q = (w, l, e, N) => marks.push([w, l, e, N]);
    for (const s of [1, -1]) { const Z = d => s > 0 ? d : 1500 - d; for (let i = 0; i < 5; i++) for (const k of [1, -1]) q(2, 30, k * (3 + i * 3.4), Z(22)); for (const k of [1, -1]) { q(6, 45, k * 8.5, Z(300)); for (let i = 0; i < 3; i++) q(1.8, 22, k * (6.5 + i * 3), Z(150)); for (let i = 0; i < 2; i++) q(1.8, 22, k * (6.5 + i * 3), Z(450)); } }
    for (let N = 110; N < 1400; N += 60) q(.9, 36, 0, N); for (const k of [1, -1]) q(.9, 1490, k * 19, 750);
    const mg = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#f4f6f4', depthTest: false, depthWrite: false }), marks.length), M4 = new T.Matrix4(); marks.forEach(([w, l, e, N], i) => { M4.makeScale(w, 1, l); M4.setPosition(e, .03, -N); mg.setMatrixAt(i, M4); }); mg.renderOrder = 4; mg.frustumCulled = false; sc.add(mg);
    const num = (t, N, r) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f4f6f4'; x.font = '900 210px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 136, 240); const m = new T.Mesh(new T.PlaneGeometry(15, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false })); m.position.set(0, .03, -N); m.rotation.y = r; m.renderOrder = 5; sc.add(m); }; num('36', 62, 0); num('18', 1438, Math.PI);
    // PAPI 和跑道灯
    const pts = (arr, size, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); const cs = arr.map(() => 1); g.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); const m = new T.Points(g, new T.PointsMaterial({ size, sizeAttenuation: false, vertexColors: !c, color: c || '#fff', fog: false, map: dot, transparent: true, depthWrite: false })); m.renderOrder = 8; m.frustumCulled = false; sc.add(m); return m; };
    const dc = document.createElement('canvas'); dc.width = dc.height = 32; const dx = dc.getContext('2d'), gr = dx.createRadialGradient(16, 16, 2, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 32, 32); const dot = new T.CanvasTexture(dc);
    const pr = rd.getPixelRatio(), pap = pts([0, 1, 2, 3].flatMap(i => [-34 - (3 - i) * 13, 1.2, -RWY.papi]), 9 * pr); const e1 = []; for (let N = 0; N <= 1500; N += 60) e1.push(-22, .5, -N, 22, .5, -N); const el = pts(e1, 3 * pr, '#fffbe6'), g1 = []; for (let i = -5; i <= 5; i++) g1.push(i * 4, .5, 2); const gl = pts(g1, 3.4 * pr, '#38e07a');
    // 建筑、树、小镇
    const box = (w, h, d, c, e, N, y = h / 2) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), Lm(c)); m.position.set(e, y, -N); sc.add(m); return m; };
    for (let i = 0; i < 4; i++) { box(34, 9, 30, i % 2 ? '#e8ecee' : '#c9d6dd', 325, 580 + i * 48); const r = new T.Mesh(new T.CylinderGeometry(17, 17, 30, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(0), Lm('#d9552a')); r.scale.y = .35; r.position.set(325, 9, -(580 + i * 48)); r.rotation.z = Math.PI / 2 * 0; sc.add(r); }
    box(9, 24, 9, '#eef0ee', 330, 800); box(14, 5, 14, '#4a7389', 330, 800, 26.5); box(16, 1.2, 16, '#d9552a', 330, 800, 29.6); box(50, 8, 20, '#dfe3e0', 320, 850);
    const inst = (geo, m, arr) => { const o = new T.InstancedMesh(geo, m, arr.length); arr.forEach((a, i) => { M4.compose(new T.Vector3(a[0], a[1], -a[2]), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a[6] || 0), new T.Vector3(a[3], a[4], a[5])); o.setMatrixAt(i, M4); if (a[7]) o.setColorAt(i, col(a[7])); }); o.frustumCulled = false; sc.add(o); return o; };
    const tr = []; woods.forEach(([e, N, r]) => { for (let i = 0; i < 95; i++) { const s = 9 + rnd() * 9, x = e + (rnd() - .5) * r * 2, y = N + (rnd() - .5) * r * 2; tr.push([x, s * .55, y, s * .55, s * 1.2, s * .55, 0, ['#3f6b38', '#4d7a3f', '#5a8746'][rnd() * 3 | 0]]); } }); for (let i = 0; i < 260; i++) { const e = (rnd() - .5) * 9000, N = (rnd() - .5) * 9000 + 700; if (Math.abs(e) < 480 && N > -900 && N < 2300) continue; const s = 8 + rnd() * 6; tr.push([e, s * .5, N, s * .6, s, s * .6, 0, '#4d7a3f']); }
    inst(new T.ConeGeometry(.8, 1, 6), Lm('#fff'), tr);
    const hs = [], hc = ['#e9e2d4', '#d7c8b0', '#f1efe9', '#c9b49a', '#dfe4e6']; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { if (Math.hypot(i - 4, j - 4) > 4.6) continue; for (let k = 0; k < 4; k++) { const core = Math.hypot(i - 4, j - 4) < 1.8, h = core ? 18 + rnd() * 46 : 6 + rnd() * 7; hs.push([1950 + i * 210 + (k % 2) * 75, h / 2, 4570 - j * 200 - (k > 1 ? 72 : 0), 34 + rnd() * 18, h, 30 + rnd() * 16, 0, hc[rnd() * 5 | 0]]); } } for (let i = 0; i < 40; i++) { const e = (rnd() - .5) * 8000, N = -1700 + (rnd() - .5) * 500; if (Math.abs(e) > 400) hs.push([e, 4, N, 14, 8, 11, rnd(), hc[rnd() * 5 | 0]]); }
    inst(new T.BoxGeometry(1, 1, 1), Lm('#fff'), hs);
    const sock = new T.Group(); sock.position.set(-60, 0, -430); const pole = new T.Mesh(new T.CylinderGeometry(.18, .18, 8), Lm('#ddd')); pole.position.y = 4; sock.add(pole); const sk = new T.Group(); sk.position.y = 8; sock.add(sk); for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.CylinderGeometry(.9 - i * .11, .79 - i * .11, 1.3, 10), Lm(i % 2 ? '#fff' : '#f0561d')); m.rotation.x = Math.PI / 2; m.position.z = -.8 - i * 1.3; sk.add(m); } sock.scale.setScalar(1.5); sc.add(sock);
    // 复飞课里停在跑道上的车
    const car = new T.Group(); const b = (w, h, d, c, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c })); m.position.set(0, y, z); car.add(m); }; b(5, 4.2, 9, '#f4c400', 2.8, 1.5); b(5, 3.2, 3.4, '#e23b2a', 2.2, -5); b(5.2, .8, 13, '#30363a', .7, -.6); car.visible = false; car.rotation.y = 1.2; car.traverse(o => o.renderOrder = 6); sc.add(car);
    // 云
    const kc = document.createElement('canvas'); kc.width = 256; kc.height = 128; const kx = kc.getContext('2d'); for (let i = 0; i < 46; i++) { const px = 40 + rnd() * 176, r = 14 + rnd() * 26 * (1 - Math.abs(px - 128) / 150), py = 84 - rnd() * 44 * (1 - Math.abs(px - 128) / 130), g = kx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); kx.fillStyle = g; kx.fillRect(0, 0, 256, 128); } const kt = new T.CanvasTexture(kc), clouds = []; for (let i = 0; i < 30; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: kt, transparent: true, depthWrite: false, opacity: .92, fog: true })), w = 1500 + rnd() * 1800; s.scale.set(w, w * .42, 1); const a = rnd() * 6.3, d = 5000 + rnd() * 17000; s.position.set(Math.cos(a) * d, 1350 + rnd() * 900, Math.sin(a) * d - 750); s.renderOrder = 9; sc.add(s); clouds.push(s); }
    const sh = new T.Mesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthTest: false, depthWrite: false })); sh.renderOrder = 7; sc.add(sh);
    const P = plane(); s2.add(P.g); const mm = new T.Matrix4(), ey = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), eu = new T.Euler(), cp = new T.Vector3(), up = new T.Vector3(0, 1, 0), hor = col('#cfe8f6'), white = col('#cfd8dc');
    let mode = 'day', vis = 1;
    function setSky(m, v = 1) { mode = m; vis = v; const k = SKY[m]; skyU.a.value.set(k.top); skyU.b.value.set(k.hor); skyU.f.value.copy(white); skyU.sc.value.set(k.sun); hor.set(k.hor); for (const s of [sun, sun2]) { s.color.set(k.sun); s.intensity = k.si; } amb.intensity = k.amb; amb2.intensity = k.amb * .72; const low = m == 'dusk'; sun.position.set(low ? -.9 : -.55, low ? .28 : .75, -.25); sun2.position.copy(sun.position); skyU.s.value.copy(sun.position).normalize(); el.material.size = (low ? 5 : 3) * pr; }
    setSky('day');
    let W = 0, Hh = 0, orb = 2.4, prop = 0; const wl = new T.Color();
    // view: cabin / chase / orbit；look: 左右、上下转头的角度
    function draw(S, o) {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (w != W || h != Hh) { W = w; Hh = h; rd.setSize(w, h, false); }
      const r = mat(S.q); mm.set(r[4], -r[5], -r[3], 0, -r[7], r[8], r[6], 0, -r[1], r[2], r[0], 0, 0, 0, 0, 1);
      P.g.position.set(S.e, S.h, -S.n); P.g.quaternion.setFromRotationMatrix(mm);
      const sf = S.sf || [0, 0, 0]; P.wl.ai.rotation.x = sf[0] * .35; P.wr.ai.rotation.x = -sf[0] * .35; P.el.rotation.x = -sf[1] * .42; P.ru.rotation.y = sf[2] * .4; P.wl.fl.rotation.x = P.wr.fl.rotation.x = S.flap * .55;
      prop += S.rpm / 60 * 6.28 * (o.dt || .016); P.pr.rotation.z = -prop; const fast = S.rpm > 400; P.disc.visible = fast; P.disc.material.opacity = o.view == 'cabin' ? .05 : .16; P.bl.visible = !fast || o.view != 'cabin';
      const cabin = o.view == 'cabin'; P.cab.visible = !cabin; P.ins.visible = cabin;
      const asp = w / h, fov = cabin ? clamp(58 - (asp - 1) * 9, 40, 62) : 48; for (const c of [cam, c2]) if (c.aspect != asp || c.fov != fov) { c.aspect = asp; c.fov = fov; c.updateProjectionMatrix(); }
      if (cabin) { ey.set(0, .8, -.12).applyQuaternion(P.g.quaternion).add(P.g.position); q0.setFromEuler(eu.set((o.look?.y || 0) - .055, o.look?.x || 0, 0, 'YXZ')); cam.position.copy(ey); cam.quaternion.copy(P.g.quaternion).multiply(q0); }
      else { const yaw = o.view == 'orbit' ? (orb += (o.dt || 0) * .09) : -S.hdg / 57.3 + (o.look?.x || 0) * 1.6, el = .16 - (o.look?.y || 0), d = o.view == 'orbit' ? (o.dist || 15) : 15; cp.set(Math.sin(yaw) * Math.cos(el) * d, Math.sin(el) * d + 1, Math.cos(yaw) * Math.cos(el) * d).add(P.g.position); cp.y = Math.max(cp.y, ground(-cp.z, cp.x) + 1.4); cam.position.copy(cp); cam.up.copy(up); ey.copy(P.g.position); if (o.view == 'orbit') ey.y += o.lift ?? 0; cam.lookAt(ey); }
      c2.position.copy(cam.position); c2.quaternion.copy(cam.quaternion); sky.position.copy(cam.position);
      // 进云
      let k = 0; if (S.cloud != null) k = clamp((S.n - S.cloud + 250) / 420, 0, 1); const dens = (.000045 / vis) + k * k * .02; sc.fog.density = dens; wl.copy(hor).lerp(skyU.f.value, k); sc.fog.color.copy(wl); skyU.k.value = clamp(k * 1.15, 0, 1); clouds.forEach(c => c.visible = k < .8);
      const n = papi(S), a = pap.geometry.attributes.color; for (let i = 0; i < 4; i++) { const wh = i < n; a.setXYZ(i, 1, wh ? 1 : .08, wh ? 1 : .05); } a.needsUpdate = true; const pd = Math.max(60, cam.position.distanceTo(ey.set(-54, 1, -RWY.papi))); pap.material.size = clamp(13 / pd * h * 1.05 * .8, 3.2, 11) * pr; for (const l of [pap, el, gl]) l.material.opacity = clamp(1 - k * 2.5, 0, 1);
      sk.rotation.y = Math.atan2(-(S.wind.e || .3), S.wind.n || .3); sk.rotation.x = -clamp(.9 - Math.hypot(S.wind.n, S.wind.e) / 8, 0, .9);
      car.visible = !!S.ob?.on || !!(S.ob && S.agl < 330); if (S.ob) car.position.set(0, 0, -S.ob.n);
      const ag = S.h - ground(S.n, S.e); sh.visible = ag < 160 && !(cabin && ag < 3); if (sh.visible) { sh.position.set(S.e + ag * .7, ground(S.n, S.e) + .04, -S.n + ag * .33); sh.scale.set(4.6, 1, 3.6); sh.rotation.y = -S.hdg / 57.3; sh.material.opacity = .32 * (1 - ag / 170); }
      rd.clear(); rd.render(sc, cam); rd.clearDepth(); rd.render(s2, c2);
    }
    return { draw, setSky, get mode() { return mode; }, rd };
  }
  window.World = { make };
})();
