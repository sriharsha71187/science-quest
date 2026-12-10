/* Science Quest — 3D versions of the space and matter labs.
 * These three ideas are about objects in space, so a real lit 3D model shows
 * them better than a flat drawing:
 *   daynight   a spinning Earth lit by the Sun, with "you" standing on it
 *   moon       the Moon orbiting Earth, plus a live view of it from Earth
 *   particles  a glass box of particles you can turn around
 * Each keeps the lab's wording, mission and finish rule. Without WebGL the
 * original 2D simulation runs instead (kept as mount2d).
 */
(function () {
  const { el, anim } = window.Lab;
  function upgrade(id, mount3d) {
    const L = window.LABS.find((l) => l.id === id);
    if (!L) return;
    L.mount2d = L.mount;
    L.mount = function (root, api) {
      if (window.Sq3D && window.Sq3D.ok()) {
        try { return mount3d(root, api); } catch (e) { console.error(e); root.innerHTML = ""; }
      }
      return L.mount2d(root, api);
    };
  }
  const D2R = Math.PI / 180;

  // ------------------------------------------------------------ Day & Night
  upgrade("daynight", function (root, api) {
    const S = window.Sq3D;
    let ang = 0, total = 0, done = false;
    const stage = el("div", { cls: "lab-stage dn" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="dn-grid">
      <div class="gl-box space" tabindex="0" role="slider" aria-label="Spin the Earth" aria-valuemin="0" aria-valuemax="24"><span class="gl-cap">Sunlight comes from this side</span></div>
      <div class="dn-sky"><svg viewBox="0 0 220 160" class="lab-svg" aria-hidden="true"><rect class="sky" width="220" height="160" rx="14"/><g class="sunsky"><circle r="14" fill="#ffc928" stroke="#c98a00" stroke-width="2"/></g><text class="stars" x="20" y="30" font-size="14" fill="#fff">✦  ·  ✧   ·   ✦  ·</text><rect y="120" width="220" height="40" fill="#6cc24a"/><g transform="translate(110 120)"><rect x="-3" y="-34" width="6" height="34" fill="#8a5a2b"/><circle cy="-40" r="14" fill="#2f9a46"/></g><path class="shadow" fill="rgb(19 33 58 / .35)"/></svg>
        <p class="dn-time"><b>Noon</b></p><p class="lab-hint">Your sky right now</p></div></div>`;
    root.append(stage, ctl);
    const box = stage.querySelector(".gl-box"), sky = stage.querySelector(".sky"), ss = stage.querySelector(".sunsky"), sh = stage.querySelector(".shadow"), st = stage.querySelector(".stars"), tm = stage.querySelector(".dn-time b");

    const v = S.view(box, { fov: 32, bg: 0x0d1630, label: "Earth spinning in sunlight" });
    api.track(v.stop);
    const T = v.T, { scene, camera } = v;
    camera.position.set(1.4, 1.3, 6.2); camera.lookAt(-0.35, 0, 0);
    scene.add(new T.AmbientLight(0x6070a0, 0.18));
    const sun = new T.DirectionalLight(0xfff4e0, 3.2); sun.position.set(-10, 0, 0); scene.add(sun);
    scene.add(S.stars(500, 40));
    const sunBall = new T.Mesh(new T.SphereGeometry(1.2, 32, 16), new T.MeshBasicMaterial({ color: 0xffd34d }));
    sunBall.position.set(-6.2, 0.4, -1.5); scene.add(sunBall);
    const halo = S.glow(0xffb02e, 6); halo.position.copy(sunBall.position); scene.add(halo);

    const earth = new T.Group(); scene.add(earth);
    const globe = S.planet(1.25, S.earthTexture()); earth.add(globe);
    const clouds = new T.Mesh(new T.SphereGeometry(1.29, 48, 24), new T.MeshStandardMaterial({ map: S.cloudTexture(), transparent: true, opacity: 0.55, depthWrite: false, roughness: 1 }));
    earth.add(clouds);
    // the axis rod, poking out of both poles
    const axis = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 3.4, 8), new T.MeshBasicMaterial({ color: 0xc8d3ea }));
    scene.add(axis);
    // "you": a little yellow person-pin at about 35 degrees north
    const lat = 35 * D2R, pin = new T.Group();
    const dir = new T.Vector3(-Math.cos(lat), Math.sin(lat), 0); // starts facing the Sun (noon)
    pin.position.copy(dir.clone().multiplyScalar(1.25));
    pin.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    const pinMat = new T.MeshStandardMaterial({ color: 0xffc928, emissive: 0x8a5a00, emissiveIntensity: 0.6, roughness: 0.4 });
    const body = new T.Mesh(new T.ConeGeometry(0.09, 0.26, 12), pinMat); body.position.y = 0.13; pin.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.07, 12, 8), pinMat); head.position.y = 0.31; pin.add(head);
    const youGlow = S.glow(0xffd34d, 0.7); youGlow.position.y = 0.25; pin.add(youGlow);
    earth.add(pin);
    const tag = el("span", { cls: "gl-tag" }, "You"); box.append(tag);

    function hourOf(a) { return ((a / 360) * 24 + 12) % 24; } // ang 0 = facing the Sun = noon
    function render() {
      earth.rotation.y = ang * D2R; // positive = eastward spin
      const h = hourOf(ang), day = h > 6 && h < 18;
      const label = h < 5 || h >= 21 ? "Night 🌙" : h < 7 ? "Sunrise 🌅" : h < 11 ? "Morning" : h < 13 ? "Noon ☀️" : h < 17 ? "Afternoon" : h < 19 ? "Sunset 🌇" : "Evening";
      tm.textContent = label;
      box.setAttribute("aria-valuenow", Math.round(h)); box.setAttribute("aria-valuetext", label);
      sky.setAttribute("fill", day ? (h < 8 || h > 16 ? "#ffb36b" : "#8fd0ff") : "#1b2647");
      st.setAttribute("opacity", day ? 0 : 1);
      const sa = ((h - 6) / 12) * Math.PI;
      const sx = 110 - Math.cos(sa) * 95, sy = 120 - Math.sin(sa) * 100;
      ss.setAttribute("transform", `translate(${sx} ${sy})`); ss.setAttribute("opacity", day ? 1 : 0);
      if (day) { const len = Math.min(100, 34 / Math.max(0.12, Math.tan(Math.max(0.05, Math.sin(sa) * 1.2)))); const d = sx < 110 ? 1 : -1; sh.setAttribute("d", `M107 120 L113 120 L${110 + d * len} 126 L${110 + d * len} 124 Z`); }
      else sh.setAttribute("d", "");
    }
    let lastHour = 12;
    function turn(d) {
      ang = (ang + d + 360) % 360; total += Math.abs(d); render();
      const h = Math.floor(hourOf(ang)); if (h !== lastHour) { lastHour = h; if (h === 6 || h === 18) api.sfx("tick"); }
      if (total >= 360 && !done) { done = true; api.found(); api.coach("One full spin is one whole day: 24 hours! The Sun never moved. Earth did."); }
    }
    const wp = new T.Vector3();
    v.frame = (dt) => { if (!v.reduced) clouds.rotation.y += dt * 0.02; };
    v.after = () => {
      pin.getWorldPosition(wp); const p = wp.project(camera);
      tag.style.transform = `translate(${((p.x * 0.5 + 0.5) * v.w()).toFixed(1)}px, ${((-p.y * 0.5 + 0.5) * v.h()).toFixed(1)}px) translate(-50%, -150%)`;
      pin.getWorldPosition(wp); tag.classList.toggle("away", wp.z < -0.15);
    };
    api.track(S.dragTurn(box, (dx) => turn(dx)));
    box.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowUp") { turn(15); e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { turn(-15); e.preventDefault(); } });
    let spinning = null;
    const b = el("button", { cls: "btn go", type: "button" }, "🔄 Spin one hour");
    b.addEventListener("click", () => {
      if (v.reduced) { turn(15); return; }
      if (spinning) return; let left = 15; // glide one hour instead of jumping
      spinning = anim(api, (dt) => { const d = Math.min(left, dt * 60); left -= d; turn(d); if (left <= 0) { spinning = null; return false; } });
    });
    ctl.append(b, el("p", { cls: "lab-hint" }, "Drag the Earth sideways to spin it, or tap Spin. Watch where “You” are, and your sky."));
    render(); v.start();
  });

  // ------------------------------------------------------------ Moon phases
  upgrade("moon", function (root, api) {
    const S = window.Sq3D;
    const NAMES = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
    let a = 0; const seen = new Set(); let done = false;
    const stage = el("div", { cls: "lab-stage dn" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="moon3d">
      <div class="gl-box space orbit-box"><span class="gl-cap">Sunlight comes from this side</span></div>
      <div class="from-earth"><div class="gl-box space eye-box"></div><p class="dn-time"><b>Full moon</b></p><p class="lab-hint">What you see from Earth</p></div></div>`;
    root.append(stage, ctl);
    const nm = stage.querySelector(".dn-time b");

    // shared scene, two cameras: one high above, one standing on Earth
    const v = S.view(stage.querySelector(".orbit-box"), { fov: 36, bg: 0x0d1630, label: "The Moon going around Earth, seen from above" });
    api.track(v.stop);
    const T = v.T, scene = v.scene, top = v.camera;
    top.position.set(0, 9.5, 6.2); top.lookAt(0, 0, 0.3);
    scene.add(new T.AmbientLight(0x8090c0, 0.06));
    const sun = new T.DirectionalLight(0xfff4e0, 3.4); sun.position.set(-20, 0, 0); scene.add(sun);
    scene.add(S.stars(500, 40));
    const sunBall = new T.Mesh(new T.SphereGeometry(1.1, 32, 16), new T.MeshBasicMaterial({ color: 0xffd34d }));
    sunBall.position.set(-7.6, 0, 0); scene.add(sunBall);
    const halo = S.glow(0xffb02e, 5.5); halo.position.copy(sunBall.position); scene.add(halo);
    const earth = S.planet(0.8, S.earthTexture()); scene.add(earth);
    const R = 3.4;
    const ring = new T.Mesh(new T.TorusGeometry(R, 0.012, 6, 120), new T.MeshBasicMaterial({ color: 0x3d5070 }));
    ring.rotation.x = Math.PI / 2; scene.add(ring);
    const moon = S.planet(0.42, S.moonTexture(), { rough: 0.95 }); scene.add(moon);
    const grab = S.glow(0x9fc3ff, 1.7); grab.material.opacity = 0.35; moon.add(grab);

    // the second view: a camera on Earth looking at the Moon
    const eyeBox = stage.querySelector(".eye-box");
    const v2 = S.view(eyeBox, { fov: 19, bg: 0x0b1228, label: "The Moon as you see it from Earth" });
    api.track(v2.stop);
    // render the same scene from the second renderer
    v2.scene.add(new T.AmbientLight(0x8090c0, 0.35)); // a little earthshine so the dark part still shows
    const sun2 = new T.DirectionalLight(0xfff4e0, 3.4); sun2.position.set(-20, 0, 0); v2.scene.add(sun2);
    const moon2 = S.planet(0.42, S.moonTexture(), { rough: 0.95 }); v2.scene.add(moon2);
    v2.scene.add(S.stars(300, 40));
    const eye = v2.camera;

    function place() {
      // a is the angle on screen (0 = right, 90 = toward you); 180 = between Earth and Sun = new moon
      const x = Math.cos(a * D2R) * R, z = Math.sin(a * D2R) * R;
      moon.position.set(x, 0, z); moon2.position.set(x, 0, z);
      eye.position.set(0, 0, 0); eye.up.set(0, 1, 0); eye.lookAt(x, 0, z);
      const f = (((a - 180) / 360) % 1 + 1) % 1, phase = (1 - f) % 1;
      const idx = Math.round(phase * 8) % 8;
      nm.textContent = NAMES[idx];
      if (!seen.has(idx)) { seen.add(idx); if (seen.size > 1) api.sfx("tick"); }
      if (seen.has(0) && seen.has(4) && seen.size >= 5 && !done) { done = true; api.found(); api.coach("You found new, full and the in-between moons. The Moon didn't change. Your view of its sunny side did!"); }
      v2.draw();
    }
    v.frame = (dt) => { if (!v.reduced) earth.rotation.y += dt * 0.25; };

    // drag the Moon around its orbit in the top view
    const ray = new T.Raycaster(), ptr = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
    let dragging = false;
    function aimAt(e) {
      const rc = v.canvas.getBoundingClientRect();
      ptr.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ptr, top);
      if (ray.ray.intersectPlane(plane, hit)) { a = (Math.atan2(hit.z, hit.x) / D2R + 360) % 360; s.value = String(Math.round((180 - a + 360) % 360)); place(); }
    }
    v.canvas.addEventListener("pointerdown", (e) => { dragging = true; v.canvas.setPointerCapture(e.pointerId); aimAt(e); });
    v.canvas.addEventListener("pointermove", (e) => { if (dragging) aimAt(e); });
    v.canvas.addEventListener("pointerup", () => { dragging = false; });
    v.canvas.addEventListener("pointercancel", () => { dragging = false; });
    const s = el("input", { type: "range", min: "0", max: "359", value: "180", "aria-label": "Move the Moon around Earth" });
    s.addEventListener("input", () => { a = (180 - +s.value + 360) % 360; place(); });
    const lab = el("label", { cls: "slider" }, "<span>🌙 Move the Moon around Earth (or drag it)</span>"); lab.append(s);
    ctl.append(lab);
    a = 0; place(); v.start(); v2.start();
  });

  // --------------------------------------------------------- Particle Party
  upgrade("particles", function (root, api) {
    const S = window.Sq3D;
    const N = 64; let temp = 0.1; const seen = new Set(); let done = false;
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box tank" role="img" aria-label="Particles in a glass box. Drag to turn it."></div><p class="state-name" aria-live="polite"><b>Solid</b></p>`;
    root.append(stage, ctl);
    const box = stage.querySelector(".gl-box"), nm = stage.querySelector(".state-name b");
    const v = S.view(box, { fov: 34, bg: 0xeef6fc, label: "Particles in a glass box" });
    api.track(v.stop);
    const T = v.T, { scene, camera } = v;
    camera.position.set(0, 2.2, 9); camera.lookAt(0, 0, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0xb8c8d8, 1.4));
    const key = new T.DirectionalLight(0xffffff, 1.8); key.position.set(3, 6, 5); scene.add(key);
    const H = 1.6; // half size of the box
    const tank = new T.Group(); scene.add(tank);
    tank.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(H * 2, H * 2, H * 2)), new T.LineBasicMaterial({ color: 0x13213a })));
    const glass = new T.Mesh(new T.BoxGeometry(H * 2, H * 2, H * 2), new T.MeshStandardMaterial({ color: 0xcfe8f5, transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false, side: T.BackSide }));
    tank.add(glass);
    const floor = new T.Mesh(new T.PlaneGeometry(H * 2, H * 2), new T.MeshStandardMaterial({ color: 0xb9d3e4, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -H + 0.001; tank.add(floor);
    const r = 0.19;
    const balls = new T.InstancedMesh(new T.SphereGeometry(r, 20, 14), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }), N);
    tank.add(balls);
    const COL = { Solid: new T.Color(0x12a6b8), Liquid: new T.Color(0x2f86e6), Gas: new T.Color(0x8a4fd8) };
    const cur = new T.Color(0x12a6b8);
    // a 4 x 4 x 4 crystal sitting on the floor
    const P = Array.from({ length: N }, (_, i) => {
      const gx = i % 4, gy = Math.floor(i / 16), gz = Math.floor(i / 4) % 4, sp = r * 2.05;
      const hx = (gx - 1.5) * sp, hy = -H + r + gy * sp, hz = (gz - 1.5) * sp;
      return { hx, hy, hz, x: hx, y: hy, z: hz, vx: 0, vy: 0, vz: 0 };
    });
    const m4 = new T.Object3D();
    let yaw = 0.5, pitch = 0.12, idle = 99;
    api.track(S.dragTurn(box, (dx, dy) => { yaw += dx * 0.012; pitch = Math.max(-0.5, Math.min(0.9, pitch + dy * 0.008)); idle = 0; }, { k: 1 }));
    const s = el("input", { type: "range", min: "0", max: "100", value: "10", "aria-label": "Temperature" });
    s.addEventListener("input", () => { temp = s.value / 100; });
    const lab = el("label", { cls: "slider heat" }, "<span>❄️ Cold … Hot 🔥</span>"); lab.append(s);
    ctl.append(lab, el("p", { cls: "lab-hint" }, "Slide the heat. Drag the box to look from any side."));
    v.frame = (dt) => {
      idle += dt;
      if (!v.reduced && idle > 2.5) yaw += dt * 0.15;
      tank.rotation.set(pitch, yaw, 0);
      const state = temp < 0.34 ? "Solid" : temp < 0.67 ? "Liquid" : "Gas";
      if (nm.textContent !== state) nm.textContent = state;
      if (!seen.has(state)) { seen.add(state); if (seen.size > 1) api.sfx("good"); if (seen.size === 3 && !done) { done = true; api.found(); api.coach("Solid, liquid, gas! Same particles, just moving faster and faster."); } }
      cur.lerp(COL[state], Math.min(1, dt * 6)); balls.material.color.copy(cur);
      const speed = 0.3 + temp * 4.2, lo = -H + r, hi = H - r;
      for (const p of P) {
        if (state === "Solid") {
          const j = temp * 0.12;
          p.x += (p.hx - p.x) * dt * 8 + (Math.random() - 0.5) * j; p.y += (p.hy - p.y) * dt * 8 + (Math.random() - 0.5) * j; p.z += (p.hz - p.z) * dt * 8 + (Math.random() - 0.5) * j;
          p.vx = p.vy = p.vz = 0;
        } else {
          const k = speed * dt * 6;
          p.vx += (Math.random() - 0.5) * k; p.vy += (Math.random() - 0.5) * k; p.vz += (Math.random() - 0.5) * k;
          if (state === "Liquid") p.vy -= 6 * dt; // liquids settle to the bottom
          const sp = Math.hypot(p.vx, p.vy, p.vz); if (sp > speed) { p.vx *= speed / sp; p.vy *= speed / sp; p.vz *= speed / sp; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          const ceil = state === "Liquid" ? -H + H * 0.95 : hi;
          if (p.x < lo) { p.x = lo; p.vx = Math.abs(p.vx); } if (p.x > hi) { p.x = hi; p.vx = -Math.abs(p.vx); }
          if (p.z < lo) { p.z = lo; p.vz = Math.abs(p.vz); } if (p.z > hi) { p.z = hi; p.vz = -Math.abs(p.vz); }
          if (p.y < lo) { p.y = lo; p.vy = Math.abs(p.vy) * (state === "Liquid" ? 0.3 : 1); } if (p.y > ceil) { p.y = ceil; p.vy = -Math.abs(p.vy); }
        }
      }
      P.forEach((p, i) => { m4.position.set(p.x, p.y, p.z); m4.updateMatrix(); balls.setMatrixAt(i, m4.matrix); });
      balls.instanceMatrix.needsUpdate = true;
    };
    v.start();
  });
})();
