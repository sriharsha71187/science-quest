/* Science Quest — 3D versions of Heat It Up and Umbrella Engineer.
 * Same missions, controls and finish rules as js/labs-matter.js; without
 * WebGL the 2D versions run.
 */
(function () {
  const { el, chips, anim } = window.Lab;
  const up = (id, fn) => window.Sq3D.upgrade(id, fn);

  // ------------------------------------------------------------- Heat It Up
  up("heat", function (root, api) {
    const S = window.Sq3D;
    const ITEMS = [
      { n: "Ice cube", s: ["🧊 Ice (solid)", "💧 Water (liquid)", "♨️ Steam (gas)"], rev: true, k: "ice" },
      { n: "Chocolate", s: ["🍫 Chocolate bar", "🫕 Melted chocolate"], rev: true, k: "choc" },
      { n: "Crayon", s: ["🖍️ Crayon", "🌈 Melted wax"], rev: true, k: "crayon" },
      { n: "Egg", s: ["🥚 Raw egg", "🍳 Cooked egg"], rev: false, k: "egg" },
      { n: "Bread", s: ["🍞 Bread", "🥪 Toast", "⬛ Burnt toast"], rev: false, k: "bread" },
      { n: "Popcorn kernel", s: ["🌽 Kernel", "🍿 Popcorn"], rev: false, k: "corn" },
    ];
    let pick = 0; const lvl = ITEMS.map(() => 0); const tried = ITEMS.map(() => ({ heat: false, coolBack: false, coolStuck: false }));
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><p class="lab-hint msg" aria-live="polite"></p>
      <div class="sort"><div><b>Can go back ↩️</b><p class="c1">…</p></div><div><b>Changed for good 🚫</b><p class="c2">…</p></div></div>`;
    root.append(stage, ctl);
    const msg = stage.querySelector(".msg");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A pan on a stove", target: [0, 0.8, 0], dist: 7.5, pitch: 0.55, bg: 0xfff1e6 });
    api.track(d.stop);
    const T = d.T;
    d.put(null, d.box(7, 0.4, 4.4, 0xf4f1ec, { roughness: 0.5 }), 0, -0.2, 0);
    const coil = d.mesh(new T.TorusGeometry(1.1, 0.07, 8, 48), d.mat(0x3a3f4a, { emissive: 0xff4a1c, emissiveIntensity: 0 })); coil.rotation.x = Math.PI / 2; d.put(null, coil, 0, 0.05, 0);
    const coil2 = d.mesh(new T.TorusGeometry(0.65, 0.07, 8, 40), coil.material); coil2.rotation.x = Math.PI / 2; d.put(null, coil2, 0, 0.05, 0);
    const pan = d.group(); pan.position.y = 0.12;
    const panGeo = new T.LatheGeometry([[0, 0], [1.45, 0], [1.6, 0.35], [1.55, 0.35], [1.4, 0.06], [0, 0.06]].map(([x, y]) => new T.Vector2(x, y)), 40);
    pan.add(d.mesh(panGeo, d.mat(0x2a2f3a, { metalness: 0.6, roughness: 0.35, side: T.DoubleSide })));
    const handle = d.box(1.6, 0.12, 0.22, 0x13213a); handle.position.set(2.3, 0.28, 0); pan.add(handle);
    const glowL = new T.PointLight(0xff7a3a, 0, 5, 1.5); glowL.position.set(0, 0.6, 0); d.scene.add(glowL);
    const thing = d.group(pan); thing.position.y = 0.06;
    const nameTag = d.tag(thing, "", 1.1, "big");
    // wisps of steam or smoke, and frost sparkles
    const PN = 40, puffs = new T.InstancedMesh(new T.SphereGeometry(0.12, 10, 8), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 1, depthWrite: false }), PN); d.scene.add(puffs);
    const P = []; const o3 = new T.Object3D();
    let heatFx = 0, coldFx = 0, smoke = false;
    const metal = (c, x) => d.mat(c, Object.assign({ roughness: 0.25 }, x || {}));
    function blob(r, c, x, seed) { const m = d.mesh(S.lumpy(r, seed || 5, 0.35), metal(c, x)); m.scale.y = 0.22; m.position.y = r * 0.2; return m; }
    function model(it, l) {
      thing.clear(); smoke = false;
      const add = (m) => thing.add(m);
      if (it.k === "ice") {
        if (l === 0) { const c = d.box(0.75, 0.75, 0.75, metal(0xcff1fb, { transparent: true, opacity: 0.8, roughness: 0.05 })); c.position.y = 0.38; c.rotation.y = 0.5; add(c); }
        if (l === 1) add(blob(0.9, 0x5ab8ff, { transparent: true, opacity: 0.75, roughness: 0.05 }));
        if (l === 2) { const b = blob(0.35, 0x5ab8ff, { transparent: true, opacity: 0.6 }); add(b); smoke = "steam"; }
      }
      if (it.k === "choc") {
        if (l === 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const c = d.box(0.36, 0.14, 0.36, metal(0x5a2e14, { roughness: 0.45 })); c.position.set((i - 1) * 0.38, 0.07, (j - 0.5) * 0.38); add(c); }
        if (l === 1) add(blob(0.85, 0x5a2e14, { roughness: 0.15 }, 8));
      }
      if (it.k === "crayon") {
        if (l === 0) { const g = new T.Group(); const b = d.cyl(0.13, 0.13, 1.0, 0x2a7de1, null, 16); b.rotation.z = Math.PI / 2; g.add(b); const tp = d.cone(0.13, 0.3, 0x2a7de1, null, 16); tp.rotation.z = -Math.PI / 2; tp.position.x = 0.65; g.add(tp); const w = d.cyl(0.135, 0.135, 0.5, 0xffffff, null, 16); w.rotation.z = Math.PI / 2; w.position.x = -0.1; g.add(w); g.position.y = 0.14; add(g); }
        if (l === 1) add(blob(0.75, 0x2a7de1, { roughness: 0.1 }, 12));
      }
      if (it.k === "egg") {
        if (l === 0) { const pts = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; pts.push(new T.Vector2(Math.sin(a) * 0.42 * (1 - 0.18 * Math.cos(a)), -Math.cos(a) * 0.55 + 0.55)); } const e = d.mesh(new T.LatheGeometry(pts, 28), 0xf3e2c7); e.rotation.z = Math.PI / 2; e.position.set(0.55, 0.42, 0); add(e); }
        if (l === 1) { add(blob(0.95, 0xffffff, { roughness: 0.6 }, 3)); const y = d.sph(0.3, 0xffb000, { roughness: 0.3 }); y.scale.y = 0.55; y.position.set(0.1, 0.18, 0); add(y); }
      }
      if (it.k === "bread") {
        const sh = new T.Shape(); sh.moveTo(-0.6, -0.55); sh.lineTo(0.6, -0.55); sh.lineTo(0.6, 0.3); sh.absarc(0.3, 0.32, 0.32, 0, Math.PI, false); sh.absarc(-0.3, 0.32, 0.32, 0, Math.PI, false); sh.lineTo(-0.6, -0.55);
        const col = [0xf3d9a4, 0xc98a3c, 0x2a1d14][l];
        const m = d.mesh(new T.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 2 }), d.mat(col, { roughness: 0.95 }));
        m.rotation.x = -Math.PI / 2; m.position.y = 0.05; add(m); if (l === 2) smoke = "smoke";
      }
      if (it.k === "corn") {
        if (l === 0) { const k = d.mesh(S.lumpy(0.14, 2, 0.2), 0xf0b13a); k.position.y = 0.12; add(k); }
        if (l === 1) for (let i = 0; i < 7; i++) { const p = d.mesh(S.lumpy(0.17, 30 + i, 0.6), 0xfff6dc, { flatShading: true }); const a = i * 0.9; p.position.set(Math.cos(a) * 0.22 * (i % 3), 0.2 + (i % 2) * 0.18, Math.sin(a) * 0.22 * (i % 3)); add(p); }
      }
      nameTag.textContent = it.s[l].replace(/^\S+ /, "");
    }
    function burst(kind) { for (let i = 0; i < 14; i++) P.push({ x: (Math.random() - 0.5) * 1.2, y: 0.4, z: (Math.random() - 0.5) * 1.2, v: 0.6 + Math.random() * 0.8, a: 1, kind }); }
    d.frame = (dt) => {
      heatFx = Math.max(0, heatFx - dt * 0.5); coldFx = Math.max(0, coldFx - dt * 0.6);
      coil.material.emissiveIntensity = heatFx * 2.2; glowL.intensity = heatFx * 4;
      d.scene.background.setRGB(1, 0.945 - coldFx * 0.05 + heatFx * 0.0, 0.9 + coldFx * 0.1);
      if (smoke && Math.random() < dt * 8) P.push({ x: (Math.random() - 0.5) * 0.6, y: 0.4, z: (Math.random() - 0.5) * 0.6, v: 0.5 + Math.random() * 0.5, a: 1, kind: smoke });
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.y += p.v * dt; p.x += Math.sin(p.y * 3 + i) * dt * 0.2; p.a -= dt * 0.45; if (p.a <= 0) P.splice(i, 1); }
      while (P.length > PN) P.shift();
      for (let i = 0; i < PN; i++) {
        const p = P[i];
        if (p) { o3.position.set(p.x, p.y, p.z); o3.scale.setScalar(p.kind === "frost" ? 0.5 : 0.7 + (1 - p.a) * 1.4); } else o3.scale.setScalar(0);
        o3.updateMatrix(); puffs.setMatrixAt(i, o3.matrix);
      }
      puffs.instanceMatrix.needsUpdate = true;
      const any = P[0]; puffs.material.color.set(any && any.kind === "smoke" ? 0x6f6f6f : any && any.kind === "frost" ? 0xbfe6ff : 0xffffff);
    };
    function draw(m) {
      model(ITEMS[pick], lvl[pick]);
      msg.textContent = m || "Heat it up, then cool it down. Does it go back?";
      stage.querySelector(".c1").textContent = ITEMS.filter((x, i) => x.rev && tried[i].coolBack).map((x) => x.s[0].split(" ")[0]).join(" ") || "…";
      stage.querySelector(".c2").textContent = ITEMS.filter((x, i) => !x.rev && tried[i].coolStuck).map((x) => x.s[0].split(" ")[0]).join(" ") || "…";
      ctl.innerHTML = "";
      ctl.append(chips(ITEMS.map((x) => x.s[0].split(" ")[0] + " " + x.n), pick, (k) => { pick = k; draw(); }, { label: "items" }));
      const row = el("div", { cls: "btn-row" });
      const hot = el("button", { cls: "btn tang", type: "button" }, "🔥 Heat");
      const cold = el("button", { cls: "btn sky", type: "button" }, "❄️ Cool");
      hot.addEventListener("click", () => {
        const it = ITEMS[pick]; heatFx = 1;
        if (lvl[pick] < it.s.length - 1) { lvl[pick]++; tried[pick].heat = true; api.sfx("sizzle"); burst(it.k === "bread" && lvl[pick] === 2 ? "smoke" : "steam"); draw(`It became: ${it.s[lvl[pick]].replace(/^\S+ /, "")}.`); }
        else draw("It can't change any more. Try cooling it!");
      });
      cold.addEventListener("click", () => {
        const it = ITEMS[pick];
        if (lvl[pick] === 0) { draw("It's already cool. Heat it first!"); return; }
        coldFx = 1; heatFx = 0; burst("frost");
        if (it.rev) { lvl[pick]--; tried[pick].coolBack = true; api.sfx("good"); draw(`It went back to: ${it.s[lvl[pick]].replace(/^\S+ /, "")}. That change is reversible!`); }
        else { tried[pick].coolStuck = true; api.sfx("bad"); draw(`Brrr... it's cold, but it's still ${it.s[lvl[pick]].replace(/^\S+ /, "").toLowerCase()}. That change can't be undone!`); }
        const back = tried.filter((t) => t.coolBack).length, stuck = tried.filter((t) => t.coolStuck).length;
        if (back >= 1 && stuck >= 1 && back + stuck >= 3) api.found();
      });
      row.append(hot, cold); ctl.append(row);
    }
    draw(); d.start();
  });

  // ------------------------------------------------------ Umbrella Engineer
  up("umbrella", function (root, api) {
    const S = window.Sq3D;
    const MATS = [
      { e: "🧻", n: "Paper towel", wet: false, bend: true, strong: false, c: 0xffffff, x: { roughness: 1 } },
      { e: "👕", n: "Cotton cloth", wet: false, bend: true, strong: true, c: 0x8fc3f0, x: { roughness: 1 } },
      { e: "🥫", n: "Foil", wet: true, bend: false, strong: false, c: 0xdfe5ec, x: { metalness: 0.9, roughness: 0.25 } },
      { e: "🛍️", n: "Plastic", wet: true, bend: true, strong: true, c: 0xe2392d, x: { roughness: 0.15, transparent: true, opacity: 0.8 } },
    ];
    const TESTS = [["💧", "Water test", "wet", "Keeps water out?"], ["🤸", "Bend test", "bend", "Folds without cracking?"], ["💪", "Pull test", "strong", "Strong, won't rip?"]];
    let mat = 0, busy = false; const res = MATS.map(() => ({}));
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><p class="lab-hint msg" aria-live="polite"></p><div class="tbl"></div>`;
    root.append(stage, ctl);
    const msg = stage.querySelector(".msg"), tbl = stage.querySelector(".tbl");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A test stand holding a sheet of material", target: [0, 1.5, 0], dist: 8, pitch: 0.4, yaw: 0.3, bg: 0xe8f1fa });
    api.track(d.stop);
    const T = d.T;
    d.put(null, d.box(7, 0.3, 4, 0xd2b48c, { roughness: 0.9 }), 0, -0.15, 0);
    [-1.7, 1.7].forEach((x) => d.put(null, d.box(0.18, 1.6, 0.18, 0x6f84a5, { metalness: 0.5 }), x, 0.8, 0));
    // the sheet is two halves so it can rip apart down the middle
    const W = 1.6, Dp = 1.8, SEG = 16;
    const halves = [-1, 1].map((sd) => {
      const g = new T.PlaneGeometry(W, Dp, SEG, SEG); g.rotateX(-Math.PI / 2); g.translate(sd * W / 2, 0, 0);
      const m = d.mesh(g, 0xffffff, { side: T.DoubleSide }); m.position.y = 1.62; d.scene.add(m);
      const clamp = d.box(0.3, 0.2, 0.5, 0x13213a); d.put(null, clamp, sd * 1.7, 1.66, 0);
      return { m, g, base: g.attributes.position.array.slice(), sd, clamp };
    });
    const cup = d.group(); cup.position.set(0, 3.2, 0); cup.visible = false;
    d.put(cup, d.cyl(0.28, 0.2, 0.45, 0x2a7de1), 0, 0, 0);
    const DN = 30, drops = new T.InstancedMesh(new T.SphereGeometry(0.07, 10, 8), new T.MeshStandardMaterial({ color: 0x3aa0ec, roughness: 0.05 }), DN); d.scene.add(drops);
    const o3 = new T.Object3D();
    let test = null, tt = 0, wetness = 0, crease = 0, sag = 0, bend = 0, gap = 0, stretch = 0; const D = [];
    function looks() {
      const m = MATS[mat];
      halves.forEach((h) => { h.m.material = d.mat(m.c, Object.assign({ side: T.DoubleSide }, m.x)); });
      wetness = crease = sag = bend = gap = stretch = 0; shape();
    }
    function shape() {
      const m = MATS[mat];
      halves.forEach((h) => {
        const p = h.g.attributes.position, b = h.base;
        for (let i = 0; i < p.count; i++) {
          const x = b[i * 3], z = b[i * 3 + 2];
          const nx = x / W; // -1..1 across the whole sheet
          let y = -sag * (1 - nx * nx) * 0.5 - bend * Math.max(0, 1 - Math.abs(nx) * 2) * 0.0;
          // bending folds the sheet up around the middle line
          const fold = bend * (Math.abs(nx) * 1.2);
          y += fold;
          if (crease) y += crease * 0.05 * Math.sin(x * 23 + z * 17) * Math.cos(z * 11);
          p.setXYZ(i, x * (1 + stretch * 0.08) + h.sd * gap, y, z);
        }
        p.needsUpdate = true; h.g.computeVertexNormals();
        h.clamp.position.x = h.sd * (1.7 + gap + stretch * 0.15);
        const wc = new T.Color(m.c).lerp(new T.Color(0x6f84a5), wetness * 0.45);
        h.m.material.color.copy(wc);
      });
    }
    function run(key) {
      if (busy) return; busy = true; test = key; tt = 0; const m = MATS[mat];
      cup.visible = key === "wet"; D.length = 0;
      anim(api, (dt) => {
        tt += dt;
        if (key === "wet") {
          if (tt < 1.6 && Math.random() < dt * 14) D.push({ x: (Math.random() - 0.5) * 0.3, y: 3, z: (Math.random() - 0.5) * 0.3, vx: 0, vy: 0, on: false });
          D.forEach((p) => {
            if (!p.on) { p.vy -= 9 * dt; p.y += p.vy * dt; if (p.y <= 1.66 - sag * 0.5) { if (m.wet) { p.on = true; p.vy = 0; p.vx = (Math.random() < 0.5 ? -1 : 1) * 1.2; } else { p.dead = true; wetness = Math.min(1, wetness + 0.06); sag = Math.min(0.5, sag + 0.02); } } }
            else { p.x += p.vx * dt; p.y = 1.7 - sag * 0.5; if (Math.abs(p.x) > W) { p.on = false; p.vy = -1; } }
            if (p.y < 0) p.dead = true;
          });
          for (let i = D.length - 1; i >= 0; i--) if (D[i].dead) D.splice(i, 1);
        }
        if (key === "bend") { const k = tt < 1 ? tt : tt < 1.6 ? 1 : Math.max(0, 1 - (tt - 1.6) * 1.5); bend = k * 0.9; if (!m.bend && tt > 1.6) { bend = Math.max(bend, 0.35); crease = 1; } }
        if (key === "strong") { stretch = Math.min(1, tt); if (!m.strong && tt > 0.8) gap = Math.min(0.6, (tt - 0.8) * 1.2); if (m.strong && tt > 1.4) stretch = Math.max(0, 1 - (tt - 1.4) * 2); }
        shape();
        if (tt > 2.4) { busy = false; cup.visible = false; finish(key); return false; }
      });
    }
    d.frame = () => {
      for (let i = 0; i < DN; i++) { const p = D[i]; if (p) { o3.position.set(p.x, p.y, p.z); o3.scale.setScalar(1); } else o3.scale.setScalar(0); o3.updateMatrix(); drops.setMatrixAt(i, o3.matrix); }
      drops.instanceMatrix.needsUpdate = true;
    };
    function table() {
      tbl.innerHTML = `<table class="data"><thead><tr><th>Material</th>${TESTS.map((t) => `<th>${t[0]} ${t[3]}</th>`).join("")}</tr></thead><tbody>
      ${MATS.map((m, i) => `<tr class="${i === mat ? "sel" : ""}"><td>${m.e} ${m.n}</td>${TESTS.map((t) => `<td>${res[i][t[2]] == null ? "" : res[i][t[2]] ? "✅ Yes" : "❌ No"}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    }
    function finish(key) {
      const m = MATS[mat], ok = m[key]; res[mat][key] = ok; api.sfx(ok ? "good" : "bad");
      const say = { wet: ok ? "The water beads up and rolls off!" : "Splotch! It soaked up the water.", bend: ok ? "It bends and springs back." : "Crinkle! It creased and won't unfold nicely.", strong: ok ? "Tug! It held strong." : "Rrrip! It tore." };
      msg.textContent = `${m.e} ${m.n}: ${say[key]}`; table();
      const full = res.filter((r) => Object.keys(r).length === 3).length;
      if (full >= 3) { api.found(); api.coach("Look at your data table. Which material got ✅ on every test?"); }
    }
    function ui() {
      ctl.innerHTML = "";
      ctl.append(chips(MATS.map((m) => m.e + " " + m.n), mat, (k) => { if (busy) return; mat = k; looks(); table(); ui(); msg.textContent = "Pick a material and run each test. Fill in the data table!"; }, { label: "materials" }));
      const row = el("div", { cls: "btn-row" });
      TESTS.forEach((t) => { const b = el("button", { cls: "btn sky", type: "button" }, t[0] + " " + t[1]); b.addEventListener("click", () => { looks(); run(t[2]); }); row.append(b); });
      ctl.append(row);
    }
    msg.textContent = "Pick a material and run each test. Fill in the data table!";
    looks(); table(); ui(); d.start();
  });
})();
