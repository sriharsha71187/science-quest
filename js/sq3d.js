/* Science Quest — the 3D layer.
 * Uses window.THREE (js/vendor/three.min.js, built by tools/build-three.sh).
 * Every 3D view has a 2D fallback: when WebGL is missing, Sq3D.ok() is false
 * and labs fall back to their original SVG/canvas simulation.
 *
 *   Sq3D.ok()                 is real 3D available here?
 *   Sq3D.view(box, opts)      a renderer + scene + camera that fills `box`,
 *                             resizes with it, pauses when off screen or the
 *                             tab is hidden, and is disposed by view.stop()
 *   Sq3D.earthTexture()       a hand-painted Earth map (no image files)
 *   Sq3D.glow(color, size)    a soft additive sprite for suns and bulbs
 *   Sq3D.stars(n, r)          a star field
 */
window.Sq3D = (function () {
  let okCache = null;
  function ok() {
    if (okCache !== null) return okCache;
    try {
      const c = document.createElement("canvas");
      okCache = !!(window.THREE && window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { okCache = false; }
    return okCache;
  }
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // seeded random so painted textures look the same every visit
  function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function view(box, opts) {
    opts = opts || {};
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: !!opts.alpha, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure || 1.05;
    const cv = renderer.domElement;
    cv.className = "gl";
    if (opts.label) { cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opts.label); }
    box.prepend(cv);
    const scene = new T.Scene();
    if (opts.bg) scene.background = new T.Color(opts.bg);
    const camera = new T.PerspectiveCamera(opts.fov || 40, 1, 0.1, 200);
    let W = 1, H = 1, raf = 0, running = false, visible = true, last = performance.now(), dead = false;
    const v = { T, renderer, scene, camera, canvas: cv, frame: null, w: () => W, h: () => H, reduced: reduced(), afterResize: null };
    function resize() {
      const r = box.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      renderer.setSize(W, H, false);
      camera.aspect = W / H; camera.updateProjectionMatrix();
      if (v.afterResize) v.afterResize(W, H);
      draw(0);
    }
    function draw(dt) { if (dead) return; if (v.frame) v.frame(dt, performance.now() / 1000); renderer.render(scene, camera); if (v.after) v.after(); }
    function loop(t) {
      if (!running) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      draw(dt);
      raf = requestAnimationFrame(loop);
    }
    function sync() {
      const want = visible && !document.hidden && !dead;
      if (want && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
      if (!want && running) { running = false; cancelAnimationFrame(raf); }
    }
    const ro = new ResizeObserver(resize); ro.observe(box);
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; sync(); }); io.observe(box);
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    v.start = () => { resize(); sync(); };
    v.draw = () => draw(0);
    v.stop = () => {
      dead = true; running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        ms.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); });
      });
      renderer.dispose(); cv.remove();
    };
    return v;
  }

  // ----------------------------------------------------------- painted maps
  function earthCanvas() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
    const g = c.getContext("2d"), r = rng(7);
    const sea = g.createLinearGradient(0, 0, 0, 512);
    sea.addColorStop(0, "#1d5fae"); sea.addColorStop(0.5, "#2f86e6"); sea.addColorStop(1, "#1d5fae");
    g.fillStyle = sea; g.fillRect(0, 0, 1024, 512);
    // continents: clusters of soft blobs, green with sandy and dark-green patches
    const lands = [[180, 170, 120], [250, 330, 80], [520, 160, 110], [560, 300, 90], [760, 180, 130], [850, 360, 60], [380, 90, 50]];
    for (const [cx, cy, s] of lands) {
      for (let i = 0; i < 26; i++) {
        const x = cx + (r() - 0.5) * s * 1.6, y = cy + (r() - 0.5) * s, rad = s * (0.18 + r() * 0.3);
        g.fillStyle = r() < 0.2 ? "#c9b26a" : r() < 0.5 ? "#3f9a3a" : "#58b24a";
        g.beginPath(); g.ellipse(x, y, rad * 1.3, rad, r() * 3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(x + 1024, y, rad * 1.3, rad, 0, 0, Math.PI * 2); g.fill(); // wrap seam
        g.beginPath(); g.ellipse(x - 1024, y, rad * 1.3, rad, 0, 0, Math.PI * 2); g.fill();
      }
    }
    // ice caps
    g.fillStyle = "#f4f8ff";
    g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
    for (let x = 0; x < 1024; x += 24) { g.beginPath(); g.arc(x, 26, 10 + r() * 14, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x, 486, 10 + r() * 14, 0, Math.PI * 2); g.fill(); }
    return c;
  }
  function earthTexture() {
    const T = window.THREE;
    const t = new T.CanvasTexture(earthCanvas());
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  function cloudTexture() {
    const T = window.THREE, c = document.createElement("canvas"); c.width = 512; c.height = 256;
    const g = c.getContext("2d"), r = rng(31);
    for (let i = 0; i < 120; i++) {
      const x = r() * 512, y = 30 + r() * 196, s = 6 + r() * 22;
      g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`;
      g.beginPath(); g.ellipse(x, y, s * 2, s * 0.7, 0, 0, Math.PI * 2); g.fill();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function moonTexture() {
    const T = window.THREE, c = document.createElement("canvas"); c.width = 512; c.height = 256;
    const g = c.getContext("2d"), r = rng(11);
    g.fillStyle = "#d9d6cf"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(120,118,112,.35)"; g.beginPath(); g.ellipse(r() * 512, 40 + r() * 176, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 120; i++) { const x = r() * 512, y = r() * 256, s = 1 + r() * 7; g.strokeStyle = "rgba(90,88,84,.4)"; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function glow(color, size) {
    const T = window.THREE, c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const tex = new T.CanvasTexture(c);
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color: new T.Color(color), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
    s.scale.set(size, size, 1);
    return s;
  }
  function stars(n, rad) {
    const T = window.THREE, r = rng(99), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      pos[i * 3] = rad * s * Math.cos(th); pos[i * 3 + 1] = rad * u; pos[i * 3 + 2] = rad * s * Math.sin(th);
    }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    return new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.08, sizeAttenuation: true, transparent: true, opacity: 0.85 }));
  }
  // a sphere planet with flat-ish toy shading
  function planet(radius, map, opts) {
    const T = window.THREE; opts = opts || {};
    return new T.Mesh(new T.SphereGeometry(radius, 64, 32), new T.MeshStandardMaterial({ map, roughness: opts.rough != null ? opts.rough : 0.85, metalness: 0, color: opts.color || 0xffffff }));
  }

  // drag-to-turn helper: calls onTurn(dxDegrees, dyDegrees) while dragging; returns cleanup
  function dragTurn(elm, onTurn, opts) {
    opts = opts || {};
    let down = false, lx = 0, ly = 0, moved = 0;
    const k = opts.k || 0.45;
    const pd = (e) => { down = true; moved = 0; lx = e.clientX; ly = e.clientY; elm.setPointerCapture(e.pointerId); elm.classList.add("grabbing"); };
    const pm = (e) => { if (!down) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy); onTurn(dx * k, dy * k, e); };
    const pu = (e) => { if (!down) return; down = false; elm.classList.remove("grabbing"); if (opts.onEnd) opts.onEnd(moved, e); };
    elm.addEventListener("pointerdown", pd); elm.addEventListener("pointermove", pm);
    elm.addEventListener("pointerup", pu); elm.addEventListener("pointercancel", pu);
    return () => { elm.removeEventListener("pointerdown", pd); elm.removeEventListener("pointermove", pm); elm.removeEventListener("pointerup", pu); elm.removeEventListener("pointercancel", pu); };
  }

  // ------------------------------------------------------------- dioramas
  /* A lab scene on a little table: soft daylight with shadows, a camera he can
   * turn a little by dragging (so it feels like a real model), helpers to build
   * toy-like shapes, and HTML labels that follow 3D objects.
   *   const d = Sq3D.stage(box, { label, bg, target:[x,y,z], dist, yaw, pitch, fov, turn })
   *   d.box(w,h,d,color) d.sph(r,color) d.cyl(rTop,rBot,h,color) d.cone(r,h,color)
   *   d.put(parent, mesh, x,y,z)   d.tag(obj, text, dy) → label element
   */
  function stage(box, o) {
    o = o || {};
    const v = view(box, { fov: o.fov || 35, bg: o.bg != null ? o.bg : 0xeaf6ff, label: o.label });
    const T = v.T, R = v.renderer;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    v.hemi = new T.HemisphereLight(0xf2f8ff, 0x8a9a7a, o.hemi != null ? o.hemi : 1.25); v.scene.add(v.hemi);
    const sun = (v.sun = new T.DirectionalLight(0xfff3dc, o.sunI != null ? o.sunI : 2.1));
    sun.position.set(-4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera, ext = o.shadow || 9; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 0.5; sc.far = 40;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    v.scene.add(sun); v.scene.add(sun.target);
    // camera on an orbit around a target point
    const tgt = new T.Vector3().fromArray(o.target || [0, 1, 0]);
    let dist = o.dist || 10, yaw = o.yaw || 0, pitch = o.pitch != null ? o.pitch : 0.32;
    const yaw0 = yaw, turn = o.turn != null ? o.turn : 0.5;
    function place() {
      v.camera.position.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, tgt.z + Math.cos(yaw) * Math.cos(pitch) * dist);
      v.camera.lookAt(tgt);
    }
    v.look = (t, d) => { if (t) tgt.fromArray(t); if (d) dist = d; place(); };
    place();
    v.stopDrag = turn ? dragTurn(box, (dx, dy) => {
      yaw = Math.max(yaw0 - turn, Math.min(yaw0 + turn, yaw - dx * 0.008));
      pitch = Math.max(0.05, Math.min(1.1, pitch + dy * 0.006)); place(); v.draw();
    }, { k: 1 }) : () => {};
    const baseStop = v.stop; v.stop = () => { v.stopDrag(); box.removeEventListener("pointerdown", tapDown); box.removeEventListener("pointerup", tapUp); baseStop(); };
    // taps (a press that barely moved) can pick 3D objects: v.onTap((hit, e) => ...)
    const taps = [], ray = new T.Raycaster(), ptr = new T.Vector2(); let tx = 0, ty = 0;
    const tapDown = (e) => { tx = e.clientX; ty = e.clientY; };
    const tapUp = (e) => {
      if (Math.abs(e.clientX - tx) + Math.abs(e.clientY - ty) > 8 || !taps.length) return;
      const rc = v.canvas.getBoundingClientRect();
      ptr.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ptr, v.camera);
      for (const t of taps) { const hits = ray.intersectObjects(t.list(), true); t.cb(hits[0] || null, e); }
    };
    box.addEventListener("pointerdown", tapDown); box.addEventListener("pointerup", tapUp);
    v.onTap = (list, cb) => taps.push({ list: typeof list === "function" ? list : () => list, cb });
    // which of `roots` contains this hit object?
    v.owner = (hit, roots) => { let o = hit && hit.object; while (o) { if (roots.includes(o)) return o; o = o.parent; } return null; };
    // narrow screens: step back so the whole scene fits
    v.afterResize = (W, H) => { const a = W / H, fit = o.fit || 1.6; const k = a < fit ? fit / Math.max(0.6, a) : 1; dist = (o.dist || 10) * k; place(); };
    // builders
    const mats = {};
    v.mat = (c, x) => { if (!x) { if (!mats[c]) mats[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.7 }); return mats[c]; } return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, x)); };
    const mk = (geo, c, x) => { const m = new T.Mesh(geo, c && c.isMaterial ? c : v.mat(c, x)); m.castShadow = true; m.receiveShadow = true; return m; };
    v.mesh = mk;
    v.box = (w, h, d, c, x) => mk(new T.BoxGeometry(w, h, d), c, x);
    v.sph = (r, c, x, seg) => mk(new T.SphereGeometry(r, seg || 24, Math.max(8, (seg || 24) >> 1)), c, x);
    v.cyl = (a, b, h, c, x, seg) => mk(new T.CylinderGeometry(a, b, h, seg || 24), c, x);
    v.cone = (r, h, c, x, seg) => mk(new T.ConeGeometry(r, h, seg || 20), c, x);
    v.group = (parent) => { const g = new T.Group(); (parent || v.scene).add(g); return g; };
    v.put = (parent, m, x, y, z) => { m.position.set(x || 0, y || 0, z || 0); (parent || v.scene).add(m); return m; };
    v.ground = (w, d, c) => { const g = mk(new T.BoxGeometry(w, 0.3, d), c || 0xdfe8d0); g.position.y = -0.15; g.castShadow = false; v.scene.add(g); return g; };
    // labels that follow objects
    const tags = [];
    const tw = document.createElement("div"); tw.className = "gl-tags"; box.append(tw);
    const wp = new T.Vector3();
    v.tag = (obj, text, dy, cls) => {
      const e = document.createElement("span"); e.className = "gl-tag" + (cls ? " " + cls : ""); e.textContent = text; tw.append(e);
      const t = { obj, e, dy: dy || 0 }; tags.push(t); return e;
    };
    v.after = () => {
      const W = v.w(), H = v.h();
      for (const t of tags) {
        if (!t.obj.parent || !t.obj.visible || t.e.hidden) { t.e.style.opacity = 0; continue; }
        t.obj.getWorldPosition(wp); wp.y += t.dy; wp.project(v.camera);
        t.e.style.opacity = "";
        t.e.style.transform = `translate(${((wp.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-wp.y * 0.5 + 0.5) * H).toFixed(1)}px) translate(-50%, -100%)`;
      }
    };
    return v;
  }
  // a rounded "rock" or blob, jiggled so it looks hand-made
  function lumpy(r, seed, amt) {
    const T = window.THREE, g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position, rr = rng(seed || 3), off = {};
    for (let i = 0; i < p.count; i++) {
      const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      if (!off[k]) off[k] = 1 + (rr() - 0.5) * (amt || 0.25);
      p.setXYZ(i, p.getX(i) * off[k], p.getY(i) * off[k], p.getZ(i) * off[k]);
    }
    g.computeVertexNormals(); return g;
  }
  // Replace a lab's mount with a 3D one; the 2D original stays as the fallback.
  function upgrade(id, mount3d) {
    const L = (window.LABS || []).find((l) => l.id === id);
    if (!L) return;
    L.mount2d = L.mount;
    L.mount = function (root, api) {
      if (ok()) {
        try { return mount3d(root, api); } catch (e) { console.error(e); root.innerHTML = ""; }
      }
      return L.mount2d(root, api);
    };
  }

  return { ok, view, stage, lumpy, upgrade, earthTexture, cloudTexture, moonTexture, glow, stars, planet, dragTurn, rng, reduced };
})();
