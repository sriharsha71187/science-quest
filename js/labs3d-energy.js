/* Science Quest — 3D versions of the Pushes, Pulls & Energy labs.
 * Drop Tower, Ramp Race, Light It Up, Magnet Mystery, Shadow Theater,
 * Sound Strings and Seesaw Balancer. Same missions, controls and finish
 * rules as js/labs-energy.js; without WebGL the 2D versions run.
 */
(function () {
  const { el, chips, anim } = window.Lab;
  const up = (id, fn) => window.Sq3D.upgrade(id, fn);
  const D2R = Math.PI / 180;

  // small everyday objects, modelled once and shared by the circuit and magnet labs
  function things(d) {
    const T = d.T, metal = (c) => d.mat(c, { metalness: 0.75, roughness: 0.3 });
    const g = () => new T.Group();
    const M = {
      clip() { const o = g(); const pts = [[-0.45, 0, -0.1], [0.4, 0, -0.1], [0.45, 0, 0.0], [0.4, 0, 0.1], [-0.35, 0, 0.1], [-0.38, 0, 0.0], [-0.33, 0, -0.04], [0.3, 0, -0.04]].map((p) => new T.Vector3(...p)); o.add(d.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.022, 6), metal(0xc9d1dc))); return o; },
      coin(c) { const o = g(); const m = d.cyl(0.32, 0.32, 0.06, metal(c || 0xd9a63a), 32); o.add(m); m.position.y = 0.03; return o; },
      spoon() { const o = g(); const b = d.sph(0.22, metal(0xc9d1dc)); b.scale.set(1.2, 0.35, 0.85); b.position.set(0.45, 0.06, 0); o.add(b); const h = d.box(0.75, 0.05, 0.1, metal(0xc9d1dc)); h.position.set(-0.1, 0.06, 0); o.add(h); return o; },
      pencil() { const o = g(); const b = d.cyl(0.08, 0.08, 0.9, 0xffc928, null, 6); b.rotation.z = Math.PI / 2; b.position.y = 0.08; o.add(b); const tip = d.cone(0.08, 0.2, 0xe8c08a, null, 6); tip.rotation.z = -Math.PI / 2; tip.position.set(0.55, 0.08, 0); o.add(tip); const lead = d.cone(0.03, 0.07, 0x333333, null, 6); lead.rotation.z = -Math.PI / 2; lead.position.set(0.66, 0.08, 0); o.add(lead); return o; },
      eraser() { const o = g(); const m = d.box(0.55, 0.18, 0.3, 0xf28cb1, { roughness: 0.9 }); m.position.y = 0.09; o.add(m); return o; },
      stick() { const o = g(); const m = d.box(0.95, 0.04, 0.16, 0xe3c48f, { roughness: 0.9 }); m.position.y = 0.02; o.add(m); return o; },
      button() { const o = g(); const m = d.cyl(0.25, 0.25, 0.06, 0xe2392d, { roughness: 0.4 }, 28); m.position.y = 0.03; o.add(m); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { const h = d.cyl(0.035, 0.035, 0.07, 0x7a1810, null, 8); h.position.set(x * 0.07, 0.04, z * 0.07); o.add(h); }); return o; },
      yarn() { const o = g(); const s = d.sph(0.26, 0x8a4fd8, { roughness: 1 }); s.position.y = 0.26; o.add(s); for (let i = 0; i < 5; i++) { const t = d.mesh(new T.TorusGeometry(0.26, 0.018, 6, 30), 0x6a35b8); t.position.y = 0.26; t.rotation.set(i * 0.6, i * 1.1, 0); o.add(t); } return o; },
      nail() { const o = g(); const b = d.cyl(0.035, 0.035, 0.8, metal(0x8a8f9c), 10); b.rotation.z = Math.PI / 2; b.position.y = 0.06; o.add(b); const h = d.cyl(0.1, 0.1, 0.03, metal(0x8a8f9c), 16); h.rotation.z = Math.PI / 2; h.position.set(-0.41, 0.06, 0); o.add(h); const tp = d.cone(0.035, 0.1, metal(0x8a8f9c), 10); tp.rotation.z = -Math.PI / 2; tp.position.set(0.45, 0.06, 0); o.add(tp); return o; },
      scissors() { const o = g(); [0.35, -0.35].forEach((a, i) => { const b = d.box(0.75, 0.03, 0.07, metal(0xd8dde6)); b.rotation.y = a; b.position.set(0.25, 0.05 + i * 0.03, 0); o.add(b); const r = d.mesh(new T.TorusGeometry(0.12, 0.035, 8, 20), 0xe2392d); r.rotation.x = Math.PI / 2; r.position.set(-0.22, 0.05, i ? 0.17 : -0.17); o.add(r); }); return o; },
      foil() { const o = g(); const m = d.mesh(window.Sq3D.lumpy(0.25, 9, 0.5), d.mat(0xdfe5ec, { metalness: 0.9, roughness: 0.25, flatShading: true })); m.position.y = 0.22; o.add(m); return o; },
      block() { const o = g(); const m = d.box(0.5, 0.35, 0.35, 0xc8a06a, { roughness: 0.9 }); m.position.y = 0.18; o.add(m); return o; },
      fridge() { const o = g(); const m = d.box(0.12, 1.3, 0.8, 0xf4f6f8, { roughness: 0.4 }); m.position.y = 0.65; o.add(m); const h = d.box(0.06, 0.5, 0.05, 0x8a8f9c); h.position.set(0.08, 0.8, 0.3); o.add(h); return o; },
    };
    return M;
  }

  // -------------------------------------------------------------- Drop Tower
  up("drop", function (root, api) {
    const S = window.Sq3D;
    const OBJ = [["🎳", "Bowling ball", 0.01], ["🎾", "Tennis ball", 0.02], ["🪶", "Feather", 2.2], ["📄", "Flat paper", 1.3], ["🧻", "Crumpled paper", 0.12]];
    let A = 0, B = 1, air = true, falling = false; const runs = new Set();
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene tall"></div><p class="lab-hint result" aria-live="polite"></p>`;
    root.append(stage, ctl);
    const res = stage.querySelector(".result");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "Two objects falling side by side", target: [0, 3.4, 0], dist: 15.5, pitch: 0.1, fit: 1.2, bg: 0xd6efff });
    api.track(d.stop);
    const T = d.T;
    const grass = d.ground(12, 6, 0x6cc24a);
    const stars = S.stars(400, 30); stars.visible = false; d.scene.add(stars);
    // the tower: two posts and a release shelf
    [-2.6, 2.6].forEach((x) => d.put(null, d.box(0.25, 7, 0.25, 0x8a5a2b), x, 3.5, -0.6));
    d.put(null, d.box(5.6, 0.18, 1.2, 0x8a5a2b), 0, 6.75, 0);
    for (let i = 0; i <= 6; i++) { const m = d.box(0.3, 0.04, 0.04, 0x13213a); d.put(null, m, -2.6, i, -0.45); }
    const models = [
      () => d.sph(0.45, 0x1d2b64, { roughness: 0.15, metalness: 0.2 }),
      () => d.sph(0.24, 0xd5f04a, { roughness: 1 }),
      () => { const s = new T.Shape(); s.moveTo(0, -0.55); s.quadraticCurveTo(0.22, -0.1, 0.05, 0.55); s.quadraticCurveTo(-0.2, 0.1, 0, -0.55); const m = d.mesh(new T.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }), 0xffffff, { side: T.DoubleSide }); m.rotation.z = 1.2; return m; },
      () => d.box(0.95, 0.02, 0.7, 0xffffff),
      () => d.mesh(S.lumpy(0.3, 7, 0.55), 0xf4f4f4, { flatShading: true }),
    ];
    const lanes = [{ x: -1.2, g: d.group() }, { x: 1.2, g: d.group() }];
    const tags = lanes.map((l) => d.tag(l.g, "", 0.8));
    const TOP = 5.7, toY = (y) => TOP - ((y - 38) / 230) * TOP;
    function setModel(l, i) { l.g.clear(); const m = models[i](); l.g.add(m); l.r = i === 0 ? 0.45 : i === 1 ? 0.24 : i === 4 ? 0.3 : 0.05; l.g.position.set(l.x, toY(38) + l.r, 0); l.g.rotation.set(0, 0, 0); }
    function reset() {
      setModel(lanes[0], A); setModel(lanes[1], B);
      tags[0].textContent = OBJ[A][1]; tags[1].textContent = OBJ[B][1];
      d.scene.background.set(air ? 0xd6efff : 0x0d1630); stars.visible = !air;
      grass.material = d.mat(air ? 0x6cc24a : 0x9a9a9a); d.hemi.intensity = air ? 1.25 : 0.55;
      d.draw();
    }
    function ui() {
      ctl.innerHTML = "";
      ctl.append(el("b", {}, "Left:"), chips(OBJ.map((o) => o[0] + " " + o[1]), A, (k) => { if (!falling) { A = k; reset(); ui(); } }, { label: "left object" }));
      ctl.append(el("b", {}, "Right:"), chips(OBJ.map((o) => o[0] + " " + o[1]), B, (k) => { if (!falling) { B = k; reset(); ui(); } }, { label: "right object" }));
      ctl.append(chips(["🌬️ With air", "🌑 No air (Moon)"], air ? 0 : 1, (k) => { if (!falling) { air = k === 0; reset(); ui(); } }, { label: "air" }));
      const go = el("button", { cls: "btn go", type: "button" }, "⬇️ Drop both!"); go.addEventListener("click", drop); ctl.append(go);
    }
    function drop() {
      if (falling) return; reset(); falling = true; res.textContent = "";
      const st = [{ y: 38, v: 0, k: OBJ[A][2], done: 0 }, { y: 38, v: 0, k: OBJ[B][2], done: 0 }]; let t = 0;
      anim(api, (dt) => {
        t += dt;
        st.forEach((s, i) => {
          const l = lanes[i];
          if (!s.done) {
            const drag = air ? s.k * s.v : 0;
            s.v += (400 - drag * 1.0) * dt; s.y += s.v * dt;
            if (s.y >= 268) { s.y = 268; s.done = t; }
          }
          const flutter = air && s.k > 1 && !s.done;
          l.g.position.set(l.x + (flutter ? Math.sin(t * 5 + i) * 0.35 : 0), toY(s.y) + l.r, 0);
          if (flutter) l.g.rotation.set(Math.sin(t * 4) * 0.5, t * 1.5, Math.cos(t * 3) * 0.4);
        });
        if (st[0].done && st[1].done) {
          falling = false; api.sfx("thud");
          const dd = st[0].done - st[1].done, same = Math.abs(dd) < 0.08;
          res.textContent = same ? "They landed at the same time!" : `The ${dd < 0 ? OBJ[A][1].toLowerCase() : OBJ[B][1].toLowerCase()} landed first.`;
          runs.add((air ? "air" : "vac") + Math.min(A, B) + Math.max(A, B));
          const heavyLight = (A === 0 && B === 1) || (A === 1 && B === 0);
          if (heavyLight || !air) runs.add("key");
          if (runs.size >= 2 && runs.has("key")) api.found();
          if (!air && (OBJ[A][2] > 1 || OBJ[B][2] > 1)) api.coach("Without air, even a feather falls as fast as a bowling ball!");
          else if (heavyLight) api.coach("Surprise! Heavy and light balls land together. Now try the feather, with air and without.");
          return false;
        }
      });
    }
    reset(); ui(); d.start();
  });

  // --------------------------------------------------------------- Ramp Race
  up("ramp", function (root, api) {
    const S = window.Sq3D;
    const H = [["Low", 0.35], ["Medium", 0.65], ["High", 1]], SURF = [["🧊 Ice", 0.25], ["🪵 Wood", 0.6], ["🟫 Carpet", 1.3]];
    let h = 1, s = 1, rolling = false; const trials = [];
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><div class="tbl"></div>`;
    root.append(stage, ctl);
    const tbl = stage.querySelector(".tbl");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A ramp and a toy car", target: [0.6, 0.8, 0], dist: 13, pitch: 0.42, yaw: 0.15, bg: 0xfff1cc });
    api.track(d.stop);
    const T = d.T;
    d.ground(17, 6, 0xf2e3c2);
    const X0 = -3.2; // bottom of the ramp, where the floor's 0 mark is
    const ramp = d.group();
    const floor = d.box(10.2, 0.08, 1.6, 0xd9a94f); d.put(null, floor, X0 + 5.1, 0.04, 0); floor.castShadow = false;
    for (let i = 0; i <= 9; i++) { const m = d.box(0.04, 0.02, 1.6, 0x13213a); d.put(null, m, X0 + i, 0.09, 0); const tg = d.group(); tg.position.set(X0 + i, 0, 0.95); d.tag(tg, String(i), 0.15, "num"); }
    function buildRamp() {
      ramp.clear();
      const hh = H[h][1] * 3, sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(-3.2, 0); sh.lineTo(-3.2, hh); sh.lineTo(0, 0);
      const g = new T.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }); g.translate(0, 0, -0.8);
      const m = d.mesh(g, 0xc8a06a, { roughness: 0.8 }); m.position.x = X0; ramp.add(m);
      floor.material = d.mat([0xbfe6ff, 0xd9a94f, 0xa0703c][s], s === 0 ? { roughness: 0.05, metalness: 0.1 } : { roughness: s === 2 ? 1 : 0.7 });
    }
    // the car
    const car = d.group(); const body = d.box(0.9, 0.22, 0.5, 0xe2392d, { roughness: 0.35 }); d.put(car, body, 0, 0.24, 0);
    d.put(car, d.box(0.42, 0.2, 0.44, 0x2a7de1, { roughness: 0.2 }), -0.05, 0.44, 0);
    const wheels = [[-0.3, -0.27], [0.3, -0.27], [-0.3, 0.27], [0.3, 0.27]].map(([x, z]) => { const w = d.cyl(0.13, 0.13, 0.1, 0x222222, null, 16); w.rotation.x = Math.PI / 2; d.put(car, w, x, 0.13, z); return w; });
    const marks = [0, 1, 2].map(() => { const m = d.cyl(0.05, 0.05, 0.7, 0xe2468a); m.visible = false; d.scene.add(m); return m; });
    function placeCar(p, x) { // p: 0..1 down the ramp, then x steps along the floor
      const hh = H[h][1] * 3, ang = Math.atan2(hh, 3.2);
      if (p < 1) { car.position.set(X0 - 3.2 * (1 - p) + 0.35 * Math.cos(ang), hh * (1 - p) + 0.02, 0); car.rotation.z = -ang; }
      else { car.position.set(X0 + 0.45 + x, 0.08, 0); car.rotation.z = 0; }
      wheels.forEach((w) => (w.rotation.y = -(p * 3.6 + x) * 4));
    }
    function table() {
      tbl.innerHTML = `<table class="data"><thead><tr><th>Try</th><th>Ramp</th><th>Surface</th><th>Distance</th></tr></thead><tbody>
      ${trials.map((t, i) => `<tr><td>${i + 1}</td><td>${H[t.h][0]}</td><td>${SURF[t.s][0]}</td><td>${t.d.toFixed(1)} steps</td></tr>`).join("") || `<tr><td colspan="4">Roll the car to fill the table.</td></tr>`}</tbody></table>`;
      trials.slice(-3).forEach((t, i) => { marks[i].visible = true; marks[i].position.set(X0 + t.d + 0.45, 0.35, -0.6); });
    }
    function ui() {
      ctl.innerHTML = "";
      ctl.append(el("b", {}, "Ramp height"), chips(H.map((x) => x[0]), h, (k) => { if (!rolling) { h = k; buildRamp(); placeCar(0, 0); ui(); } }, { label: "ramp height" }));
      ctl.append(el("b", {}, "Floor"), chips(SURF.map((x) => x[0]), s, (k) => { if (!rolling) { s = k; buildRamp(); placeCar(0, 0); ui(); } }, { label: "floor" }));
      const go = el("button", { cls: "btn go", type: "button" }, "🏁 Let it roll!"); go.addEventListener("click", roll); ctl.append(go);
    }
    function roll() {
      if (rolling) return; rolling = true; api.sfx("whoosh");
      const v0 = Math.sqrt(H[h][1]) * 230, dist = Math.min(9.6, (H[h][1] * 4.2) / SURF[s][1]);
      let phase = 0, p = 0, x = 0;
      anim(api, (dt) => {
        if (phase === 0) { p = Math.min(1, p + dt * 1.6); placeCar(p < 1 ? p : 1, 0); if (p >= 1) phase = 1; }
        else {
          const sp = Math.max(0.4, dist - x) * (v0 / 230) * 2.4;
          x = Math.min(dist, x + sp * dt); placeCar(1, x);
          if (x >= dist - 0.001) {
            rolling = false; trials.push({ h, s, d: dist }); table();
            const n = trials.length, a = trials[n - 2], b = trials[n - 1];
            const fair = a && ((a.h === b.h) !== (a.s === b.s));
            if (a && a.h === b.h && a.s === b.s) api.coach("Same ramp, same floor, same result. Change ONE thing!");
            else if (fair) { api.coach(`Fair test! You changed only the ${a.h !== b.h ? "ramp height" : "floor"}. Look how the distance changed.`); if (n >= 3 || trials.some((t, i) => i && t.h !== trials[i - 1].h && t.s === trials[i - 1].s)) api.found(); }
            else if (a) api.coach("You changed two things at once, so we can't tell which one made the difference. Try changing just one.");
            return false;
          }
        }
      });
    }
    buildRamp(); placeCar(0, 0); table(); ui(); d.start();
  });

  // ---------------------------------------------------------- Circuit Tester
  up("circuit", function (root, api) {
    const S = window.Sq3D;
    const OBJ = [["📎", "Paper clip", true, "clip"], ["🪙", "Coin", true, "coin"], ["🥄", "Metal spoon", true, "spoon"], ["✏️", "Pencil lead", true, "pencil"], ["🧽", "Rubber eraser", false, "eraser"], ["🪵", "Craft stick", false, "stick"], ["🔘", "Plastic button", false, "button"], ["🧶", "Yarn", false, "yarn"]];
    let pick = null, sw = true; const done = {};
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><div class="sort"><div><b>Conductors ⚡</b><p class="c1">…</p></div><div><b>Insulators 🚫</b><p class="c2">…</p></div></div>`;
    root.append(stage, ctl);
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A circuit with a battery, switch, bulb and a gap", target: [0, 0.4, 0], dist: 10, pitch: 0.75, bg: 0xe8f1fa });
    api.track(d.stop);
    const T = d.T, TH = things(d);
    d.put(null, d.box(8, 0.3, 5.2, 0xd2b48c, { roughness: 0.9 }), 0, -0.15, 0);
    const Y = 0.12;
    const wireMat = d.mat(0x6f84a5, { roughness: 0.5 });
    function seg(a, b) { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B); const m = d.cyl(0.06, 0.06, L, wireMat, null, 8); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); d.scene.add(m); return m; }
    const P = [[-3, Y, -0.6], [-3, Y, -2], [3, Y, -2], [3, Y, -0.45], [3, Y, 0.45], [3, Y, 1.6], [0.75, Y, 1.6], [-0.75, Y, 1.6], [-3, Y, 1.6], [-3, Y, 0.6]];
    [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [7, 8], [8, 9]].forEach(([i, j]) => seg(P[i], P[j]));
    // battery
    const bat = d.cyl(0.42, 0.42, 1.2, 0xe2468a, { roughness: 0.4 }); bat.rotation.x = Math.PI / 2; d.put(null, bat, -3, 0.42, 0);
    const cap = d.cyl(0.2, 0.2, 0.12, d.mat(0xc9d1dc, { metalness: 0.8, roughness: 0.3 })); cap.rotation.x = Math.PI / 2; d.put(null, cap, -3, 0.42, -0.66);
    const bt = d.group(); bt.position.set(-3, 0.9, 0); d.tag(bt, "Battery", 0.1);
    // bulb on a socket
    d.put(null, d.cyl(0.28, 0.32, 0.35, 0x8a8f9c, { metalness: 0.5 }), 0, 0.17, -2);
    const glass = d.sph(0.45, d.mat(0xffffff, { transparent: true, opacity: 0.45, roughness: 0.05, emissive: 0xffc928, emissiveIntensity: 0 })); d.put(null, glass, 0, 0.75, -2); glass.castShadow = false;
    const fil = d.mesh(new T.TorusGeometry(0.12, 0.02, 6, 16, Math.PI), d.mat(0x9aa5b5, { emissive: 0xffb000, emissiveIntensity: 0 })); d.put(null, fil, 0, 0.72, -2);
    const bulbLight = new T.PointLight(0xffd36b, 0, 8, 1.5); bulbLight.position.set(0, 0.9, -2); d.scene.add(bulbLight);
    const halo = S.glow(0xffd34d, 3); halo.position.set(0, 0.8, -2); halo.material.opacity = 0; d.scene.add(halo);
    // switch: a lever that closes or opens the gap
    d.put(null, d.box(0.5, 0.15, 1.1, 0x13213a), 3, 0.07, 0);
    const lever = d.group(); lever.position.set(3, 0.22, -0.45); d.scene.add(lever);
    d.put(lever, d.box(0.12, 0.08, 0.95, 0xc9d1dc, { metalness: 0.7 }), 0, 0, 0.47);
    const sTag = d.group(); sTag.position.set(3, 0.6, 0); const swTag = d.tag(sTag, "Switch on", 0.1);
    // the gap with two clips
    [-0.75, 0.75].forEach((x) => d.put(null, d.box(0.28, 0.14, 0.24, 0x2a2f3a), x, 0.12, 1.6));
    const slot = d.group(); slot.position.set(0, 0.06, 1.6); d.scene.add(slot);
    const gapTag = d.tag(slot, "Gap", 0.5);
    // electricity: little dots running around the loop when the bulb is on
    const loop = [P[0], P[1], P[2], P[3], P[4], P[5], P[6], P[7], P[8], P[9]].map((p) => new T.Vector3(...p));
    const lens = loop.slice(1).map((p, i) => p.distanceTo(loop[i])), total = lens.reduce((a, b) => a + b, 0);
    const EN = 26, dots = new T.InstancedMesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshBasicMaterial({ color: 0xffd34d }), EN); d.scene.add(dots);
    const o3 = new T.Object3D();
    function along(u) { let s = (u % 1) * total; for (let i = 0; i < lens.length; i++) { if (s <= lens[i]) return loop[i].clone().lerp(loop[i + 1], s / lens[i]); s -= lens[i]; } return loop[0].clone(); }
    let on = false, flow = 0;
    function draw() {
      const o = pick != null ? OBJ[pick] : null; on = !!(sw && o && o[2]);
      slot.clear(); if (o) slot.add(TH[o[3]]());
      gapTag.textContent = o ? o[1] : "Gap";
      lever.rotation.x = sw ? 0 : -0.75; swTag.textContent = sw ? "Switch on" : "Switch off";
      stage.querySelector(".c1").textContent = OBJ.filter((x, i) => done[i] && x[2]).map((x) => x[0]).join(" ") || "…";
      stage.querySelector(".c2").textContent = OBJ.filter((x, i) => done[i] && !x[2]).map((x) => x[0]).join(" ") || "…";
      wireMat.color.set(on ? 0xe0a800 : 0x6f84a5);
      d.box && d.draw();
    }
    d.frame = (dt) => {
      const k = on ? 1 : 0;
      glass.material.emissiveIntensity += (k * 1.4 - glass.material.emissiveIntensity) * Math.min(1, dt * 8);
      fil.material.emissiveIntensity = glass.material.emissiveIntensity * 2;
      bulbLight.intensity = glass.material.emissiveIntensity * 3; halo.material.opacity = glass.material.emissiveIntensity * 0.6;
      if (on) flow += dt * 0.12;
      for (let i = 0; i < EN; i++) { if (on) { o3.position.copy(along(flow + i / EN)); o3.position.y += 0.08; o3.scale.setScalar(1); } else o3.scale.setScalar(0); o3.updateMatrix(); dots.setMatrixAt(i, o3.matrix); }
      dots.instanceMatrix.needsUpdate = true;
    };
    function ui() {
      ctl.innerHTML = "";
      ctl.append(el("p", { cls: "lab-hint" }, "Put something in the gap:"));
      ctl.append(chips(OBJ.map((o) => o[0] + " " + o[1]), pick, (k) => {
        pick = k; if (sw) { done[k] = true; api.sfx(OBJ[k][2] ? "good" : "bad"); }
        draw(); ui();
        const tested = Object.keys(done).length, cond = Object.keys(done).filter((i) => OBJ[i][2]).length;
        if (tested >= 4 && cond >= 1 && cond < tested) api.found();
        if (k === 3 && sw) api.coach("Pencil 'lead' is really graphite, a kind of carbon that conducts electricity!");
      }, { label: "object in the gap" }));
      ctl.append(chips(["🔛 Switch on", "📴 Switch off"], sw ? 0 : 1, (k) => { sw = k === 0; draw(); ui(); if (!sw && pick != null && OBJ[pick][2]) api.coach("Switch off opens a gap, so even a conductor can't light the bulb."); }, { label: "switch" }));
    }
    draw(); ui(); d.start();
  });

  // ---------------------------------------------------------------- Magnets
  up("magnet", function (root, api) {
    const S = window.Sq3D;
    const OBJ = [["📎", "Paper clip", true, "clip"], ["🔩", "Iron nail", true, "nail"], ["✂️", "Steel scissors", true, "scissors"], ["🪙", "Penny", false, "penny"], ["🥫", "Aluminum foil", false, "foil"], ["🧽", "Eraser", false, "eraser"], ["🪵", "Wood block", false, "block"], ["🚪", "Fridge door", true, "fridge"]];
    const done = {}; let flip = false, pick = null; const poleTried = new Set(["opp"]);
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><p class="lab-hint msg" aria-live="polite">Bring the magnet to each object.</p>
      <div class="sort"><div><b>Sticks 🧲</b><p class="c1">…</p></div><div><b>Doesn't stick</b><p class="c2">…</p></div></div>`;
    root.append(stage, ctl);
    const msg = stage.querySelector(".msg");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A magnet, an object, and two bar magnets", target: [0, 0.5, 0.4], dist: 9.5, pitch: 0.5, bg: 0xf1ecfb });
    api.track(d.stop);
    const T = d.T, TH = things(d);
    TH.penny = () => TH.coin(0xb8653a);
    d.put(null, d.box(9, 0.3, 5.5, 0xe8e2d4, { roughness: 0.9 }), 0, -0.15, 0.3);
    // horseshoe magnet lying on the table, open end facing right
    const mag = d.group(); mag.position.set(-2.4, 0.25, -0.9); d.scene.add(mag);
    const arc = d.mesh(new T.TorusGeometry(0.55, 0.2, 12, 24, Math.PI), d.mat(0xe2392d, { roughness: 0.35 })); arc.rotation.set(-Math.PI / 2, 0, Math.PI / 2); mag.add(arc);
    [0.55, -0.55].forEach((z) => { const t = d.box(0.5, 0.4, 0.4, d.mat(0xd8dde6, { metalness: 0.7, roughness: 0.3 })); t.position.set(0.25, 0, z); mag.add(t); });
    const obj = d.group(); obj.position.set(1.8, 0.02, -0.9); d.scene.add(obj);
    const objTag = d.tag(obj, "?", 1.1);
    // two bar magnets at the front
    function bar(nFirst) { const g = new T.Group(); const a = d.box(0.9, 0.3, 0.45, 0xe2463a), b = d.box(0.9, 0.3, 0.45, 0x2a7de1); a.position.x = nFirst ? -0.45 : 0.45; b.position.x = nFirst ? 0.45 : -0.45; g.add(a, b); return g; }
    const b1 = bar(true); b1.position.set(-1.3, 0.15, 1.6); d.scene.add(b1);
    const b2 = d.group(); b2.position.set(1.3, 0.15, 1.6); b2.add(bar(true));
    const t1n = d.group(); t1n.position.set(-1.75, 0.3, 1.6); b1.attach(t1n); d.tag(t1n, "N", 0.15, "pole n");
    const t1s = d.group(); t1s.position.set(-0.85, 0.3, 1.6); b1.attach(t1s); d.tag(t1s, "S", 0.15, "pole s");
    const t2a = d.group(); t2a.position.set(-0.45, 0.15, 0); b2.children[0].add(t2a); const tA = d.tag(t2a, "N", 0.15, "pole n");
    const t2b = d.group(); t2b.position.set(0.45, 0.15, 0); b2.children[0].add(t2b); const tB = d.tag(t2b, "S", 0.15, "pole s");
    let anim0 = 0, stick = false, gap = 0.2, spin = 0;
    function draw(m) {
      const o = pick != null ? OBJ[pick] : null; stick = !!(o && o[2]);
      obj.clear(); if (o) obj.add(TH[o[3]]());
      obj.position.x = 1.8; anim0 = 0; objTag.textContent = o ? o[1] : "Pick an object";
      if (m) msg.textContent = m;
      stage.querySelector(".c1").textContent = OBJ.filter((x, i) => done[i] && x[2]).map((x) => x[0]).join(" ") || "…";
      stage.querySelector(".c2").textContent = OBJ.filter((x, i) => done[i] && !x[2]).map((x) => x[0]).join(" ") || "…";
    }
    d.frame = (dt) => {
      anim0 += dt;
      if (pick != null) {
        if (stick) obj.position.x += (-1.35 + (OBJ[pick][3] === "fridge" ? 0.3 : 0) - obj.position.x) * Math.min(1, dt * 6);
        else obj.position.x = 1.8 + (anim0 < 0.6 ? Math.sin(anim0 * 30) * 0.06 * (1 - anim0 / 0.6) : 0);
      }
      // the second bar turns around when flipped; same poles push it away
      spin += ((flip ? Math.PI : 0) - spin) * Math.min(1, dt * 6); b2.children[0].rotation.y = spin;
      gap += ((flip ? 1.6 : 0.05) - gap) * Math.min(1, dt * 4); b2.position.x = 0.05 + gap;
      tA.textContent = Math.abs(spin) > Math.PI / 2 ? "S" : "N"; tB.textContent = Math.abs(spin) > Math.PI / 2 ? "N" : "S";
      tA.className = "gl-tag pole " + (tA.textContent === "N" ? "n" : "s"); tB.className = "gl-tag pole " + (tB.textContent === "N" ? "n" : "s");
    };
    function check() { if (Object.keys(done).length >= 5 && poleTried.size === 2) api.found(); }
    ctl.append(chips(OBJ.map((o) => o[0] + " " + o[1]), null, (k) => {
      pick = k; done[k] = true; api.sfx(OBJ[k][2] ? "clink" : "bad");
      ctl.querySelectorAll(".chips")[0].querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", !!done[i]));
      draw(OBJ[k][2] ? `Click! The ${OBJ[k][1].toLowerCase()} has iron in it.` : k === 3 || k === 4 ? `Nothing! It's metal, but ${k === 3 ? "pennies are made of copper and zinc" : "aluminum"} isn't magnetic.` : `Nothing happens. ${OBJ[k][1]} isn't magnetic.`);
      check();
    }, { label: "objects" }));
    const fb = el("button", { cls: "btn grape", type: "button" }, "🔄 Flip the second magnet");
    fb.addEventListener("click", () => { flip = !flip; poleTried.add(flip ? "same" : "opp"); api.sfx(flip ? "bad" : "clink"); draw(flip ? "S faces S: the same poles push apart (repel)!" : "S faces N: opposite poles pull together (attract)!"); check(); });
    ctl.append(fb);
    draw(); d.start();
  });

  // ------------------------------------------------------------- Shadow Lab
  up("shadow", function (root, api) {
    const S = window.Sq3D;
    const MAT = [["📦", "Cardboard (opaque)", 0.9], ["📜", "Wax paper (translucent)", 0.45], ["🥛", "Clear glass (transparent)", 0.08]];
    let dist = 0.5, mat = 0; const sizes = new Set(), mats = new Set([0]);
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div>`;
    root.append(stage, ctl);
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A flashlight, a star and a wall", target: [0.6, 1.5, 0], dist: 11.5, pitch: 0.28, yaw: -0.55, bg: 0x1b2340, hemi: 0.35, sunI: 0 });
    api.track(d.stop);
    const T = d.T;
    d.ground(13, 6, 0x2b3550);
    const WX = 4.8, LX = -4.6, LY = 1.6;
    const wall = d.box(0.25, 4.2, 5, 0xfffbe8, { roughness: 0.95 }); d.put(null, wall, WX + 0.12, 2.1, 0);
    // flashlight
    const fl = d.group(); fl.position.set(LX, LY, 0); d.scene.add(fl);
    const body = d.cyl(0.22, 0.22, 0.9, 0xe2468a); body.rotation.z = Math.PI / 2; d.put(fl, body, -0.45, 0, 0);
    const head = d.cyl(0.36, 0.24, 0.35, 0xffc928); head.rotation.z = Math.PI / 2; d.put(fl, head, 0.15, 0, 0);
    d.put(null, d.cyl(0.08, 0.12, LY - 0.25, 0x6f84a5), LX - 0.3, (LY - 0.25) / 2, 0);
    const spot = new T.SpotLight(0xfff1c9, 60, 20, 0.36, 0.5, 1.4); spot.position.set(LX + 0.3, LY, 0); spot.target.position.set(WX, LY, 0); d.scene.add(spot, spot.target);
    const beam = new T.Mesh(new T.ConeGeometry(Math.tan(0.36) * (WX - LX), WX - LX, 32, 1, true), new T.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    beam.rotation.z = Math.PI / 2; beam.position.set((LX + WX) / 2 + 0.15, LY, 0); d.scene.add(beam);
    // a star-shaped puppet on a stick, and its shadow on the wall
    const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.2 : 0.48; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? star.lineTo(x, y) : star.moveTo(x, y); }
    const pup = d.group(); d.scene.add(pup);
    const pupMesh = d.mesh(new T.ExtrudeGeometry(star, { depth: 0.06, bevelEnabled: false }), 0xc8a06a); pupMesh.rotation.y = Math.PI / 2; pupMesh.castShadow = false; pup.add(pupMesh);
    const stick = d.cyl(0.03, 0.03, LY - 0.48, 0x8a5a2b); stick.position.y = -(LY - 0.48) / 2 - 0.45; pup.add(stick);
    const shadow = new T.Mesh(new T.ShapeGeometry(star), new T.MeshBasicMaterial({ color: 0x2a2150, transparent: true, opacity: 0.9, depthWrite: false })); shadow.rotation.y = -Math.PI / 2; d.scene.add(shadow);
    const pupTag = d.tag(pup, "", 0.7);
    const COLS = [[0xc8a06a, 1], [0xf2efe0, 0.6], [0xbfe6ff, 0.25]];
    function draw() {
      const ox = -3.2 + dist * 6.8, k = (WX - LX) / (ox - LX);
      pup.position.set(ox, LY, 0);
      pupMesh.material = d.mat(COLS[mat][0], { transparent: COLS[mat][1] < 1, opacity: COLS[mat][1], roughness: mat === 2 ? 0.05 : 0.8 });
      shadow.position.set(WX - 0.02, LY, 0); shadow.scale.setScalar(Math.min(4.3, k)); shadow.material.opacity = MAT[mat][2];
      pupTag.textContent = MAT[mat][1].split(" (")[0];
      d.draw();
    }
    const s = el("input", { type: "range", min: "0", max: "100", value: "50", "aria-label": "Move the object between the light and the wall" });
    s.addEventListener("input", () => { dist = s.value / 100; sizes.add(Math.round(dist * 3)); draw(); check(); });
    const lab = el("label", { cls: "slider" }, "<span>🔦 Near the light … Near the wall 🧱</span>"); lab.append(s);
    ctl.append(lab, chips(MAT.map((m) => m[0] + " " + m[1]), mat, (k) => { mat = k; mats.add(k); draw(); check(); api.sfx("tick"); ctl.querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", i === k)); }, { label: "material" }));
    function check() { if (sizes.size >= 3 && mats.size === 3 && !check.done) { check.done = true; api.found(); api.coach("Closer to the light, bigger shadow. And see-through stuff makes lighter shadows!"); } }
    draw(); d.start();
  });

  // -------------------------------------------------------------- Sound Lab
  up("sound", function (root, api) {
    const S = window.Sq3D;
    const lens = [1, 0.75, 0.5]; let hard = false; const heard = new Set(); let ac = null, done = false;
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div>`;
    root.append(stage, ctl);
    const d = S.stage(stage.querySelector(".gl-box"), { label: "Three strings on a board", target: [0, 0.3, 0], dist: 9.5, pitch: 0.85, bg: 0xfff1cc });
    api.track(d.stop);
    const T = d.T;
    d.put(null, d.box(8.4, 0.35, 3.4, 0xb07a45, { roughness: 0.6 }), 0, -0.17, 0);
    d.put(null, d.box(0.3, 0.4, 3.2, 0x6b4524), -3.9, 0.1, 0);
    const X0 = -3.75, FULL = 7.2, R = [0.05, 0.04, 0.03];
    const strings = lens.map((l, i) => {
      const z = -1 + i, L = l * FULL;
      d.put(null, d.box(0.18, 0.35, 0.35, 0x6b4524), X0 + L + 0.09, 0.08, z);
      const geo = new T.CylinderGeometry(R[i], R[i], L, 8, 48, true); geo.rotateZ(Math.PI / 2);
      const m = d.mesh(geo, d.mat(0xd8dde6, { metalness: 0.85, roughness: 0.25 })); m.position.set(X0 + L / 2, 0.3, z); d.scene.add(m);
      const tg = d.group(); tg.position.set(X0 + L + 0.2, 0.3, z); d.tag(tg, ["Long", "Medium", "Short"][i], 0.4);
      return { m, geo, base: geo.attributes.position.array.slice(), L, z, amp: 0, ph: 0 };
    });
    const rings = [];
    function ringAt(i) {
      const s = strings[i], m = new T.Mesh(new T.TorusGeometry(0.3, 0.025, 6, 40), new T.MeshBasicMaterial({ color: 0x7a4ed6, transparent: true, opacity: 0.7 }));
      m.rotation.x = Math.PI / 2; m.position.set(X0 + s.L / 2, 0.32, s.z); d.scene.add(m); rings.push({ m, t: 0, f: 1 / lens[i] });
    }
    function pluck(i) {
      try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
      const f = 196 / lens[i];
      if (ac) {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(hard ? 0.5 : 0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5);
      }
      strings[i].amp = hard ? 0.3 : 0.12; heard.add(i); ringAt(i); if (hard) ringAt(i);
      if (heard.size === 3 && !done) { done = true; api.found(); api.coach("Short string, fast vibrations, high pitch. Long string, slow vibrations, low pitch!"); }
    }
    d.frame = (dt) => {
      strings.forEach((s, i) => {
        s.amp *= Math.pow(0.12, dt); s.ph += dt * (14 / lens[i]) * 2 * Math.PI / 3;
        const p = s.geo.attributes.position, b = s.base, off = s.amp * Math.sin(s.ph);
        for (let k = 0; k < p.count; k++) { const x = b[k * 3]; const u = x / s.L + 0.5; p.setZ(k, b[k * 3 + 2] + off * Math.sin(Math.PI * u)); }
        p.needsUpdate = true;
      });
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; r.m.scale.setScalar(1 + r.t * 6); r.m.material.opacity = Math.max(0, 0.7 - r.t * 0.6); if (r.t > 1.2) { d.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); rings.splice(i, 1); } }
    };
    const row = el("div", { cls: "btn-row" });
    ["Long string", "Medium string", "Short string"].forEach((n, i) => { const b = el("button", { cls: "btn grape", type: "button" }, "🎵 " + n); b.addEventListener("click", () => pluck(i)); row.append(b); });
    ctl.append(row, chips(["🤏 Pluck gently", "💥 Pluck hard"], 0, (k) => { hard = k === 1; ctl.querySelectorAll(".chips .chip").forEach((c, j) => c.classList.toggle("on", j === k)); }, { label: "how hard" }), el("p", { cls: "lab-hint" }, "Turn your sound on! Watch how fast each string wiggles."));
    d.start();
  });

  // ----------------------------------------------------------------- Seesaw
  up("lever", function (root, api) {
    const S = window.Sq3D;
    let L = 2, R = 2; const WL = 2, WR = 1;
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><p class="lab-hint msg" aria-live="polite"></p>`;
    root.append(stage, ctl);
    const msg = stage.querySelector(".msg");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A seesaw with two rocks", target: [0, 1.1, 0], dist: 10.5, pitch: 0.3, bg: 0xd6efff });
    api.track(d.stop);
    const T = d.T, STEP = 0.95;
    d.ground(13, 6, 0x6cc24a);
    const ful = d.mesh(new T.ConeGeometry(0.75, 1.3, 4), 0xf08a24, { flatShading: true }); ful.rotation.y = Math.PI / 4; d.put(null, ful, 0, 0.65, 0);
    const plank = d.group(); plank.position.set(0, 1.35, 0); d.scene.add(plank);
    d.put(plank, d.box(8.6, 0.18, 1.1, 0x8a5a2b), 0, 0, 0);
    for (let p = 1; p <= 4; p++) [-1, 1].forEach((sd) => d.put(plank, d.box(0.05, 0.02, 1.1, 0x13213a), sd * p * STEP, 0.1, 0));
    const heavy = d.mesh(S.lumpy(0.55, 12, 0.3), 0x8c8f9c, { flatShading: true }); plank.add(heavy);
    const light = d.mesh(S.lumpy(0.38, 18, 0.3), 0xa3a6b0, { flatShading: true }); plank.add(light);
    d.tag(heavy, "2 kg", 0.75, "big"); d.tag(light, "1 kg", 0.55, "big");
    let ang = 0, target = 0;
    function draw() {
      const torque = WR * R - WL * L; target = -Math.max(-14, Math.min(14, torque * 5)) * D2R;
      heavy.position.set(-L * STEP, 0.6, 0); light.position.set(R * STEP, 0.44, 0);
      msg.textContent = torque === 0 ? "⚖️ Balanced!" : torque > 0 ? "The light rock side is down." : "The heavy rock side is down.";
      if (torque === 0) { api.sfx("good"); api.found(); api.coach(`Balanced! The 2 kg rock is ${L} step${L > 1 ? "s" : ""} out and the 1 kg rock is ${R} steps out. Twice the weight, half the distance!`); }
    }
    d.frame = (dt) => { ang += (target - ang) * Math.min(1, dt * 5); plank.rotation.z = ang; };
    ctl.append(el("b", {}, "Heavy rock (2 kg): steps from middle"), chips(["1", "2", "3", "4"], L - 1, (k) => { L = k + 1; ctl.querySelectorAll(".chips")[0].querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", i === k)); draw(); }, { label: "heavy rock position" }));
    ctl.append(el("b", {}, "Light rock (1 kg): steps from middle"), chips(["1", "2", "3", "4"], R - 1, (k) => { R = k + 1; ctl.querySelectorAll(".chips")[1].querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", i === k)); draw(); }, { label: "light rock position" }));
    draw(); d.start();
  });
})();
