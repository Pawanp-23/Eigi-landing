// The 3D office: a sample team of Eigis at their desks (three.js, loaded on demand).
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function office() {
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var st = $('ofSt'); if (!st) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(pointer: coarse)').matches;
  var ICON = {
    lead: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 18.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8l-4 2.5z"/></svg>',
    support: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></svg>',
    booking: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    invoices: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>'
  };
  var JOBS = [
    { k: 'lead', label: 'A new lead on WhatsApp', to: 'sales', steps: ['Reading the new lead from Buddy', 'Drafting a reply in your voice', 'Waiting for your tap: reply to the new lead'], wait: 2, done: 'Sent the reply, approved by you' },
    { k: 'support', label: 'A delivery question', to: 'support', steps: ['Picking up a delivery question', 'Checking order 3318 in the sheet', 'Replied with the tracking link'] },
    { k: 'booking', label: 'Move a booking', to: 'phone', steps: ['Calling the client to move Thursday', 'Found Friday at 4:30', 'Booked Friday and updated the calendar'] },
    { k: 'invoices', label: 'Chase late invoices', to: 'finance', steps: ['Matching 41 invoices to clients', 'Drafting 5 polite reminders', 'Waiting for your tap: 5 reminders'], wait: 2, done: 'Sent 5 reminders, approved by you' }
  ];
  $('ofJr').innerHTML = JOBS.map(function (j, i) { return '<button class="of-j" type="button" data-j="' + i + '" disabled><i>' + ICON[j.k] + '</i>' + j.label + '</button>'; }).join('');
  if (coarse) $('ofHn').textContent = 'Tap a name or a view';

  function load(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  var started = false, visible = false, api = null;
  function fail() { $('ofLd').textContent = 'A still of the office. Your browser could not open the live view.'; }
  function start() {
    if (started) return; started = true;
    load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').then(function () {
      return Promise.all([load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'), load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/environments/RoomEnvironment.js')]);
    }).then(function () { try { api = build(); api.active(visible); } catch (e) { fail(); } }, fail);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); }, { rootMargin: '600px 0px' }).observe(st);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (api) api.active(visible); }, { rootMargin: '80px 0px' }).observe(st);
    new IntersectionObserver(function (es) { document.body.classList.toggle('of-in', es[0].isIntersecting); }, { rootMargin: '-15% 0px -15% 0px' }).observe($('office'));
  } else { visible = true; start(); }

  function build() {
    var T = THREE;
    var canvas = $('ofGl');
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.88;
    var scene = new T.Scene();
    var BG = 0xe2dbd0; scene.background = new T.Color(BG); scene.fog = new T.Fog(BG, 48, 95);
    if (T.RoomEnvironment) { var pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; pm.dispose(); }
    var camera = new T.PerspectiveCamera(30, 16 / 9, 0.1, 220);
    var controls = new T.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = 1.3; controls.minDistance = 7; controls.maxDistance = 52;
    controls.enableZoom = false; controls.enablePan = false; controls.autoRotateSpeed = 0.35;
    if (coarse) { controls.enabled = false; canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'default'; }

    scene.add(new T.HemisphereLight(0xfff3e4, 0x9c8f80, 0.32));
    var sun = new T.DirectionalLight(0xffe2b8, 2.5); sun.position.set(-9, 13, -16); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -20; sun.shadow.camera.right = 20; sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16; sun.shadow.camera.far = 60; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
    scene.add(sun);
    var fill = new T.DirectionalLight(0xd9e3ff, 0.18); fill.position.set(16, 10, 14); scene.add(fill);

    function M(c, r, m, o) { var x = new T.MeshStandardMaterial({ color: c, roughness: r == null ? 0.8 : r, metalness: m || 0 }); x.envMapIntensity = 0.32; if (o) Object.assign(x, o); return x; }
    function tex(w, h, draw, rep) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
    var woodMap = tex(512, 512, function (x, w, h) {
      x.fillStyle = '#b9895a'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 260; i++) { var y = Math.random() * h, a = 0.04 + Math.random() * 0.08; x.strokeStyle = 'rgba(' + (Math.random() < 0.5 ? '90,55,25' : '230,190,140') + ',' + a + ')'; x.lineWidth = 0.5 + Math.random() * 2; x.beginPath(); x.moveTo(0, y); for (var k = 0; k <= w; k += 32) x.lineTo(k, y + Math.sin(k * 0.02 + i) * 3); x.stroke(); }
    });
    var floorMap = tex(1024, 1024, function (x, w, h) {
      x.fillStyle = '#b9ae9f'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 26000; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '70,55,40' : '255,250,240') + ',' + (Math.random() * 0.06) + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
      for (var j = 0; j < 40; j++) { var g = x.createRadialGradient(Math.random() * w, Math.random() * h, 0, Math.random() * w, Math.random() * h, 160); g.addColorStop(0, 'rgba(120,100,80,0.05)'); g.addColorStop(1, 'rgba(120,100,80,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      x.strokeStyle = 'rgba(90,72,55,0.14)'; x.lineWidth = 1.5; for (var s = 0; s <= w; s += 256) { x.beginPath(); x.moveTo(s, 0); x.lineTo(s, h); x.stroke(); x.beginPath(); x.moveTo(0, s); x.lineTo(w, s); x.stroke(); }
    }, [6.5, 4.5]);
    var mat = {
      wall: M(0xe6dfd4, 0.96), woodDark: M(0x8a6140, 0.45, 0, { map: woodMap }), black: M(0x22201e, 0.45, 0.25), metal: M(0xa29a90, 0.3, 0.75), fabric: M(0x45403b, 0.95), sofa: M(0xcdbfaa, 0.95), body: M(0xeee8df, 0.48), plant: M(0x55764a, 0.7), plant2: M(0x6d8c58, 0.7), pot: M(0xdcd2c4, 0.6), stone: M(0xf3f0eb, 0.25, 0, { envMapIntensity: 0.9 }), oak: M(0xd8b98f, 0.5, 0, { map: woodMap }),
      glass: new T.MeshPhysicalMaterial({ color: 0xeaf2f4, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.2, envMapIntensity: 1.6 })
    };
    function box(w, h, d, m, x, y, z, parent, cast) { var g = new T.Mesh(new T.BoxGeometry(w, h, d), m); g.position.set(x, y, z); g.castShadow = cast !== false; g.receiveShadow = true; (parent || scene).add(g); return g; }
    function cyl(rt, rb, h, m, x, y, z, parent, seg) { var g = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 24), m); g.position.set(x, y, z); g.castShadow = true; g.receiveShadow = true; (parent || scene).add(g); return g; }

    var ground = new T.Mesh(new T.PlaneGeometry(220, 220), M(0xd6cdbf, 1)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.32; ground.receiveShadow = true; scene.add(ground);
    box(26.6, 0.32, 18.6, M(0xcfc6b9, 0.9), 0, -0.16, 0);
    var floor = new T.Mesh(new T.PlaneGeometry(26, 18), M(0xffffff, 0.34, 0, { map: floorMap, envMapIntensity: 0.45 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.002; floor.receiveShadow = true; scene.add(floor);

    var H = 3.3, SILL = 0.8, HEAD = 2.9;
    function wall(L, wins, ww) {
      var g = new T.Group(); scene.add(g);
      box(L, SILL, 0.24, mat.wall, 0, SILL / 2, 0, g); box(L, H - HEAD, 0.24, mat.wall, 0, (H + HEAD) / 2, 0, g);
      var edges = [-L / 2]; wins.forEach(function (c) { edges.push(c - ww / 2, c + ww / 2); }); edges.push(L / 2);
      for (var i = 0; i < edges.length; i += 2) { var a = edges[i], b = edges[i + 1]; if (b - a > 0.01) box(b - a, HEAD - SILL, 0.24, mat.wall, (a + b) / 2, (SILL + HEAD) / 2, 0, g); }
      wins.forEach(function (c) {
        var gl = new T.Mesh(new T.PlaneGeometry(ww, HEAD - SILL), mat.glass); gl.position.set(c, (SILL + HEAD) / 2, 0); g.add(gl);
        box(ww + 0.04, 0.05, 0.12, mat.black, c, SILL, 0, g); box(ww + 0.04, 0.05, 0.12, mat.black, c, HEAD, 0, g);
        box(0.05, HEAD - SILL, 0.12, mat.black, c - ww / 2, (SILL + HEAD) / 2, 0, g); box(0.05, HEAD - SILL, 0.12, mat.black, c + ww / 2, (SILL + HEAD) / 2, 0, g); box(0.035, HEAD - SILL, 0.08, mat.black, c, (SILL + HEAD) / 2, 0, g);
        box(ww, 0.04, 0.28, M(0xe8e2d9, 0.5), c, SILL + 0.02, 0.06, g);
      });
      box(L, 0.1, 0.03, M(0xe2dbd1, 0.8), 0, 0.05, 0.13, g, false);
      return g;
    }
    var WALLS = { back: wall(26, [-10.4, -6.8, -3.2, 0.4, 4.0, 7.6], 2.8), front: wall(26, [-6.5, -1.5, 3.5, 9.5], 2.6), left: wall(18, [6.6], 2.2), right: wall(18, [-6.2, 6.0], 2.4) };
    WALLS.back.position.set(0, 0, -9.12);
    WALLS.front.position.set(0, 0, 9.12); WALLS.front.rotation.y = Math.PI;
    WALLS.left.position.set(-13.12, 0, 0); WALLS.left.rotation.y = Math.PI / 2;
    WALLS.right.position.set(13.12, 0, 0); WALLS.right.rotation.y = -Math.PI / 2;
    function cutaway() { var p = camera.position; WALLS.back.visible = p.z > -8.5; WALLS.front.visible = p.z < 8.5; WALLS.left.visible = p.x > -12.5; WALLS.right.visible = p.x < 12.5; }

    function screenTex(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return { c: c, x: c.getContext('2d'), t: t }; }
    function desk(x, z, lamp) {
      var g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
      box(1.7, 0.045, 0.85, mat.oak, 0, 0.74, 0, g);
      [[-0.78, -0.36], [0.78, -0.36], [-0.78, 0.36], [0.78, 0.36]].forEach(function (p) { box(0.035, 0.72, 0.035, mat.black, p[0], 0.36, p[1], g); });
      box(1.56, 0.03, 0.03, mat.black, 0, 0.7, -0.36, g);
      box(0.05, 0.3, 0.05, mat.metal, 0, 0.92, -0.22, g); box(0.26, 0.015, 0.16, mat.metal, 0, 0.77, -0.22, g);
      box(0.98, 0.58, 0.035, mat.black, 0, 1.2, -0.22, g);
      var sc = screenTex(320, 196);
      var scr = new T.Mesh(new T.PlaneGeometry(0.93, 0.53), new T.MeshBasicMaterial({ map: sc.t, toneMapped: false })); scr.position.set(0, 1.2, -0.2); g.add(scr);
      box(0.46, 0.015, 0.15, M(0xf2eee8, 0.5), -0.05, 0.77, 0.12, g); box(0.07, 0.02, 0.1, M(0xf2eee8, 0.5), 0.33, 0.77, 0.14, g);
      cyl(0.045, 0.038, 0.1, M(0xf0ebe3, 0.35), 0.6, 0.81, 0.06, g, 16);
      if (lamp) { cyl(0.07, 0.08, 0.02, mat.black, -0.68, 0.77, -0.25, g, 16); box(0.02, 0.42, 0.02, mat.black, -0.68, 0.98, -0.25, g); var hd = cyl(0.03, 0.08, 0.12, mat.black, -0.6, 1.18, -0.2, g, 16); hd.rotation.z = -0.9; }
      return { g: g, screen: sc };
    }
    function chair(x, z, rot) {
      var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot || 0; scene.add(g);
      box(0.5, 0.07, 0.48, mat.fabric, 0, 0.46, 0, g); box(0.48, 0.5, 0.06, mat.fabric, 0, 0.78, 0.24, g);
      box(0.04, 0.24, 0.04, mat.metal, 0, 0.6, 0.27, g);
      cyl(0.025, 0.025, 0.38, mat.metal, 0, 0.24, 0, g, 10);
      for (var k = 0; k < 5; k++) { var a = k / 5 * Math.PI * 2; var leg = box(0.3, 0.025, 0.035, mat.metal, Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15, g); leg.rotation.y = -a; }
      return g;
    }
    function plant(x, z, s, tall) {
      s = s || 1; cyl(0.22 * s, 0.17 * s, 0.42 * s, mat.pot, x, 0.21 * s, z, null, 20);
      if (tall) { cyl(0.02, 0.025, 1.3 * s, mat.woodDark, x, 0.42 * s + 0.65 * s, z, null, 8); for (var i = 0; i < 14; i++) { var lf = new T.Mesh(new T.SphereGeometry(0.16 * s, 10, 8), i % 2 ? mat.plant : mat.plant2); lf.scale.set(1, 0.35, 0.65); var a = i * 2.4, y = 0.9 + i * 0.07; lf.position.set(x + Math.cos(a) * 0.22 * s, y * s, z + Math.sin(a) * 0.22 * s); lf.rotation.set(Math.random(), a, 0.6); lf.castShadow = true; scene.add(lf); } return; }
      [[0, 0.72, 0, 0.32], [0.15, 0.9, 0.05, 0.24], [-0.13, 0.86, -0.08, 0.26], [0.02, 1.08, -0.02, 0.2], [-0.05, 0.98, 0.15, 0.18]].forEach(function (b, i) { var m = new T.Mesh(new T.IcosahedronGeometry(b[3] * s, 2), i % 2 ? mat.plant : mat.plant2); m.position.set(x + b[0] * s, b[1] * s, z + b[2] * s); m.castShadow = true; scene.add(m); });
    }

    function soft(hex, k) { var c = new T.Color(hex); c.lerp(new T.Color(0xf4efe7), k); return c; }
    function person(tint, opts) {
      opts = opts || {};
      var g = new T.Group(); scene.add(g);
      var top = M(soft(tint, 0.25).getHex(), 0.82), trousers = M(0x4b4642, 0.85);
      var hip = new T.Group(); g.add(hip);
      cyl(0.19, 0.23, 0.58, top, 0, 0.29, 0, hip, 28);
      var sh = new T.Mesh(new T.SphereGeometry(0.2, 28, 16), top); sh.scale.set(1.18, 0.55, 0.88); sh.position.y = 0.58; sh.castShadow = true; hip.add(sh);
      cyl(0.055, 0.065, 0.09, mat.body, 0, 0.66, 0, hip, 14);
      var head = new T.Mesh(new T.SphereGeometry(0.165, 32, 24), mat.body); head.scale.set(0.94, 1.1, 1); head.position.y = 0.86; head.castShadow = true; hip.add(head);
      if (opts.headset) { var hs = new T.Mesh(new T.TorusGeometry(0.18, 0.016, 8, 32, Math.PI), mat.black); hs.position.y = 0.88; hip.add(hs); box(0.05, 0.08, 0.05, mat.black, 0.17, 0.83, 0, hip); box(0.018, 0.018, 0.14, mat.black, 0.15, 0.77, -0.08, hip); }
      var legs = [], knees = [], arms = [];
      [-0.1, 0.1].forEach(function (lx) {
        var hp = new T.Group(); hp.position.set(lx, 0, 0); g.add(hp);
        cyl(0.075, 0.066, 0.45, trousers, 0, -0.225, 0, hp, 14);
        var kn = new T.Group(); kn.position.y = -0.45; hp.add(kn);
        cyl(0.064, 0.054, 0.43, trousers, 0, -0.215, 0, kn, 14);
        box(0.1, 0.06, 0.21, mat.black, 0, -0.44, -0.045, kn);
        legs.push(hp); knees.push(kn);
      });
      [-0.27, 0.27].forEach(function (ax) {
        var sp = new T.Group(); sp.position.set(ax, 0.55, 0); hip.add(sp);
        cyl(0.054, 0.05, 0.3, top, 0, -0.15, 0, sp, 14);
        var el = new T.Group(); el.position.y = -0.3; sp.add(el);
        cyl(0.047, 0.04, 0.27, mat.body, 0, -0.135, 0, el, 14);
        arms.push({ s: sp, e: el });
      });
      var ring = new T.Mesh(new T.TorusGeometry(0.12, 0.018, 12, 40), new T.MeshBasicMaterial({ color: 0x2f9e6e, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 1.3; hip.add(ring);
      var glow = new T.Mesh(new T.SphereGeometry(0.04, 14, 10), new T.MeshBasicMaterial({ color: 0x2f9e6e, toneMapped: false })); glow.position.y = 1.3; hip.add(glow);
      return { g: g, hip: hip, head: head, legs: legs, knees: knees, arms: arms, ring: ring, glow: glow, sit: 1, phase: Math.random() * 6 };
    }
    function pose(p, t, mode) {
      var s = p.sit;
      p.hip.position.y = 0.5 * s + 0.9 * (1 - s);
      p.legs.forEach(function (L, i) {
        var swing = mode === 'walk' ? Math.sin(t * 7 + i * Math.PI) * 0.55 : 0;
        L.position.y = p.hip.position.y; L.rotation.x = (Math.PI / 2) * s + swing * (1 - s);
        p.knees[i].rotation.x = (-Math.PI / 2) * s + (mode === 'walk' ? Math.max(0, -Math.sin(t * 7 + i * Math.PI)) * 0.7 : 0) * (1 - s);
      });
      p.arms.forEach(function (A, i) {
        if (mode === 'walk') { A.s.rotation.x = -Math.sin(t * 7 + i * Math.PI) * 0.5; A.e.rotation.x = 0.3; }
        else if (mode === 'type') { A.s.rotation.x = 0.55 + Math.sin(t * 13 + i * 2.1) * 0.05; A.e.rotation.x = 0.85 + Math.sin(t * 17 + i) * 0.08; }
        else if (mode === 'phone') { A.s.rotation.x = i ? 0.5 : 1.9; A.e.rotation.x = i ? 0.9 : 1.7; }
        else { A.s.rotation.x = 0.25; A.e.rotation.x = 0.5; }
        A.s.rotation.z = i ? -0.06 : 0.06;
      });
      p.head.rotation.y = mode === 'walk' ? 0 : Math.sin(t * 0.6 + p.phase) * 0.18;
      p.head.rotation.x = mode === 'type' ? 0.12 + Math.sin(t * 0.9 + p.phase) * 0.04 : 0;
      p.ring.position.y = p.glow.position.y = 1.3 + Math.sin(t * 2 + p.phase) * 0.03;
    }

    var COL = { work: 0x2f9e6e, need: 0xd2593a, idle: 0x9a928a };
    var AG = [
      { id: 'buddy', name: 'Buddy', role: 'Front desk, WhatsApp', tint: 0xf2b544, tools: ['WhatsApp', 'CRM'], at: [-9.2, 6.2], face: Math.PI, headset: true, front: true, steps: ['Answering a new lead on WhatsApp', 'Logging Maya, Lantern Studio in the CRM', 'Passing the lead to Sales Eigi'] },
      { id: 'sales', name: 'Sales Eigi', role: 'Leads and proposals', tint: 0xe07a4f, tools: ['Gmail', 'CRM', 'Calendar'], at: [-6, -3.1], lamp: true, steps: ['Reading the lead from Buddy', 'Drafting a reply to Maya in your voice', 'Waiting for your tap: reply to Maya'], wait: 2, trigger: true, done: 'Sent the reply to Maya, approved by you' },
      { id: 'support', name: 'Support Eigi', role: 'Customer questions', tint: 0x7aa3d6, tools: ['Discord', 'Order sheet'], at: [-2.2, -3.1], steps: ['Answering a delivery question on Discord', 'Checking order 3317 in the sheet', 'Replied with the tracking link'] },
      { id: 'ops', name: 'Operations Eigi', role: 'Bookings and suppliers', tint: 0x6aad86, tools: ['Calendar', 'Slack', 'Email'], at: [1.6, -3.1], lamp: true, steps: ['Confirming tomorrow’s bookings', 'Chasing a supplier update', 'Posted the morning summary in Slack'] },
      { id: 'finance', name: 'Finance Eigi', role: 'Invoices and payments', tint: 0xa58bd6, tools: ['Sheets', 'Gmail', 'Stripe'], at: [-6, 2.4], steps: ['Matching 41 invoices to clients', 'Drafting 5 reminders, holding invoice 1042', 'Waiting for your tap: 5 reminders'], wait: 2, done: 'Sent 5 reminders, approved by you. 1042 still held' },
      { id: 'phone', name: 'Phone Eigi', role: 'Calls and rebooking', tint: 0xd893ad, tools: ['Phone', 'Calendar'], at: [-2.2, 2.4], headset: true, lamp: true, steps: ['On a call: move Thursday to Friday', 'Booked Friday at 4:30', 'Updated the calendar'] }
    ];
    var BOARD_POS = new T.Vector3(-12.2, 0, -3.2);
    AG.forEach(function (a, i) {
      var face = a.face || 0;
      if (!a.front) { var d = desk(a.at[0], a.at[1] - 0.75, a.lamp); a.screen = d.screen; chair(a.at[0], a.at[1] + 0.05, 0); }
      a.p = person(a.tint, { headset: a.headset });
      a.p.g.position.set(a.at[0], 0, a.at[1]); a.p.g.rotation.y = face;
      a.home = new T.Vector3(a.at[0], 0, a.at[1]); a.face = face;
      a.base = { steps: a.steps, wait: a.wait, done: a.done };
      a.state = a.trigger ? 'idle' : 'work'; a.step = 0; a.t = 2 + i * 1.3; a.log = []; a.lines = []; a.needT = 0;
      a.p.g.traverse(function (o) { o.userData.agent = i; });
    });
    desk(1.6, 1.65, true); chair(1.6, 2.45, 0.3);

    var rc = new T.Group(); rc.position.set(-9.2, 0, 7.15); scene.add(rc);
    box(3.2, 1.05, 0.6, mat.oak, 0, 0.525, 0, rc); box(3.3, 0.05, 0.75, mat.stone, 0, 1.08, 0.05, rc); box(3.2, 0.05, 0.42, mat.oak, 0, 0.74, -0.45, rc);
    chair(-9.2, 5.95, Math.PI);
    var sign = screenTex(512, 128);
    var signM = new T.Mesh(new T.PlaneGeometry(1.6, 0.4), new T.MeshBasicMaterial({ map: sign.t, toneMapped: false })); signM.position.set(-9.2, 0.6, 7.46); scene.add(signM);
    function drawSign() { sign.x.fillStyle = '#1f1813'; sign.x.fillRect(0, 0, 512, 128); sign.x.fillStyle = '#f4ede2'; sign.x.font = '500 54px "Wix Madefor Display", Arial'; sign.x.fillText('eigi', 34, 82); sign.x.font = '400 26px "DM Mono", monospace'; sign.x.fillStyle = '#b2a89d'; sign.x.fillText('front desk', 170, 80); sign.t.needsUpdate = true; }
    drawSign();

    var MR = { x0: 5.2, x1: 12.9, z0: -9, z1: -2.8 }, gH = 2.75;
    [[MR.x0, (MR.z0 + MR.z1) / 2, 0.03, MR.z1 - MR.z0], [(MR.x0 + MR.x1) / 2, MR.z1, MR.x1 - MR.x0, 0.03]].forEach(function (g) {
      var m = new T.Mesh(new T.BoxGeometry(g[2], gH, g[3]), mat.glass); m.position.set(g[0], gH / 2, g[1]); scene.add(m);
      box(g[2] || 0.04, 0.04, g[3] || 0.04, mat.black, g[0], gH, g[1], null, false); box(g[2] || 0.04, 0.04, g[3] || 0.04, mat.black, g[0], 0.02, g[1], null, false);
    });
    box(0.04, gH, 0.04, mat.black, MR.x0, gH / 2, MR.z1, null, false); box(0.04, gH, 0.04, mat.black, MR.x1, gH / 2, MR.z1, null, false); box(0.04, gH, 0.04, mat.black, MR.x0, gH / 2, -5.9, null, false);
    box(3.6, 0.06, 1.5, mat.woodDark, 8.9, 0.74, -6); cyl(0.07, 0.07, 0.72, mat.black, 7.6, 0.37, -6); cyl(0.07, 0.07, 0.72, mat.black, 10.2, 0.37, -6);
    [[7.7, -6.95, 0], [9.0, -6.95, 0], [10.1, -6.95, 0], [7.7, -5.05, Math.PI], [9.0, -5.05, Math.PI], [10.1, -5.05, Math.PI]].forEach(function (c) { chair(c[0], c[1], c[2]); });
    [[7.7, -6.3, 0.2], [10.1, -5.7, Math.PI - 0.2]].forEach(function (l) { var lp = new T.Group(); lp.position.set(l[0], 0.775, l[1]); lp.rotation.y = l[2]; scene.add(lp); box(0.34, 0.012, 0.24, M(0xc9c4bd, 0.3, 0.6), 0, 0, 0, lp); var lid = box(0.34, 0.22, 0.01, M(0xc9c4bd, 0.3, 0.6), 0, 0.11, -0.12, lp); lid.rotation.x = -0.25; });
    var wb = screenTex(640, 360);
    var wbM = new T.Mesh(new T.PlaneGeometry(3.2, 1.8), new T.MeshBasicMaterial({ map: wb.t, toneMapped: false })); wbM.position.set(8.9, 1.75, 0.14); WALLS.back.add(wbM);
    var sherpa = person(0x34302c, {}); sherpa.g.position.set(9.0, 0, -5.05); sherpa.g.rotation.y = Math.PI; sherpa.ring.visible = sherpa.glow.visible = false;
    var guest = person(0x6aad86, {}); guest.g.position.set(9.0, 0, -6.95); guest.ring.visible = guest.glow.visible = false;
    function drawWB(t) {
      var x = wb.x; x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, 640, 360);
      x.fillStyle = '#1f1813'; x.font = '500 30px "Wix Madefor Display", Arial'; x.fillText('Thursday tune-up', 28, 52);
      x.fillStyle = '#6b625a'; x.font = '400 18px "DM Mono", monospace'; x.fillText('front desk v14 → v15', 28, 84);
      var k = Math.floor(t / 3) % 4;
      ['Map', 'Build', 'Test', 'Stay'].forEach(function (n, i) { x.fillStyle = i < k ? '#1f1813' : i === k ? '#d2593a' : '#ddd5ca'; x.fillRect(28 + i * 148, 120, 136, 6); x.fillStyle = i === k ? '#d2593a' : '#1f1813'; x.font = '400 22px "Wix Madefor Text", Arial'; x.fillText(n, 28 + i * 148, 158); });
      x.fillStyle = '#1f1813'; x.font = '400 20px "Wix Madefor Text", Arial';
      ['Callers who say “resched” go to rebooking', 'Ask the caller’s name before any transfer', 'Next job: support inbox'].forEach(function (l, i) { x.fillText('· ' + l, 28, 214 + i * 38); });
      wb.t.needsUpdate = true;
    }

    var bd = screenTex(1024, 560);
    var bdM = new T.Mesh(new T.PlaneGeometry(4.6, 2.5), new T.MeshBasicMaterial({ map: bd.t, toneMapped: false })); bdM.position.set(3.2, 1.8, 0.14); WALLS.left.add(bdM);
    box(4.72, 2.62, 0.04, mat.black, 3.2, 1.8, 0.1, WALLS.left, false);
    var CARDS = [{ t: 'Weekly update draft', c: 0, who: 'finance' }, { t: 'Supplier invoice check', c: 0, who: 'finance' }, { t: 'Support inbox (next job)', c: 0, who: 'support' }, { t: 'Morning summary', c: 3, who: 'ops' }, { t: 'Booking moved to Friday', c: 3, who: 'phone' }];
    function card(who, t, c) { for (var i = 0; i < CARDS.length; i++) if (CARDS[i].who === who && CARDS[i].live) { CARDS[i].t = t; CARDS[i].c = c; return; } CARDS.push({ t: t, c: c, who: who, live: true }); }
    function settle(who) { CARDS.forEach(function (k) { if (k.who === who && k.live) { k.c = 3; k.live = false; } }); var done = CARDS.filter(function (k) { return k.c === 3; }); while (done.length > 5) CARDS.splice(CARDS.indexOf(done.shift()), 1); }
    var TINT = {}; AG.forEach(function (a) { TINT[a.id] = '#' + ('000000' + a.tint.toString(16)).slice(-6); });
    function drawBoard() {
      var x = bd.x; x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, 1024, 560);
      x.fillStyle = '#1f1813'; x.font = '500 34px "Wix Madefor Display", Arial'; x.fillText('This week', 30, 56);
      ['To do', 'Doing', 'Waits for you', 'Done'].forEach(function (n, ci) {
        var cx = 30 + ci * 248; x.fillStyle = ci === 2 ? '#d2593a' : '#6b625a'; x.font = '500 20px "Wix Madefor Text", Arial'; x.fillText(n, cx, 104);
        x.fillStyle = '#e7e0d6'; x.fillRect(cx, 116, 232, 2);
        CARDS.filter(function (k) { return k.c === ci; }).slice(0, 5).forEach(function (k, ri) {
          var y = 132 + ri * 80; x.fillStyle = '#ffffff'; x.fillRect(cx, y, 232, 68); x.fillStyle = TINT[k.who] || '#999'; x.fillRect(cx, y, 6, 68);
          x.fillStyle = '#1f1813'; x.font = '400 17px "Wix Madefor Text", Arial';
          var line = '', ly = y + 28; k.t.split(' ').forEach(function (wd) { if (x.measureText(line + wd).width > 200) { x.fillText(line, cx + 16, ly); line = ''; ly += 22; } line += wd + ' '; }); x.fillText(line, cx + 16, ly);
        });
      });
      bd.t.needsUpdate = true;
    }

    box(4.4, 0.012, 3.1, M(0xb6a68f, 1), 8.6, 0.008, 4.7, null, false);
    box(3, 0.4, 0.95, mat.sofa, 8.6, 0.24, 6.15); box(3, 0.5, 0.22, mat.sofa, 8.6, 0.64, 6.55); box(0.22, 0.52, 0.95, mat.sofa, 7.2, 0.46, 6.15); box(0.22, 0.52, 0.95, mat.sofa, 10.0, 0.46, 6.15);
    [7.95, 9.25].forEach(function (x) { box(1.2, 0.12, 0.8, M(0xd9ccb9, 0.95), x, 0.5, 6.1); });
    cyl(0.55, 0.55, 0.05, mat.oak, 8.6, 0.42, 4.3, null, 40); cyl(0.04, 0.04, 0.4, mat.black, 8.6, 0.2, 4.3);
    cyl(0.02, 0.02, 1.6, mat.black, 10.6, 0.8, 6.6); cyl(0.12, 0.2, 0.28, M(0xf3eee6, 0.8), 10.6, 1.65, 6.6, null, 24);
    var kb = new T.Group(); kb.position.set(12.55, 0, 0.6); kb.rotation.y = -Math.PI / 2; scene.add(kb);
    box(2.6, 0.88, 0.62, mat.oak, 0, 0.44, 0, kb); box(2.66, 0.04, 0.66, mat.stone, 0, 0.9, 0, kb); box(2.6, 0.6, 0.35, mat.oak, 0, 2.1, 0.12, kb);
    box(0.32, 0.4, 0.3, mat.black, -0.7, 1.12, 0.05, kb); cyl(0.05, 0.04, 0.1, M(0xf0ebe3, 0.35), -0.2, 0.97, -0.05, kb, 16); cyl(0.05, 0.04, 0.1, M(0xf0ebe3, 0.35), 0.0, 0.97, -0.1, kb, 16);
    [-0.6, 0.4].forEach(function (s) { cyl(0.19, 0.19, 0.05, mat.fabric, s, 0.68, -0.75, kb, 20); cyl(0.02, 0.02, 0.66, mat.metal, s, 0.33, -0.75, kb, 8); cyl(0.17, 0.17, 0.02, mat.metal, s, 0.02, -0.75, kb, 20); });
    var bs = new T.Group(); bs.position.set(12.75, 0, 3.4); bs.rotation.y = -Math.PI / 2; scene.add(bs);
    box(1.9, 2.1, 0.36, mat.oak, 0, 1.05, 0, bs);
    var BOOK = [0xb9a48a, 0x6f7f74, 0xd9cdb8, 0x8b6f5a, 0x5f6b78, 0xc98f6b, 0xe6dccb];
    for (var shf = 0; shf < 5; shf++) { box(1.8, 0.03, 0.34, mat.oak, 0, 0.1 + shf * 0.42, 0.01, bs); if (shf < 4) { var bx = -0.82; while (bx < 0.75) { var bw = 0.04 + Math.random() * 0.05, bh = 0.24 + Math.random() * 0.1; if (Math.random() < 0.12) { bx += 0.12; continue; } box(bw, bh, 0.24, M(BOOK[Math.floor(Math.random() * BOOK.length)], 0.85), bx + bw / 2, 0.115 + shf * 0.42 + bh / 2, 0.03, bs); bx += bw + 0.008; } } }
    var art = screenTex(400, 500);
    (function (x) { x.fillStyle = '#efe7da'; x.fillRect(0, 0, 400, 500); x.fillStyle = '#d2593a'; x.beginPath(); x.arc(150, 210, 110, 0, 7); x.fill(); x.fillStyle = '#2f3a36'; x.fillRect(190, 250, 150, 190); x.fillStyle = '#f2b544'; x.fillRect(70, 360, 120, 40); })(art.x); art.t.needsUpdate = true;
    var artM = new T.Mesh(new T.PlaneGeometry(1.0, 1.25), new T.MeshStandardMaterial({ map: art.t, roughness: 0.9 })); artM.position.set(-4.8, 1.75, 0.14); WALLS.left.add(artM); box(1.08, 1.33, 0.03, mat.black, -4.8, 1.75, 0.11, WALLS.left, false);
    plant(11.9, 7.9, 1.3, true); plant(-12.3, 8.2, 1.1); plant(4.4, -8.4, 1.25, true); plant(12.3, -2.0, 0.9); plant(-12.3, -8.3, 1.0, true); plant(5.6, 7.9, 1.0); plant(-1.2, -8.5, 0.85);
    box(7.5, 0.7, 0.45, mat.oak, -6.5, 0.35, -8.65); box(7.5, 0.04, 0.5, mat.stone, -6.5, 0.72, -8.65);
    box(10.6, 0.012, 8.3, M(0xa89c8c, 1), -2.2, 0.006, -0.4, null, false);
    var rack = new T.Group(); rack.position.set(-11.6, 0, 3.2); scene.add(rack);
    box(0.9, 2.1, 0.9, mat.black, 0, 1.05, 0, rack);
    var leds = [];
    for (var r = 0; r < 7; r++) for (var c2 = 0; c2 < 4; c2++) { var led = new T.Mesh(new T.BoxGeometry(0.06, 0.03, 0.01), new T.MeshBasicMaterial({ color: 0x2f9e6e, toneMapped: false })); led.position.set(0.47, 0.4 + r * 0.24, -0.25 + c2 * 0.16); led.rotation.y = Math.PI / 2; rack.add(led); leds.push(led); }

    function drawScreen(a) {
      if (!a.screen) return;
      var x = a.screen.x, W = 320, H2 = 196;
      x.fillStyle = '#16130f'; x.fillRect(0, 0, W, H2);
      x.fillStyle = '#2a2420'; x.fillRect(0, 0, W, 26);
      x.fillStyle = TINT[a.id]; x.beginPath(); x.arc(14, 13, 5, 0, 7); x.fill();
      x.fillStyle = '#f4ede2'; x.font = '500 13px "Wix Madefor Text", Arial'; x.fillText(a.name, 26, 18);
      x.fillStyle = '#9a928a'; x.font = '400 11px "DM Mono", monospace'; x.fillText(a.tools.join(' · '), 150, 18);
      if (a.state === 'need') { x.fillStyle = '#d2593a'; x.fillRect(12, 40, W - 24, 46); x.fillStyle = '#fff'; x.font = '500 14px "Wix Madefor Text", Arial'; x.fillText('Waiting for your approval', 22, 60); x.font = '400 12px "Wix Madefor Text", Arial'; x.fillText(a.steps[a.step].replace('Waiting for your tap: ', ''), 22, 78); }
      var y0 = a.state === 'need' ? 104 : 46;
      a.lines = a.lines.slice(-6);
      a.lines.forEach(function (l, i) { x.fillStyle = i === a.lines.length - 1 ? '#f4ede2' : '#8c837a'; x.font = '400 12px "DM Mono", monospace'; x.fillText(l.slice(0, 40), 14, y0 + i * 17); });
      a.screen.t.needsUpdate = true;
    }
    var LINES = {
      buddy: ['> new message from +1 415 555 0182', 'lead: small team, March start', 'crm.create("Maya, Lantern Studio")', 'handoff → sales eigi'],
      sales: ['read lead from buddy', 'brief.lookup("pricing, booking link")', 'draft: "Hi Maya, yes, we work…"', 'rule: sends as you → ask first'],
      support: ['discord #support: order 3317?', 'sheet.find(order=3317)', 'status: shipped, arrives Mon', 'reply sent with tracking link'],
      ops: ['calendar.tomorrow() → 9 bookings', 'confirm sms x9 queued', 'supplier: chase delivery ETA', 'slack #team: morning summary'],
      finance: ['sheets.read(invoices) → 41', 'match clients… 40/41', 'overdue: 6 · disputed: 1042', 'rule: moves money → ask first'],
      phone: ['call in · +1 212 555 0147', 'intent: reschedule', 'calendar.find(fri) → 3:00, 4:30', 'booked fri 4:30 ✓']
    };

    /* clock, feed, toasts and the work loop */
    var simMin = 10 * 60 + 30, clockT = 0, sel = null, approvals = 0, nudged = {};
    function hhmm(m) { var h = Math.floor(m / 60) % 24, mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function feed(a, text, kind) {
      var li = document.createElement('li');
      li.innerHTML = '<time>' + hhmm(simMin) + '</time><i class="of-d ' + (kind === 'done' ? '' : kind) + '"' + (kind === 'done' ? ' style="background:var(--ink)"' : '') + '></i><span><b style="font-weight:500">' + esc(a.name) + '</b> ' + esc(text.charAt(0).toLowerCase() + text.slice(1)) + '</span>';
      var log = $('ofLog'); log.prepend(li); while (log.children.length > 5) log.lastChild.remove();
      a.log.unshift({ t: hhmm(simMin), text: text }); a.log = a.log.slice(0, 4);
      if (sel === AG.indexOf(a)) renderCard();
    }
    var toastEl = null, toastT = null;
    function toast(text, btn, fn) {
      if (toastEl) toastEl.remove(); clearTimeout(toastT);
      toastEl = document.createElement('div'); toastEl.className = 'of-g of-ts'; toastEl.setAttribute('role', 'status');
      toastEl.innerHTML = '<span>' + esc(text) + '</span>' + (btn ? ' <button type="button" style="margin-left:10px;border:0;background:none;padding:0;font:500 14px var(--text);color:var(--clay);cursor:pointer;text-decoration:underline;text-underline-offset:3px">' + esc(btn) + '</button>' : '');
      if (btn) toastEl.querySelector('button').onclick = function () { fn(); toastEl.remove(); toastEl = null; };
      st.appendChild(toastEl);
      toastT = setTimeout(function () { if (toastEl) { toastEl.remove(); toastEl = null; } }, btn ? 6500 : 3600);
    }
    function setState(a, s) { a.state = s; a.needT = 0; var c = COL[s]; a.p.ring.material.color.setHex(c); a.p.glow.material.color.setHex(c); counts(); }
    function counts() { var n = { work: 0, need: 0, idle: 0 }; AG.forEach(function (a) { n[a.walk ? 'work' : a.state]++; }); $('ofNW').textContent = n.work; $('ofNN').textContent = n.need; $('ofNI').textContent = n.idle; }
    function advance(a) {
      var txt = a.steps[a.step];
      a.lines.push(a.job ? '> ' + txt.replace('Waiting for your tap: ', 'ask first: ').toLowerCase() : (LINES[a.id][a.step] || txt)); if (!a.job && a.step === a.steps.length - 1) a.lines.push(LINES[a.id][3] || '');
      if (a.wait === a.step) {
        setState(a, 'need'); card(a.id, txt.replace('Waiting for your tap: ', ''), 2); feed(a, txt.replace('Waiting for your tap: ', 'Needs you: '), 'need'); drawBoard();
        var i = AG.indexOf(a);
        if (visible && sel !== i && (a.job || !nudged[a.id])) { nudged[a.id] = true; toast(a.name + ' needs your tap before anything goes out.', 'Review', function () { pick(i); }); }
        return;
      }
      setState(a, 'work'); card(a.id, txt, 1); feed(a, txt, 'work'); drawBoard();
      if (a.id === 'buddy' && a.step === 2) packet(a, AG[1]);
    }
    function finish(a, text) {
      feed(a, text, 'done'); settle(a.id); drawBoard();
      a.step = 0; a.lines.push('✓ ' + text.toLowerCase());
      var wasJob = a.job; a.job = null; a.steps = a.base.steps; a.wait = a.base.wait; a.done = a.base.done;
      setState(a, 'idle'); if (a.trigger) a.t = 1e9; else { a.t = 3 + Math.random() * 3; a.restart = true; }
      if (wasJob) { busy[wasJob.k] = false; jobBtn(wasJob.k, false); if (visible && !wasJob.wait) toast(a.name + ': ' + text.charAt(0).toLowerCase() + text.slice(1) + '.'); }
      if (a.id === 'sales' || a.id === 'finance') walkTo(a);
      if (sel === AG.indexOf(a)) renderCard();
    }
    function approve(i) {
      var a = AG[i]; if (a.state !== 'need') return; setState(a, 'work'); a.lines.push('approved by you · sending');
      finish(a, a.done || 'Sent, approved by you');
      approvals++;
      $('ofSc').innerHTML = 'You approved <b>' + approvals + '</b> ' + (approvals === 1 ? 'job' : 'jobs') + '. Each one went out only after your tap.';
      $('ofCta').hidden = false;
      toast('Sent. That is how every Eigi works: it waits for you on anything in your name.');
    }
    var packets = [];
    function packet(from, to, job) {
      var m = new T.Mesh(new T.BoxGeometry(0.26, 0.04, 0.18), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf2b544, emissiveIntensity: 0.7, roughness: 0.4 }));
      m.castShadow = true; scene.add(m);
      var a = from.p.g.position.clone().setY(1.4), b = to.p.g.position.clone().setY(1.4), mid = a.clone().lerp(b, 0.5).setY(3.4);
      packets.push({ m: m, a: a, b: b, c: mid, t: 0, to: to, job: job });
    }
    function walkTo(a) {
      var path = [a.home.clone().add(new T.Vector3(0, 0, 1.1)), new T.Vector3(-9.6, 0, a.home.z + 1.1), BOARD_POS.clone().add(new T.Vector3(1.1, 0, 0)), new T.Vector3(-9.6, 0, a.home.z + 1.1), a.home.clone().add(new T.Vector3(0, 0, 1.1)), a.home.clone()];
      a.walk = { path: path, i: 0, standT: 0, pause: 0 }; counts();
    }

    /* jobs the visitor hands over: Buddy takes it at the front desk and throws it to the right desk */
    var busy = {};
    function jobBtn(k, on) { var i = JOBS.map(function (j) { return j.k; }).indexOf(k), b = $('ofJr').children[i]; if (b) b.disabled = on; }
    function assign(ji) {
      var j = JOBS[ji], to = AG.filter(function (a) { return a.id === j.to; })[0], ti = AG.indexOf(to);
      lastTouch = performance.now();
      if (to.state === 'need') { toast(to.name + ' is waiting for your tap first.', 'Review', function () { pick(ti); }); return; }
      if (to.walk || to.job) { toast(to.name + ' is finishing something. Try again in a moment.'); return; }
      busy[j.k] = true; jobBtn(j.k, true);
      var bud = AG[0]; feed(bud, 'Took “' + j.label + '” and passed it to ' + to.name, 'work');
      bud.lines.push('> new job: ' + j.label.toLowerCase()); bud.lines.push('handoff → ' + to.name.toLowerCase());
      to.t = 1e9; packet(bud, to, j);
      toast('Buddy took it. Watch it fly to ' + to.name + '.');
      if (sel == null) { camGoal = { p: new T.Vector3().fromArray(VIEWS.Overview[0]), t: new T.Vector3().fromArray(VIEWS.Overview[1]) }; }
    }
    $('ofJr').addEventListener('click', function (e) { var b = e.target.closest('[data-j]'); if (b && !b.disabled) assign(+b.dataset.j); });

    function update(dt, t) {
      clockT += dt; if (clockT > 5) { clockT = 0; simMin++; $('ofClk').textContent = hhmm(simMin); }
      AG.forEach(function (a, i) {
        if (!a.walk && a.state !== 'need') {
          a.t -= dt;
          if (a.t <= 0) {
            if (a.restart) { a.restart = false; a.step = 0; advance(a); a.t = 4 + Math.random() * 2; }
            else if (a.state === 'idle' && a.trigger) { a.t = 1e9; }
            else if (a.step < a.steps.length - 1) { a.step++; advance(a); a.t = a.wait === a.step ? 0 : (a.job ? 3.2 : 4.5) + Math.random() * 1.5; }
            else finish(a, a.steps[a.step]);
            if (sel === i) renderCard();
          }
        }
        if (a.state === 'need') a.needT += dt;
        var mode = a.walk ? 'walk' : (a.id === 'phone' && a.state === 'work' && a.step === 0) || (a.id === 'buddy' && a.step === 0) ? 'phone' : a.state === 'work' ? 'type' : 'rest';
        if (a.walk) {
          var W = a.walk;
          if (W.standT < 1) { W.standT += dt * 2; a.p.sit = Math.max(0, 1 - W.standT); }
          else if (W.pause > 0) { W.pause -= dt; mode = 'rest'; }
          else {
            var tgt = W.path[W.i], pos = a.p.g.position, dx = tgt.x - pos.x, dz = tgt.z - pos.z, dist = Math.hypot(dx, dz);
            if (dist < 0.05) {
              W.i++;
              if (W.i === 3) { W.pause = 1.8; a.p.g.rotation.y = Math.PI / 2; mode = 'rest'; }
              if (W.i >= W.path.length) { a.walk = null; a.p.g.rotation.y = a.face; a.p.sit = 1; counts(); if (sel === i) renderCard(); }
            } else {
              var sp = Math.min(dist, dt * 1.6); pos.x += dx / dist * sp; pos.z += dz / dist * sp;
              var want = Math.atan2(-dx, -dz), cur = a.p.g.rotation.y, diff = Math.atan2(Math.sin(want - cur), Math.cos(want - cur)); a.p.g.rotation.y = cur + diff * Math.min(1, dt * 8);
              if (W.i === W.path.length - 1) a.p.sit = Math.min(1, a.p.sit + dt * 1.5);
            }
          }
        } else a.p.sit = Math.min(1, a.p.sit + dt * 2);
        pose(a.p, t, a.walk && a.p.sit < 0.98 ? 'walk' : mode);
        if (a.state === 'need') { var s = 1 + Math.sin(t * 5) * 0.15; a.p.ring.scale.set(s, s, s); } else a.p.ring.scale.set(1, 1, 1);
      });
      pose(sherpa, t, 'rest'); sherpa.arms[0].s.rotation.x = 0.9 + Math.sin(t * 1.4) * 0.25; sherpa.head.rotation.y = Math.sin(t * 0.5) * 0.3;
      pose(guest, t, 'rest'); guest.head.rotation.x = 0.05 + Math.max(0, Math.sin(t * 0.8)) * 0.12;
      for (var k = packets.length - 1; k >= 0; k--) {
        var P = packets[k]; P.t += dt * 0.55; var u = Math.min(1, P.t), iu = 1 - u;
        P.m.position.set(iu * iu * P.a.x + 2 * iu * u * P.c.x + u * u * P.b.x, iu * iu * P.a.y + 2 * iu * u * P.c.y + u * u * P.b.y, iu * iu * P.a.z + 2 * iu * u * P.c.z + u * u * P.b.z);
        P.m.rotation.y += dt * 3;
        if (u >= 1) {
          scene.remove(P.m); packets.splice(k, 1); var to = P.to, j = P.job;
          if (j) { to.job = j; to.steps = j.steps; to.wait = j.wait; to.done = j.done; to.restart = false; to.walk = null; }
          to.step = 0; to.lines.push(j ? '← job from buddy' : '← lead from buddy');
          setState(to, 'work'); card(to.id, to.steps[0], 1); feed(to, j ? to.steps[0] : 'Picked up the lead from Buddy', 'work'); drawBoard(); to.t = j ? 3 : 4;
          if (sel === AG.indexOf(to)) renderCard();
        }
      }
      tickAcc += dt; if (tickAcc > 0.25) { tickAcc = 0; AG.forEach(function (a) { if (a.state === 'work' && Math.random() < 0.18 && a.lines.length) a.lines.push('· ' + ['ok', 'checked', 'saved', 'logged', 'matched'][Math.floor(Math.random() * 5)]); drawScreen(a); }); leds.forEach(function (l, i) { l.material.color.setHex(Math.random() < 0.2 ? 0x1b1b1b : (i % 7 === 3 ? 0xf2b544 : 0x2f9e6e)); }); if (Math.floor(t) % 3 === 0) drawWB(t); }
    }
    var tickAcc = 0;

    /* camera: views, a slow drift when nobody is touching it, zoom buttons */
    var VIEWS = { Overview: [[17, 15, 17], [-1, 0, -1]], Desks: [[3, 6.5, 6.5], [-3.5, 0.8, -1.5]], 'Meeting room': [[13.5, 5.5, 1.5], [8.6, 1, -6]], 'Front desk': [[-4, 4.2, 12.5], [-9.2, 1, 6.4]], Board: [[-6.5, 3.6, -1.5], [-12.6, 1.6, -3.2]] };
    var OV_WIDE = VIEWS.Overview, OV_TALL = [[15, 27, 27], [-1.6, 0, 0]];
    var camGoal = null, view = 'Overview', lastTouch = 0;
    var vw = $('ofVw');
    Object.keys(VIEWS).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.setAttribute('aria-pressed', k === 'Overview'); b.onclick = function () { go(k); }; vw.appendChild(b); });
    function marks() { [].forEach.call(vw.children, function (b) { b.setAttribute('aria-pressed', sel == null && b.textContent === view); }); }
    function go(k) { view = k; lastTouch = performance.now(); closeCard(); camGoal = { p: new T.Vector3().fromArray(VIEWS[k][0]), t: new T.Vector3().fromArray(VIEWS[k][1]) }; marks(); }
    camera.position.fromArray(VIEWS.Overview[0]); controls.target.fromArray(VIEWS.Overview[1]);
    controls.addEventListener('start', function () { camGoal = null; lastTouch = performance.now(); });
    function zoom(f) { lastTouch = performance.now(); var tg = controls.target.clone(), off = camera.position.clone().sub(tg), d = Math.max(controls.minDistance, Math.min(controls.maxDistance, off.length() * f)); camGoal = { p: tg.clone().add(off.setLength(d)), t: tg }; }
    $('ofZi').onclick = function () { zoom(0.75); }; $('ofZo').onclick = function () { zoom(1.33); };

    /* name tags over each head */
    var tagsEl = $('ofTags');
    var tags = AG.map(function (a, i) { var el = document.createElement('div'); el.className = 'of-tag'; el.innerHTML = '<button type="button"><i class="of-d"></i><span></span></button><em hidden></em>'; el.querySelector('button').onclick = function () { pick(i); }; tagsEl.appendChild(el); return el; });
    var sTag = document.createElement('div'); sTag.className = 'of-tag sh'; sTag.innerHTML = '<button type="button" tabindex="-1" aria-hidden="true"><i class="of-d" style="background:var(--ink)"></i>Sanket, Sherpa</button>'; tagsEl.appendChild(sTag);
    var v3 = new T.Vector3(), SW = 1, SH = 1;
    function place(el, x, y) { el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-100%)'; }
    function placeTags() {
      AG.forEach(function (a, i) {
        var el = tags[i]; v3.copy(a.p.g.position); v3.y = a.p.hip.position.y + 1.55; v3.project(camera);
        var vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05; el.style.display = vis ? '' : 'none'; if (!vis) return;
        place(el, (v3.x + 1) / 2 * SW, (1 - v3.y) / 2 * SH);
        var s = a.walk ? 'work' : a.state, key = s + a.step + a.name + (sel != null && sel !== i);
        if (el._k === key) return; el._k = key;
        el.querySelector('i').className = 'of-d ' + s;
        el.querySelector('span').textContent = a.name;
        el.querySelector('button').setAttribute('aria-label', a.name + ', ' + (s === 'need' ? 'needs you' : s === 'work' ? 'working' : 'idle'));
        var em = el.querySelector('em'); em.hidden = s !== 'need'; if (s === 'need') em.textContent = a.steps[a.step].replace('Waiting for your tap: ', 'Needs you: ');
        el.classList.toggle('dim', sel != null && sel !== i);
      });
      v3.set(sherpa.g.position.x, 2.0, sherpa.g.position.z).project(camera); sTag.style.display = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 ? '' : 'none'; place(sTag, (v3.x + 1) / 2 * SW, (1 - v3.y) / 2 * SH);
    }

    /* the agent card */
    var cd = $('ofCd');
    function pick(i) { sel = i; lastTouch = performance.now(); cd.hidden = false; renderCard(); var a = AG[i]; camGoal = { p: a.p.g.position.clone().add(new T.Vector3(3.2, 3.4, 4.6)), t: a.p.g.position.clone().setY(1) }; marks(); tags.forEach(function (t) { t._k = null; }); }
    function closeCard() { sel = null; cd.hidden = true; marks(); tags.forEach(function (t) { t._k = null; }); }
    function renderCard() {
      if (sel == null) return; var a = AG[sel], s = a.walk ? 'work' : a.state;
      $('ofAv').style.background = TINT[a.id]; $('ofAv').textContent = a.name.charAt(0);
      $('ofNm').textContent = a.name; $('ofRl').textContent = a.role;
      $('ofSs').innerHTML = '<i class="of-d ' + s + '"></i>' + (a.walk ? 'Moving a card on the board' : s === 'need' ? 'Needs you' : s === 'work' ? 'Working' : 'Idle');
      $('ofTk').textContent = a.walk ? 'Moving its card to Done' : s === 'idle' ? (a.trigger ? 'Waiting for the next lead from Buddy' : 'Between tasks') : a.steps[a.step];
      $('ofBr').style.width = (s === 'idle' ? 0 : ((a.step + 1) / a.steps.length * 100)) + '%';
      $('ofTl').innerHTML = a.tools.map(function (t) { return '<span>' + t + '</span>'; }).join('');
      $('ofLg').innerHTML = a.log.map(function (l) { return '<li><time>' + l.t + '</time><span>' + esc(l.text) + '</span></li>'; }).join('') || '<li><time>' + hhmm(simMin) + '</time><span>Nothing yet today</span></li>';
      var ac = $('ofAc');
      if (s === 'need') { if (!ac.querySelector('button')) { ac.innerHTML = '<button type="button">Approve and send</button>'; ac.querySelector('button').onclick = function () { approve(sel); }; } }
      else ac.innerHTML = '<p class="of-q">Anything in your name waits here for your tap.</p>';
    }
    $('ofCx').onclick = closeCard;
    cd.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCard(); });

    var ray = new T.Raycaster(), mouse = new T.Vector2(), downAt = null;
    canvas.addEventListener('pointerdown', function (e) { downAt = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', function (e) {
      if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
      var r = canvas.getBoundingClientRect();
      mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mouse, camera);
      var hit = ray.intersectObjects(AG.map(function (a) { return a.p.g; }), true)[0];
      if (hit && hit.object.userData.agent != null) pick(hit.object.userData.agent);
    });
    function resize() {
      SW = st.clientWidth; SH = st.clientHeight; renderer.setSize(SW, SH, false); camera.aspect = SW / SH; camera.updateProjectionMatrix();
      VIEWS.Overview = SW / SH < 1.1 ? OV_TALL : OV_WIDE;
      if (!started2) { camera.position.fromArray(VIEWS.Overview[0]); controls.target.fromArray(VIEWS.Overview[1]); }
      needsFrame = true;
    }
    var started2 = false, needsFrame = true;
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(st); else addEventListener('resize', resize);
    resize(); started2 = true;

    AG.forEach(function (a) { setState(a, a.state); a.lines = [LINES[a.id][0]]; drawScreen(a); });
    drawBoard(); drawWB(0); counts();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawBoard(); drawWB(0); drawSign(); AG.forEach(drawScreen); });
    feed(AG[3], 'Started the day: confirming tomorrow’s bookings', 'work');

    var clock = new T.Clock(), tLive = 0, on = false, raf = 0;
    function frame() {
      raf = 0; if (!on) return; raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      var dt = Math.min(0.05, clock.getDelta()); if (reduce) dt *= 0.5; tLive += dt;
      update(dt, tLive);
      if (camGoal) { var k = Math.min(1, dt * 2.6); camera.position.lerp(camGoal.p, k); controls.target.lerp(camGoal.t, k); if (camera.position.distanceTo(camGoal.p) < 0.05) camGoal = null; }
      controls.autoRotate = !reduce && !camGoal && sel == null && view === 'Overview' && performance.now() - lastTouch > 6000;
      controls.update(); cutaway();
      renderer.render(scene, camera);
      placeTags();
    }
    renderer.render(scene, camera);
    st.classList.add('on');
    [].forEach.call($('ofJr').children, function (b) { b.disabled = false; });
    return { active: function (v) { on = v; if (v && !raf) { clock.getDelta(); raf = requestAnimationFrame(frame); } } };
  }
})();
}
