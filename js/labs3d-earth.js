/* Science Quest — 3D versions of the Earth & Weather labs (Water Cycle, Mudslide).
 * Same missions, controls and finish rules as js/labs-earth.js, drawn as
 * little 3D dioramas. Without WebGL the 2D versions run.
 */
(function () {
  const { el, chips, anim } = window.Lab;
  const up = (id, fn) => window.Sq3D.upgrade(id, fn);

  // ------------------------------------------------------------- Water Cycle
  up("watercycle", function (root, api) {
    const S = window.Sq3D;
    let heat = 0.2, cloud = 0.1, wind = 0, vapors = [], drops = [], river = 0, cx = 110;
    const seen = { evaporation: false, condensation: false, precipitation: false, collection: false };
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div>
      <div class="stages">${Object.keys(seen).map((k) => `<span class="stage-pill" data-k="${k}">${k[0].toUpperCase() + k.slice(1)}</span>`).join("")}</div>`;
    root.append(stage, ctl);
    const d = S.stage(stage.querySelector(".gl-box"), { label: "Ocean, mountain and sky", target: [0.3, 2.6, 0], dist: 17, pitch: 0.22, bg: 0xbfe6ff, shadow: 10 });
    api.track(d.stop);
    const T = d.T;
    // the 2D lab worked in a 400 x 240 picture; keep its numbers and map them here
    const X = (x) => (x - 200) / 25, Y = (y) => (200 - y) / 25;

    d.ground(18, 8, 0x6cc24a).position.x = 0;
    const sea = d.box(9.4, 0.5, 7.6, d.mat(0x2f86e6, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9 }));
    d.put(null, sea, -4.3, 0.0, 0); sea.castShadow = false;
    const sand = d.box(1.2, 0.35, 7.6, 0xe8d39a); d.put(null, sand, 1.0, 0.02, 0); sand.castShadow = false;
    const mtn = d.mesh(new T.ConeGeometry(3.1, 5.4, 8, 3), 0x8c8f9c, { flatShading: true, roughness: 0.9 }); d.put(null, mtn, 4.2, 2.7, -0.6);
    const cap = d.mesh(new T.ConeGeometry(1.0, 1.75, 8), 0xffffff, { flatShading: true }); d.put(null, cap, 4.2, 4.55, -0.6);
    const mtn2 = d.mesh(new T.ConeGeometry(2.2, 3.8, 7, 2), 0x7b7f8c, { flatShading: true, roughness: 0.9 }); d.put(null, mtn2, 7, 1.9, 0.6);
    const cap2 = d.mesh(new T.ConeGeometry(0.6, 0.95, 7), 0xffffff, { flatShading: true }); d.put(null, cap2, 7, 3.3, 0.6);
    for (let i = 0; i < 5; i++) { const t = d.group(); t.position.set(1.8 + i * 0.5, 0, 2.2 - (i % 2) * 0.6); d.put(t, d.cyl(0.07, 0.09, 0.45, 0x8a5a2b), 0, 0.22, 0); d.put(t, d.mesh(new T.IcosahedronGeometry(0.32, 0), 0x2f9a46, { flatShading: true }), 0, 0.65, 0); }
    // the river from the mountain back to the sea
    const path = new T.CatmullRomCurve3([[4.2, 0.6, 1.6], [3.3, 0.22, 2.0], [2.2, 0.16, 1.6], [0.9, 0.12, 1.2], [-0.2, 0.12, 1.0]].map((p) => new T.Vector3(...p)));
    const riv = d.mesh(new T.TubeGeometry(path, 40, 0.16, 8), d.mat(0x3aa0ec, { roughness: 0.2, transparent: true, opacity: 0.35 })); riv.castShadow = false; d.scene.add(riv);
    // sun
    const sun = new T.Mesh(new T.SphereGeometry(0.9, 32, 16), new T.MeshBasicMaterial({ color: 0xffd34d })); sun.position.set(-6.2, 6.6, -2.5); d.scene.add(sun);
    const halo = S.glow(0xffb02e, 4); halo.position.copy(sun.position); d.scene.add(halo);
    // vapor, cloud, rain
    const VN = 160, vap = new T.InstancedMesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, roughness: 1 }), VN); d.scene.add(vap);
    const cl = d.group(); const puffs = [[0, 0, 0, 0.9], [0.85, -0.1, 0.2, 0.7], [-0.85, -0.15, 0.1, 0.65], [0.3, 0.45, -0.1, 0.65], [-0.35, 0.35, 0.3, 0.55]];
    const cMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    puffs.forEach(([x, y, z, r], i) => { const m = new T.Mesh(S.lumpy(r, 20 + i, 0.15), cMat); m.position.set(x, y, z); m.castShadow = true; cl.add(m); });
    const RN = 220, rain = new T.InstancedMesh(new T.CylinderGeometry(0.025, 0.025, 0.28, 4), new T.MeshStandardMaterial({ color: 0x1d6fc4, emissive: 0x0b3a70 }), RN); d.scene.add(rain);
    const o3 = new T.Object3D();

    const heatRow = el("label", { cls: "slider heat" }, `<span>☀️ Sun's heat</span>`);
    const hs = el("input", { type: "range", min: "0", max: "100", value: "20", "aria-label": "Sun's heat" });
    hs.addEventListener("input", () => { heat = hs.value / 100; });
    heatRow.append(hs);
    const blow = el("button", { cls: "btn sky", type: "button" }, "🌬️ Blow the cloud to the mountain");
    blow.addEventListener("click", () => { wind = 1; });
    ctl.append(heatRow, blow, el("p", { cls: "lab-hint" }, "Drag the picture to look around."));
    function mark(k) {
      if (seen[k]) return; seen[k] = true; api.sfx("good");
      stage.querySelector(`[data-k="${k}"]`).classList.add("on");
      const tips = { evaporation: "Evaporation! The Sun turns ocean water into invisible water vapor that rises.", condensation: "Condensation! High up it's cold, so the vapor turns into tiny drops: a cloud.", precipitation: "Precipitation! Over the cold mountain the drops get heavy and fall.", collection: "Collection! The rain runs down the river back to the ocean." };
      api.coach(tips[k]);
      if (Object.values(seen).every(Boolean)) setTimeout(() => api.found(), 1800);
    }
    let fullSaid = false;
    d.frame = (dt, t) => {
      // the water cycle itself, exactly as in the 2D lab
      if (Math.random() < heat * dt * 14) vapors.push({ x: 20 + Math.random() * 190, y: 194, z: (Math.random() - 0.5) * 5, a: 1 });
      vapors.forEach((v) => { v.y -= dt * 40; v.x += (cx - v.x) * dt * 0.4; v.z *= 1 - dt * 0.4; v.a -= dt * 0.25; if (v.y < 70) { v.a = 0; cloud = Math.min(1, cloud + 0.02); } });
      vapors = vapors.filter((v) => v.a > 0).slice(-VN);
      if (vapors.length > 3) mark("evaporation");
      if (cloud > 0.35) mark("condensation");
      if (wind) { cx = Math.min(310, cx + dt * 70); if (cx >= 310) wind = 0; }
      const overMountain = cx > 270;
      if (overMountain && cloud > 0.3) {
        if (Math.random() < dt * 30 * cloud) drops.push({ x: cx - 40 + Math.random() * 80, y: 80, z: (Math.random() - 0.5) * 1.6 });
        cloud = Math.max(0, cloud - dt * 0.05);
        mark("precipitation");
      }
      if (!overMountain && cloud >= 1 && !fullSaid) { fullSaid = true; api.coach("The cloud is full! Blow it over the cold mountain."); }
      drops.forEach((p) => { p.y += dt * 160; if (p.y > 150) { p.dead = true; river = Math.min(1, river + 0.01); } });
      drops = drops.filter((p) => !p.dead).slice(-RN);
      if (river > 0.25) mark("collection");
      if (cloud < 0.05 && cx > 270 && !wind) cx = Math.max(110, cx - dt * 30);
      // draw it
      const k = 0.75 + heat * 0.6; sun.scale.setScalar(k); halo.scale.setScalar(4 * k); halo.material.opacity = 0.5 + heat * 0.5;
      d.sun.intensity = 1.6 + heat * 1.2;
      for (let i = 0; i < VN; i++) { const v = vapors[i]; if (v) { o3.position.set(X(v.x), Y(v.y), v.z); o3.scale.setScalar(0.6 + v.a * 0.6); } else o3.scale.setScalar(0); o3.updateMatrix(); vap.setMatrixAt(i, o3.matrix); }
      vap.instanceMatrix.needsUpdate = true;
      cl.visible = cloud > 0.05;
      cl.position.set(X(cx), Y(58), 0); cl.scale.setScalar(0.5 + cloud * 0.9);
      const g = 1 - cloud * 0.38; cMat.color.setRGB(g, g, g + 0.04 > 1 ? 1 : g + 0.04);
      for (let i = 0; i < RN; i++) { const p = drops[i]; if (p) { o3.position.set(X(p.x), Y(p.y), p.z); o3.scale.setScalar(1); } else o3.scale.setScalar(0); o3.updateMatrix(); rain.setMatrixAt(i, o3.matrix); }
      rain.instanceMatrix.needsUpdate = true;
      riv.material.opacity = 0.3 + river * 0.7; riv.scale.y = 1;
      sea.position.y = Math.sin(t * 1.2) * 0.02;
    };
    d.start();
  });

  // ---------------------------------------------------------------- Erosion
  up("erosion", function (root, api) {
    const S = window.Sq3D;
    const COVERS = [["🟫", "Bare dirt", 0.85], ["🌿", "Plants and roots", 0.15], ["🧱", "Rock wall", 0.35]];
    let cover = 0, raining = false, lost = 0; const results = {};
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><div class="bars"></div>`;
    root.append(stage, ctl);
    const bars = stage.querySelector(".bars");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A hill in the rain", target: [0, 1.1, 0], dist: 12.5, pitch: 0.38, bg: 0xd6efff });
    api.track(d.stop);
    const T = d.T, r = S.rng(4);
    d.ground(14, 9, 0x6cc24a);
    // the hill: a mound whose height drops as soil washes away
    const geo = new T.PlaneGeometry(9, 6, 72, 48); geo.rotateX(-Math.PI / 2);
    const base = geo.attributes.position.array.slice();
    const hill = d.mesh(geo, 0xa0703c, { roughness: 0.95, flatShading: false }); d.scene.add(hill);
    const height = (x, z) => 3 * (1 - lost * 0.6) * Math.exp(-(x * x) / (5.5 * (1 + lost * 0.9)) - (z * z) / 2.6);
    function shape() {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, height(x, z) + 0.005); }
      p.needsUpdate = true; geo.computeVertexNormals();
      mud.scale.set(0.3 + lost * 2.6, 1, 0.3 + lost * 1.4); mud.visible = lost > 0.01;
      bushes.forEach((b) => { b.position.y = height(b.position.x, b.position.z) + 0.12; });
      walls.forEach((w) => { w.position.y = height(w.position.x, 0) * 0.55; });
    }
    const mud = d.cyl(1, 1, 0.08, 0x6b4524, { roughness: 1 }); d.put(null, mud, 0, 0.04, 2.6); mud.castShadow = false;
    const bushes = [];
    for (let i = 0; i < 44; i++) {
      const x = (r() - 0.5) * 6.4, z = (r() - 0.5) * 3.4;
      const b = d.mesh(new T.IcosahedronGeometry(0.22 + r() * 0.16, 0), r() < 0.5 ? 0x2f9a46 : 0x3fb456, { flatShading: true });
      b.position.set(x, 0, z); d.scene.add(b); bushes.push(b);
    }
    const walls = [-1.9, 1.9].map((x) => { const w = d.box(0.35, 1.3, 3.6, 0x9aa5b5, { flatShading: true }); w.position.set(x, 0, 0); w.rotation.z = x < 0 ? 0.35 : -0.35; d.scene.add(w); return w; });
    const RN = 260, rain = new T.InstancedMesh(new T.CylinderGeometry(0.02, 0.02, 0.3, 4), new T.MeshStandardMaterial({ color: 0x1d6fc4 }), RN);
    rain.visible = false; d.scene.add(rain);
    const drops = Array.from({ length: RN }, () => ({ x: (r() - 0.5) * 11, y: r() * 7, z: (r() - 0.5) * 6 }));
    const o3 = new T.Object3D(), sky = new T.Color(0xd6efff), storm = new T.Color(0x8fa4ba);
    function showCover() { bushes.forEach((b) => (b.visible = cover === 1)); walls.forEach((w) => (w.visible = cover === 2)); }
    function drawBars() {
      bars.innerHTML = COVERS.map((c, i) => results[i] != null ? `<div class="bar-row"><span>${c[0]} ${c[1]}</span><span class="bar"><i style="width:${Math.round(results[i] * 100)}%;background:#a0703c"></i></span><b>${Math.round(results[i] * 100)}% washed away</b></div>` : "").join("");
    }
    function ui() {
      ctl.innerHTML = "";
      ctl.append(chips(COVERS.map((c) => c[0] + " " + c[1]), cover, (k) => { if (raining) return; cover = k; lost = 0; showCover(); shape(); ui(); }, { label: "hill cover" }));
      const b = el("button", { cls: "btn sky", type: "button" }, "🌧️ Make a rainstorm");
      b.addEventListener("click", rainstorm); ctl.append(b);
    }
    function rainstorm() {
      if (raining) return; raining = true; let t = 0; api.sfx("rain"); lost = 0; rain.visible = true;
      anim(api, (dt) => {
        t += dt; lost = Math.min(1, t / 3) * COVERS[cover][2]; shape();
        if (t >= 3) {
          raining = false; rain.visible = false; results[cover] = COVERS[cover][2]; drawBars(); ui();
          const n = Object.keys(results).length;
          if (n >= 2) api.found();
          api.coach(n < 2 ? "Now try a different hill cover in the same storm. That's a fair test!" : "Compare the bars. Which cover held the soil best?");
          return false;
        }
      });
    }
    d.frame = (dt) => {
      d.scene.background.lerp(raining ? storm : sky, Math.min(1, dt * 3));
      d.sun.intensity += ((raining ? 0.6 : 2.1) - d.sun.intensity) * Math.min(1, dt * 3);
      if (!rain.visible) return;
      drops.forEach((p, i) => { p.y -= dt * 9; if (p.y < height(p.x, p.z)) p.y += 7; o3.position.set(p.x, p.y, p.z); o3.rotation.z = 0.15; o3.updateMatrix(); rain.setMatrixAt(i, o3.matrix); });
      rain.instanceMatrix.needsUpdate = true;
    };
    showCover(); shape(); drawBars(); ui(); d.start();
  });
})();
