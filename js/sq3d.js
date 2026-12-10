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

  return { ok, view, earthTexture, cloudTexture, moonTexture, glow, stars, planet, dragTurn, rng, reduced };
})();
