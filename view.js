{
const $ = i => document.getElementById(i), msg = $('msg');
if (!window.THREE || !THREE.OrbitControls) msg.textContent = 'The 3D library could not load. Check the connection and reload.';
else try {
  const R = ROBOT, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const gl = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true });
  gl.outputEncoding = THREE.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); const lin = c => new THREE.Color(c).convertSRGBToLinear(); scene.background = lin('#bfe0ea'); scene.fog = new THREE.Fog(0, 11, 26); scene.fog.color = lin('#bfe0ea');
  const cam = new THREE.PerspectiveCamera(38, 1, .05, 60), ctl = new THREE.OrbitControls(cam, gl.domElement);
  ctl.enableDamping = true; ctl.maxPolarAngle = 1.5; ctl.minDistance = .7; ctl.maxDistance = 14;
  scene.add(new THREE.HemisphereLight('#e8f6ff', '#8d8a70', .8));
  const sun = new THREE.DirectionalLight('#fff1d6', .9); sun.position.set(-3.5, 7, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 18 }); scene.add(sun);
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root); // z is up inside root

  const mats = {}, mat = (c, o) => mats[c + (o || '')] = mats[c + (o || '')] || new THREE.MeshStandardMaterial({ color: lin(c), roughness: .65, metalness: .05, transparent: !!o, opacity: o || 1, side: o ? THREE.DoubleSide : THREE.FrontSide, depthWrite: !o });
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = !m.transparent; o.receiveShadow = true; g.add(o); return o; };
  const box = (g, l, w, h, c, x, y, z, o) => add(g, new THREE.BoxGeometry(l, w, h), mat(c, o), x, y, z);
  const cyl = (g, r1, r2, h, c, x, y, z, ax = 'z') => { const o = add(g, new THREE.CylinderGeometry(r1, r2, h, 28), mat(c), x, y, z); if (ax === 'z') o.rotation.x = Math.PI / 2; if (ax === 'x') o.rotation.z = Math.PI / 2; return o; };
  const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

  // Arena
  box(root, 40, 40, .1, '#8fb562', 0, 0, -.071);
  const arena = group(root); box(root, 6.3, 6.3, .06, '#d8d3c6', 0, 0, -.03);
  for (let i = -2; i <= 2; i++) { box(arena, .012, 6, .002, '#bdb7a8', i, 0, .001); box(arena, 6, .012, .002, '#bdb7a8', 0, i, .001); }
  const edges = [], tall = []; for (const s of [-1, 1]) { box(arena, 6.2, .1, .03, '#8f4630', 0, s * 3.05, .015); box(arena, .1, 6, .03, '#8f4630', s * 3.05, 0, .015); edges.push([box(arena, 6.2, .1, .6, '#b4583b', 0, s * 3.05, .3), 'y', s], [box(arena, .1, 6, .6, '#b4583b', s * 3.05, 0, .3), 'x', s]); }
  const w = OBST.wall; box(arena, w.x1 - w.x0, w.y1 - w.y0, w.h, '#b4583b', (w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, w.h / 2); box(arena, w.x1 - w.x0 + .06, .16, .04, '#e6dfd0', (w.x0 + w.x1) / 2, .2, w.h + .02);
  box(arena, PLAT.x1 - PLAT.x0, PLAT.y1 - PLAT.y0, PLAT.h, '#c2bcad', (PLAT.x0 + PLAT.x1) / 2, (PLAT.y0 + PLAT.y1) / 2, PLAT.h / 2);
  for (const y of [PLAT.y0 + .05, PLAT.y1 - .05]) box(arena, PLAT.x1 - PLAT.x0, .08, .003, '#f2c230', 1.7, y, PLAT.h + .001);
  { const sh = new THREE.Shape(); sh.moveTo(RAMP.x0, 0); sh.lineTo(RAMP.x1, 0); sh.lineTo(RAMP.x1, PLAT.h); const g = new THREE.ExtrudeGeometry(sh, { depth: RAMP.y1 - RAMP.y0, bevelEnabled: false }); const m = add(arena, g, mat('#aaa595'), 0, RAMP.y1, 0); m.rotation.x = Math.PI / 2; }
  const blob = (g, r, c, x, y, z) => add(g, new THREE.IcosahedronGeometry(r, 2), mat(c), x, y, z);
  for (const o of OBST.round) {
    const g = group(arena, o.x, o.y);
    if (o.k === 'tree') { tall.push(g); cyl(g, .07, o.r, 1.1, '#7a5638', 0, 0, .55); blob(g, .34, '#4f8a3f', 0, 0, 1.32); blob(g, .24, '#5f9c49', .2, .12, 1.15); blob(g, .22, '#457c38', -.18, -.12, 1.2); }
    else { cyl(g, o.r, o.r * .72, .26, '#c96f45', 0, 0, .13); for (let i = 0; i < 6; i++) blob(g, .09, i % 2 ? '#4f8a3f' : '#6aa851', Math.cos(i) * .08, Math.sin(i * 1.05) * .08, .32 + (i % 3) * .05); }
  }
  { const g = group(arena, TRAY.x, TRAY.y); box(g, TRAY.w, TRAY.l, .02, '#2f6f73', 0, 0, .01); for (const s of [-1, 1]) { box(g, TRAY.w, .015, TRAY.h, '#2f6f73', 0, s * TRAY.l / 2, TRAY.h / 2); box(g, .015, TRAY.l, TRAY.h, '#2f6f73', s * TRAY.w / 2, 0, TRAY.h / 2); } }
  { const g = group(arena, -2.86, -2.45); box(g, .1, .4, .34, '#17252b', 0, 0, .17); box(g, .01, .22, .1, '#7bd88f', .055, 0, .2); box(g, .75, .5, .004, '#f2c230', .42, 0, .002); }
  const person = group(arena), legs = []; tall.push(person); { cyl(person, .13, .1, .5, '#2c6fa8', 0, 0, 1.08); add(person, new THREE.SphereGeometry(.1, 24, 16), mat('#9c6b4a'), 0, 0, 1.47); const hair = add(person, new THREE.SphereGeometry(.106, 24, 12, 0, 7, 0, 1.5), mat('#1d1a18'), 0, 0, 1.48); hair.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const l = group(person, 0, s * .065, .85); cyl(l, .055, .045, .82, '#3a3f4a', 0, 0, -.41); box(l, .2, .08, .06, '#eee', -.04, 0, -.82); legs.push(l); const a = group(person, 0, s * .16, 1.28); cyl(a, .035, .03, .5, '#2c6fa8', 0, 0, -.25); legs.push(a); } }

  // Robot, built from the guide's dimensions
  const bot = group(root), tiltG = group(bot), parts = {};
  const part = (k, x = 0, y = 0, z = 0) => { const holder = group(tiltG), g = group(holder, x, y, z); parts[k] = holder; return g; };
  const DARK = '#2a3135', BODY = '#f2a900', METAL = '#b9c2c6';
  { const g = part('frame'); box(g, R.L, .32, .012, METAL, 0, 0, .066); box(g, R.L, .32, .01, METAL, 0, 0, .125); for (const s of [-1, 1]) { box(g, R.L, .02, .05, '#8f9a9f', 0, s * .15, .095); box(g, .02, .3, .05, '#8f9a9f', s * .28, 0, .095); } cyl(g, .012, .012, .27, METAL, -.25, 0, .265); }
  { const g = part('battery'); box(g, .24, .2, .045, '#2f6fb0', -.05, 0, .096); box(g, .05, .205, .046, '#dfe7ea', -.05, 0, .096); }
  const wheels = []; { const g = part('wheels'); for (const a of [-1, 1]) for (const s of [-1, 1]) { const q = group(g, a * R.wb / 2, s * R.track / 2, R.r); cyl(q, R.r, R.r, .045, DARK, 0, 0, 0, 'y'); cyl(q, .042, .042, .048, BODY, 0, 0, 0, 'y'); for (let i = 0; i < 3; i++) { const b = box(q, .1, .05, .012, METAL, 0, 0, 0); b.rotation.y = i * Math.PI / 3; } wheels.push(q); cyl(g, .022, .022, .09, '#6b7479', a * R.wb / 2, s * .115, R.r + .02, 'y'); } }
  let binHinge; { const g = part('bin'); binHinge = group(g, -.085, .15, .29); const q = group(binHinge, 0, -.15, -.16), c = '#2f9c95'; box(q, .24, .3, .006, c, 0, 0, .003); for (const s of [-1, 1]) { box(q, .24, .006, .16, c, 0, s * .147, .08); box(q, .006, .3, .16, c, s * .117, 0, .08); } const lip = box(g, .24, .075, .005, '#8f9a9f', -.085, .187, .272); lip.rotation.x = -.5; }
  { const g = part('electronics'); box(g, .13, .24, .14, BODY, .11, 0, .2); box(g, .09, .16, .004, DARK, .11, 0, .272); cyl(g, .02, .02, .025, '#d3352b', -.27, -.13, .16); box(g, .05, .05, .03, '#f6d34a', -.27, -.13, .145); }
  let yaw, sh, el, wr, tip, fingers = []; {
    const g = part('arm', R.sx, 0, R.sz); cyl(g, .035, .045, .16, DARK, 0, 0, -.115); yaw = group(g); cyl(yaw, .034, .034, .05, BODY, 0, 0, -.02);
    sh = group(yaw); cyl(sh, .032, .032, .07, DARK, 0, 0, 0, 'y'); cyl(sh, .014, .014, R.L1, DARK, R.L1 / 2, 0, 0, 'x'); cyl(sh, .026, .026, .11, BODY, R.L1, .03, 0, 'y');
    el = group(sh, R.L1, R.off, 0); cyl(el, .012, .012, R.L2, DARK, R.L2 / 2, 0, 0, 'x'); cyl(el, .022, .022, .05, BODY, R.L2, 0, 0, 'y');
    wr = group(el, R.L2, 0, 0); cyl(wr, .016, .016, .05, DARK, .03, 0, 0, 'x'); box(wr, .014, .13, .03, METAL, .058, 0, 0); box(wr, .02, .03, .02, '#17252b', .045, 0, .03);
    for (const s of [-1, 1]) { const f = group(wr, 0, 0, 0); box(f, .062, .007, .02, BODY, .093, 0, 0); f.userData.s = s; fingers.push(f); } tip = group(wr, R.G, 0, 0);
  }
  { const g = part('sensors'); cyl(g, .038, .038, .04, DARK, -.25, 0, .42); cyl(g, .039, .039, .008, '#d3352b', -.25, 0, .42); box(g, .022, .09, .025, DARK, .277, 0, .25).rotation.y = .43; for (const s of [-1, 1]) cyl(g, .008, .008, .006, '#7fb7d6', .289, s * .025, .246, 'x'); }

  // Litter
  const items = {}; for (const k in ITEMS) { const g = items[k] = group(root); if (k === 'cup') { cyl(g, .038, .028, .095, '#fbfbf6', 0, 0, 0); cyl(g, .0365, .034, .035, '#c8553d', 0, 0, .004); }
    if (k === 'bottle') { const c = '#5db4d8'; cyl(g, .032, .032, .14, c, -.02, 0, 0, 'x'); const n = cyl(g, .012, .032, .04, c, .07, 0, 0, 'x'); n.rotation.z = -Math.PI / 2; cyl(g, .013, .013, .02, '#2459a6', .098, 0, 0, 'x'); cyl(g, .0325, .0325, .05, '#fff', -.02, 0, 0, 'x'); }
    if (k === 'box') { box(g, .038, .052, .11, '#e8762c', 0, 0, 0); box(g, .039, .053, .03, '#fff3d6', 0, 0, .01); const q = cyl(g, .003, .003, .05, '#fff', .008, .01, .075); q.rotation.z = .2; } }

  // Sensor pictures
  const N = 180, fanGeo = new THREE.BufferGeometry(), fp = new Float32Array(N * 9); fanGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const fan = new THREE.Mesh(fanGeo, new THREE.MeshBasicMaterial({ color: '#e0392b', transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false })); fan.frustumCulled = false; arena.add(fan);
  const hitGeo = new THREE.BufferGeometry(), hp = new Float32Array(N * 3); hitGeo.setAttribute('position', new THREE.BufferAttribute(hp, 3)); const hits = new THREE.Points(hitGeo, new THREE.PointsMaterial({ color: '#c81e12', size: .045 })); hits.frustumCulled = false; arena.add(hits);
  const boxes = [[w.x0, w.y0, w.x1, w.y1]];
  function ray(x, y, a, per) { const c = Math.cos(a), s = Math.sin(a); let d = Math.min(c > 0 ? (3 - x) / c : c < 0 ? (-3 - x) / c : 99, s > 0 ? (3 - y) / s : s < 0 ? (-3 - y) / s : 99);
    for (const o of [...OBST.round.filter(o => o.k === 'tree'), { ...per, r: .12 }]) { const dx = o.x - x, dy = o.y - y, b = dx * c + dy * s, q = dx * dx + dy * dy - b * b; if (b > 0 && q < o.r * o.r) d = Math.min(d, b - Math.sqrt(o.r * o.r - q)); }
    for (const [x0, y0, x1, y1] of boxes) { const tx = [(x0 - x) / c, (x1 - x) / c].sort((p, q) => p - q), ty = [(y0 - y) / s, (y1 - y) / s].sort((p, q) => p - q), n = Math.max(tx[0], ty[0]), f = Math.min(tx[1], ty[1]); if (n > 0 && n < f) d = Math.min(d, n); } return d; }
  const cone = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#0a6fb8', transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false }));
  cone.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([.29, 0, .25, .47, -.2, .003, .47, .2, .003, .29, 0, .25, 1.5, -1, .003, 1.5, 1, .003, .29, 0, .25, .47, .2, .003, 1.5, 1, .003, .29, 0, .25, .47, -.2, .003, 1.5, -1, .003, .47, -.2, .003, .47, .2, .003, 1.5, 1, .003, .47, -.2, .003, 1.5, 1, .003, 1.5, -1, .003]), 3)); tiltG.add(cone);
  const found = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#0a6fb8' })); root.add(found);

  // Assembly film
  const BUILD = [
    ['frame', 'Aluminium frame: 580 mm long, extrusion and 3 mm plate', [0, 0, -.45], [0, 0, .07]], ['battery', 'Battery: 25.6 V, sits low to keep the robot stable', [0, .7, 0], [-.05, 0, .12]],
    ['wheels', 'Four driven wheels: 150 mm, all of them grip on the ramp', [0, -.8, 0], [.16, -.19, .09]], ['electronics', 'Electronics: computer, motor control and emergency stop', [0, 0, .7], [.11, 0, .27]],
    ['bin', 'Bin: holds 10 L and tips to the left to empty', [-.5, 0, .55], [-.085, 0, .29]], ['arm', 'Arm: five joints, gripper opens to 110 mm', [.8, 0, .4], [.23, 0, .34]], ['sensors', 'Sensors: LiDAR at the back, depth camera at the front', [0, 0, .8], [-.25, 0, .45]]];
  const BT = 2.6, AFTER = BUILD.length * BT, ATOTAL = AFTER + 7;
  const buildSteps = [...BUILD.map((b, i) => ({ t: i * BT, n: b[0][0].toUpperCase() + b[0].slice(1) })), { t: AFTER, n: 'Moving parts' }];
  const pose = (a, b, u) => a.map((x, i) => mix(x, b[i], ease(u)));
  function buildAt(t) { const u = (t - AFTER) / 7, s = { x: 0, y: 0, h: 0, z: 0, pitch: 0, j: STOW, g: .02, bin: 0, items: {}, seen: '' };
    if (u >= 0) { const f = ik(.4, .06); s.j = u < .3 ? pose(STOW, f, u / .3) : u < .75 ? f : pose(f, STOW, (u - .75) / .25); s.g = u > .25 && u < .75 ? mix(.02, .11, ease((u - .25) / .1)) : .02; s.bin = 130 * ease((u - .35) / .15) * (1 - ease((u - .58) / .15)); }
    s.cap = u >= 0 ? 'Complete: 580 × 420 × 440 mm, about 22.7 kg by estimate' : BUILD[Math.min(BUILD.length - 1, Math.floor(t / BT))][1]; return s; }

  // Player
  let mode = 'mission', t = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, speed = 2, sensors = true, view = 'follow', last = V(0, 0, 0), jump = true;
  const tag = document.createElement('div'); tag.className = 'tag'; tag.hidden = true; $('stage').append(tag);
  const total = () => mode === 'mission' ? TOTAL : ATOTAL, list = () => mode === 'mission' ? steps : buildSteps;
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function chips() { $('steps').innerHTML = `<button id="mode">${mode === 'mission' ? 'See how it is built' : 'Back to the mission'}</button>` + list().map((s, i) => `<button id="s${i}" data-i="${i}">${s.n}</button>`).join('');
    $('mode').onclick = () => { mode = mode === 'mission' ? 'build' : 'mission'; t = 0; playing = true; jump = true; view = 'follow'; chips(); };
    $('steps').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { t = list()[+b.dataset.i].t + .01; playing = true; }); }
  chips();
  $('play').onclick = () => { if (t >= total() - .02) t = 0; playing = !playing; };
  $('seek').oninput = e => { t = e.target.value / 1000 * total(); playing = false; };
  $('speed').onclick = () => { speed = { 1: 2, 2: 4, 4: 1 }[speed]; $('speed').textContent = speed + '×'; };
  $('sensors').onclick = () => { sensors = !sensors; $('sensors').setAttribute('aria-pressed', sensors); };
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; jump = true; });
  addEventListener('keydown', e => { if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('play').click(); } });
  const fit = () => { const c = $('stage'); gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(c.clientWidth, c.clientHeight, false); cam.aspect = c.clientWidth / c.clientHeight; cam.updateProjectionMatrix(); jump = true; };
  const sizer = new ResizeObserver(fit); sizer.observe($('stage'));

  function draw() {
    const M = mode === 'mission', s = M ? stateAt(t) : buildAt(t);
    arena.visible = M; bot.position.set(s.x, s.y, 0); bot.rotation.z = s.h * D; tiltG.position.z = s.z; tiltG.rotation.y = -s.pitch * D;
    const odo = M ? s.x * Math.cos(s.h * D) + s.y * Math.sin(s.h * D) : 0; wheels.forEach((q, i) => q.rotation.y = odo / R.r + (i % 2 ? 1 : -1) * s.h * D * 2.5);
    yaw.rotation.z = s.j[0] * D; sh.rotation.y = -s.j[1] * D; el.rotation.y = -s.j[2] * D; wr.rotation.y = -s.j[3] * D; fingers.forEach(f => f.position.y = f.userData.s * (s.g / 2 + .0035)); binHinge.rotation.x = -s.bin * D;
    BUILD.forEach(([k, , v], i) => { const u = M ? 1 : ease((t - i * BT) / 1.3); parts[k].visible = M || t > i * BT; parts[k].position.set(v[0] * (1 - u), v[1] * (1 - u), v[2] * (1 - u)); });
    scene.updateMatrixWorld(true);
    const local = (g, x, y, z) => root.worldToLocal(g.localToWorld(V(x, y, z))); let i = 0;
    for (const k in items) { const g = items[k], it = ITEMS[k], q = s.items[k]; g.visible = M; if (!M) continue; const slot = [[-.05, .0], [.02, -.08], [.05, .07]][i++], inBin = () => local(binHinge, slot[0], slot[1] - .15, -.16 + it.hc + .008);
      if (q.m === 'floor') { g.position.set(it.x, it.y, it.z + it.hc); g.rotation.set(0, 0, 0); }
      if (q.m === 'held') { g.position.copy(local(tip, it.tip - it.hc, 0, 0)); g.rotation.set(0, 0, (s.h + s.j[0]) * D); }
      if (q.m === 'fall') { const a = local(tip, it.tip - it.hc, 0, 0); g.position.copy(a.lerp(inBin(), q.u * q.u)); g.rotation.set(0, 0, (s.h + s.j[0]) * D); }
      if (q.m === 'tray') { const a = inBin(), b = V(TRAY.x + slot[1], TRAY.y + slot[0] * 2.2, it.hc + .02), u = q.u; g.position.set(mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.z, b.z, u * u)); g.rotation.set(0, -s.bin * D * (1 - u), s.h * D); } }
    const p = personAt(t); person.position.set(p.x, p.y, 0); const swing = p.walking ? Math.sin(t * 5.5) * .45 : 0; legs.forEach((l, n) => l.rotation.y = [1, -1, -1, 1][n] * swing);
    const level = Math.abs(s.pitch) < 3, lit = M && sensors; fan.visible = hits.visible = lit && level; cone.visible = lit && s.j[1] > 170;
    if (fan.visible) { const lx = s.x - .25 * Math.cos(s.h * D), ly = s.y - .25 * Math.sin(s.h * D), z = .42 + s.z, e = []; for (let n = 0; n < N; n++) { const a = n / N * 2 * Math.PI + .001, d = ray(lx, ly, a, p); e.push([lx + d * Math.cos(a), ly + d * Math.sin(a)]); }
      e.forEach((a, n) => { const b = e[(n + 1) % N]; fp.set([lx, ly, z, a[0], a[1], z, b[0], b[1], z], n * 9); hp.set([a[0], a[1], z], n * 3); }); fanGeo.attributes.position.needsUpdate = hitGeo.attributes.position.needsUpdate = true; }
    const it = ITEMS[s.seen]; found.visible = !!it; let anchor = null, words = '';
    if (it) { const l = s.seen === 'bottle' ? .22 : .1; found.position.set(it.x, it.y, it.z + it.hc); found.scale.set(l, .1, it.hc * 2 + .015); anchor = V(it.x, it.y, it.z + it.hc * 2 + .05); words = it.name; }
    if (!M && t < AFTER) { const b = BUILD[Math.floor(t / BT)]; anchor = local(parts[b[0]], ...b[3]); words = b[0][0].toUpperCase() + b[0].slice(1); }
    // Camera
    const at = root.localToWorld(V(s.x, s.y, s.z + .2)), narrow = Math.max(1, 1.35 / cam.aspect);
    if (view === 'top' && M) { if (jump) { ctl.target.set(0, 0, .2); cam.position.set(-3.6 * narrow, 7.9 * narrow, 7 * narrow); } }
    else if (jump) { ctl.target.copy(at); const o = !M ? V(1.05, .75, 1.35) : view === 'side' ? V(.25, .5, 1.75) : V(1.15, 1.25, 1.75); if (view === 'top') o.set(.2, 2.6, .4); cam.position.copy(at).addScaledVector(o, Math.sqrt(narrow)); }
    else { const d = at.clone().sub(last); ctl.target.add(d); cam.position.add(d); }
    last.copy(at); jump = false; ctl.update(); const eye = root.worldToLocal(cam.position.clone()); edges.forEach(([o, a, d]) => o.visible = eye[a] * d < 3); tall.forEach(g => { const vx = s.x - eye.x, vy = s.y - eye.y, k = Math.min(.92, Math.max(0, ((g.position.x - eye.x) * vx + (g.position.y - eye.y) * vy) / (vx * vx + vy * vy))); g.visible = view === 'top' || Math.hypot(eye.x + k * vx - g.position.x, eye.y + k * vy - g.position.y) > .5; }); gl.render(scene, cam);
    tag.hidden = !anchor; if (anchor) { const q = root.localToWorld(anchor).project(cam), c = $('stage'); tag.textContent = words; tag.style.transform = `translate(${Math.min(c.clientWidth - 90, Math.max(8, (q.x + 1) / 2 * c.clientWidth))}px,${(1 - q.y) / 2 * c.clientHeight - 30}px)`; }
    // Panel
    if ($('cap').textContent !== s.cap) $('cap').textContent = s.cap; $('play').textContent = playing ? 'Pause' : t >= total() - .02 ? 'Replay' : 'Play'; $('clock').textContent = fmt(t) + ' / ' + fmt(total()); if (document.activeElement !== $('seek') || playing) $('seek').value = t / total() * 1000;
    let cur = 0; list().forEach((q, n) => { if (t >= q.t) cur = n; }); $('steps').querySelectorAll('[data-i]').forEach((b, n) => n === cur ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view));
  }
  let before = performance.now();
  function loop(now) { const dt = Math.min(.1, (now - before) / 1000); before = now; if (playing) { t = Math.min(total() - .01, t + dt * (mode === 'mission' ? speed : speed / 2)); if (t >= total() - .02) playing = false; } draw(); requestAnimationFrame(loop); }
  msg.remove(); requestAnimationFrame(loop);
  window.film = { set: (m, x, v) => { if (m !== mode) { mode = m; chips(); } t = x; playing = false; if (v) { view = v; } jump = true; } };
} catch (e) { msg.textContent = 'This browser could not show the 3D view: ' + e.message; }
}
