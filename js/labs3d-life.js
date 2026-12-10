/* Science Quest — 3D versions of the Living Things labs.
 * Sprout Lab, Food Chain Builder, Beak Buffet and Heartbeat Lab. Same
 * missions, controls and finish rules as js/labs-life.js; without WebGL the
 * 2D versions run.
 */
(function () {
  const { el, chips, anim } = window.Lab;
  const up = (id, fn) => window.Sq3D.upgrade(id, fn);

  // ---------------------------------------------------------------- Sprout Lab
  up("sprout", function (root, api) {
    const S = window.Sq3D;
    const pots = [{ sun: true, water: true }, { sun: false, water: true }, { sun: true, water: false }];
    let day = 0, growing = false;
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div>`;
    root.append(stage, ctl);
    const d = S.stage(stage.querySelector(".gl-box"), { label: "Three pots growing", target: [0, 1.7, 0], dist: 11, pitch: 0.2, bg: 0xe9f6ff, shadow: 7 });
    api.track(d.stop);
    const T = d.T;
    d.ground(12, 5, 0xe8dcc6);
    const dayTag = el("span", { cls: "gl-day" }, "Day 0"); stage.querySelector(".gl-box").append(dayTag);
    const potShape = [[0, 0], [0.42, 0], [0.55, 0.75], [0.62, 0.78], [0.62, 0.92], [0, 0.92]].map(([x, y]) => new T.Vector2(x, y));
    const cells = pots.map((p, i) => {
      const x = (i - 1) * 3.1, c = d.group(); c.position.x = x;
      const back = d.box(2.7, 3.6, 0.15, 0xffffff); d.put(c, back, 0, 1.8, -1.2);
      const sideL = d.box(0.12, 3.6, 2.4, 0xd8cdb8); d.put(c, sideL, -1.35, 1.8, 0);
      const sideR = d.box(0.12, 3.6, 2.4, 0xd8cdb8); d.put(c, sideR, 1.35, 1.8, 0);
      const pot = d.mesh(new T.LatheGeometry(potShape, 24), 0xc8643b, { roughness: 0.85 }); c.add(pot);
      const soil = d.cyl(0.58, 0.58, 0.06, 0x5a3a1e, { roughness: 1 }); d.put(c, soil, 0, 0.88, 0);
      const sun = d.sph(0.28, d.mat(0xffd34d, { emissive: 0xffb000, emissiveIntensity: 0.9 })); d.put(c, sun, 0.8, 3.1, -0.9);
      const lamp = new T.PointLight(0xfff0c0, 6, 6, 1.5); lamp.position.set(0.6, 2.9, 0.2); c.add(lamp);
      const plant = d.group(c); plant.position.y = 0.9;
      const tg = d.group(c); tg.position.set(0, 0, 1.3); const tag = d.tag(tg, "", 0.05);
      return { c, back, sideL, sideR, soil, sun, lamp, plant, tag };
    });
    function grow(cell, p, dd) {
      cell.plant.clear();
      const t = dd / 7;
      if (dd === 0) { const seed = d.sph(0.1, 0x8a5a2b); seed.scale.y = 0.7; cell.plant.add(seed); return; }
      let h, col, leaves = 2, droop = 0;
      if (p.sun && p.water) { h = 20 + 90 * t; col = 0x2f9a46; leaves = 2 + Math.floor(t * 4); }
      else if (!p.sun && p.water) { h = 25 + 115 * t; col = t > 0.6 ? 0xd9cf6a : 0x9ccf5a; leaves = 1 + Math.floor(t * 2); }
      else if (p.sun && !p.water) { h = 18 + 12 * Math.min(t, 0.3); col = t > 0.4 ? 0xa07a3a : 0x7fb04a; droop = Math.min(1, t * 1.6); leaves = 2; }
      else { h = t > 0.2 ? 10 : 0; col = 0x9a8060; droop = 1; leaves = h ? 1 : 0; }
      if (!h) return;
      const H = h / 60, thick = p.sun && p.water ? 0.06 : 0.035;
      const curve = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(droop * 0.25, H * 0.7, 0), new T.Vector3(droop * 0.45, H * (1 - droop * 0.45), 0.05));
      cell.plant.add(d.mesh(new T.TubeGeometry(curve, 16, thick, 6), col));
      for (let i = 0; i < leaves; i++) {
        const u = 0.35 + 0.6 * (i / Math.max(1, leaves)), pt = curve.getPoint(u), side = i % 2 ? 1 : -1, sz = p.sun && p.water ? 0.28 : 0.17;
        const lf = d.sph(sz, col, null, 12); lf.scale.set(1, 0.3, 0.55);
        lf.position.set(pt.x + side * sz * 0.85, pt.y - droop * 0.1, pt.z); lf.rotation.z = side * (0.4 - droop * 1.1); cell.plant.add(lf);
      }
    }
    function draw() {
      pots.forEach((p, i) => {
        const c = cells[i];
        c.back.material = d.mat(p.sun ? 0xfff6c9 : 0x2b3550); c.sideL.material = c.sideR.material = d.mat(p.sun ? 0xeadfc6 : 0x1f2740);
        c.sun.visible = p.sun; c.lamp.intensity = p.sun ? 6 : 0;
        c.soil.material = d.mat(p.water ? 0x4a2e16 : 0xb99a6b);
        c.tag.textContent = `Pot ${"ABC"[i]}: ${p.sun ? "☀️ sun" : "🌑 dark"}, ${p.water ? "💧 water" : "🚫 no water"}`;
        grow(c, p, day);
      });
      dayTag.textContent = `Day ${day}`;
      d.draw();
    }
    function ui() {
      ctl.innerHTML = "";
      pots.forEach((p, i) => {
        const row = el("div", { cls: "lab-row" });
        row.append(el("b", {}, "Pot " + "ABC"[i]));
        row.append(chips(["☀️ Sun", "🌑 Dark"], p.sun ? 0 : 1, (k) => { if (growing) return; p.sun = k === 0; day = 0; draw(); ui(); }, { label: "light for pot " + "ABC"[i] }));
        row.append(chips(["💧 Water", "🚫 No water"], p.water ? 0 : 1, (k) => { if (growing) return; p.water = k === 0; day = 0; draw(); ui(); }, { label: "water for pot " + "ABC"[i] }));
        ctl.append(row);
      });
      const go = el("button", { cls: "btn go", type: "button" }, day ? "↺ Plant again" : "▶ Grow for 7 days");
      go.addEventListener("click", start);
      ctl.append(go);
    }
    function start() {
      if (growing) return;
      if (day) { day = 0; draw(); ui(); return; }
      growing = true; let t = 0;
      anim(api, (dt) => {
        t += dt; const dd = Math.min(7, Math.floor(t * 2.2));
        if (dd !== day) { day = dd; draw(); api.sfx("tick"); }
        if (day >= 7) {
          growing = false; ui();
          const kinds = new Set(pots.map((p) => (p.sun ? "s" : "d") + (p.water ? "w" : "n")));
          if (kinds.size >= 2) api.found();
          api.coach(kinds.size === 1 ? "All three pots got the same thing. Try changing one pot!" : "Look closely: which pot is tall AND green? Which is pale, and which is droopy?");
          return false;
        }
      });
    }
    draw(); ui(); d.start();
  });

  // ---------------------------------------------------------- Food Chain lab
  up("foodchain", function (root, api) {
    const S = window.Sq3D;
    const CHAIN = [["☀️", "Sun"], ["🌾", "Grass"], ["🦗", "Grasshopper"], ["🐸", "Frog"], ["🐍", "Snake"], ["🦅", "Hawk"]];
    const COL = [0xffc928, 0x6cc24a, 0xa5d94a, 0x2fb24c, 0xe08a2a, 0x8a5a2b];
    const POP_ON = { Grass: 80, Grasshopper: 50, Frog: 30, Snake: 18, Hawk: 8 }, POP_OFF = { Grass: 30, Grasshopper: 92, Frog: 0, Snake: 6, Hawk: 5 };
    let built = [], frogs = true;
    const pool = St(CHAIN.map((_, i) => i));
    function St(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><div class="info"></div>`;
    root.append(stage, ctl);
    const info = stage.querySelector(".info");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "An energy pyramid you build from the Sun up", target: [0, 2.5, 0], dist: 13.5, pitch: 0.25, bg: 0xeaf7e6 });
    api.track(d.stop);
    const T = d.T;
    d.ground(12, 7, 0xcfe8c4);
    // the Sun floats beside the pyramid; each living thing is one layer
    const sun = d.sph(0.75, d.mat(0xffd34d, { emissive: 0xffb000, emissiveIntensity: 1 })); d.put(null, sun, -4.2, 4.4, -0.5);
    const halo = S.glow(0xffb02e, 3.5); halo.position.copy(sun.position); d.scene.add(halo);
    const sunTag = d.tag(sun, "☀️ Sun", 1.0);
    const tiers = CHAIN.slice(1).map((c, i) => {
      const m = d.box(1, 0.7, 2.2, COL[i + 1], { roughness: 0.6 }); m.position.set(0, 0.35 + i * 0.78, 0); m.visible = false; d.scene.add(m);
      const ghost = new T.Mesh(new T.BoxGeometry(1, 0.7, 2.2), new T.MeshBasicMaterial({ color: 0x6b8f5e, wireframe: true, transparent: true, opacity: 0.25 })); ghost.position.copy(m.position); d.scene.add(ghost);
      const tag = d.tag(m, c[0] + " " + c[1], 0.55);
      return { m, ghost, tag, w: 0.2, drop: 0, name: c[1] };
    });
    const SN = 14, sparks = new T.InstancedMesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshBasicMaterial({ color: 0xffe066 }), SN); d.scene.add(sparks);
    const o3 = new T.Object3D(); let tt = 0;
    d.frame = (dt) => {
      tt += dt;
      const done = built.length === CHAIN.length, pop = frogs ? POP_ON : POP_OFF;
      tiers.forEach((t, i) => {
        const have = i + 1 < built.length;
        t.m.visible = have && pop[t.name] > 0.5; t.ghost.visible = !have;
        const want = have ? 0.6 + (pop[t.name] / 100) * 6 : 0.2;
        t.w += (want - t.w) * Math.min(1, dt * 4); t.m.scale.x = Math.max(0.01, t.w);
        t.drop = Math.max(0, t.drop - dt * 6); t.m.position.y = 0.35 + i * 0.78 + t.drop;
        t.tag.textContent = (CHAIN[i + 1][0] + " " + CHAIN[i + 1][1]) + (done ? ` · ${pop[t.name]}` : "");
        t.tag.hidden = !have;
      });
      sunTag.hidden = built.length < 1;
      // energy sparks: Sun → grass → up the pyramid
      for (let i = 0; i < SN; i++) {
        if (built.length < 2) { o3.scale.setScalar(0); }
        else {
          const top = Math.min(built.length - 1, 5), u = ((tt * 0.35 + i / SN) % 1) * top; // 0..top
          if (u < 1) o3.position.set(-4.2 + 4.2 * u, 4.4 - 4.05 * u, -0.5 + 0.5 * u);
          else { const lvl = u - 1; o3.position.set(Math.sin(i * 2.3) * 0.4, 0.35 + lvl * 0.78, 1.15); }
          if (!frogs && u > 3) o3.scale.setScalar(0); else o3.scale.setScalar(1);
        }
        o3.updateMatrix(); sparks.setMatrixAt(i, o3.matrix);
      }
      sparks.instanceMatrix.needsUpdate = true;
    };
    function populations() {
      const v = frogs ? POP_ON : POP_OFF;
      const emo = { Grass: "🌾", Grasshopper: "🦗", Frog: "🐸", Snake: "🐍", Hawk: "🦅" };
      return `<div class="bars" role="img" aria-label="How many of each">${Object.keys(v).map((k) => `<div class="bar-row"><span>${emo[k]} ${k}</span><span class="bar"><i style="width:${v[k]}%;background:${k === "Frog" ? "#2fb24c" : "#2f86e6"}"></i></span></div>`).join("")}</div>`;
    }
    function draw() {
      const done = built.length === CHAIN.length;
      info.innerHTML = `<div class="chain" aria-live="polite">${CHAIN.map((c, i) => {
        const have = i < built.length;
        return (i ? `<span class="chain-arrow" aria-hidden="true">→</span>` : "") + `<span class="chain-slot${have ? " full" : ""}${!frogs && i === 3 && have ? " gone" : ""}">${have ? `<span class="chain-emo">${CHAIN[built[i]][0]}</span><small>${CHAIN[built[i]][1]}</small>` : "?"}</span>`;
      }).join("")}</div>${done ? populations() : `<p class="lab-hint">Tap the cards in order: who gets eaten first? Start with where the energy comes from.</p>`}`;
      ctl.innerHTML = "";
      if (!done) {
        const row = el("div", { cls: "cards" });
        pool.filter((i) => !built.includes(i)).forEach((i) => {
          const b = el("button", { cls: "card-btn", type: "button" }, `<span class="chain-emo">${CHAIN[i][0]}</span>${CHAIN[i][1]}`);
          b.addEventListener("click", () => {
            if (i === built.length) { built.push(i); if (i > 0) tiers[i - 1].drop = 2.5; api.sfx("good"); if (built.length === CHAIN.length) api.coach("You built the chain! The arrows show where energy goes. Now try taking the frogs away."); }
            else { api.sfx("bad"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400); api.coach(i === 0 || built.length === 0 ? "Energy starts with the Sun!" : `Who eats the ${CHAIN[built[built.length - 1]][1].toLowerCase()}?`); }
            draw();
          });
          row.append(b);
        });
        ctl.append(row);
      } else {
        const b = el("button", { cls: "btn " + (frogs ? "berry" : "go"), type: "button" }, frogs ? "🐸 Take away the frogs" : "🐸 Bring the frogs back");
        b.addEventListener("click", () => { frogs = !frogs; draw(); if (!frogs) { api.found(); api.coach("Watch the layers! Grasshoppers boom, grass shrinks, and snakes go hungry."); } });
        ctl.append(b);
      }
    }
    draw(); d.start();
  });

  // ------------------------------------------------------------- Beak Buffet
  up("beaks", function (root, api) {
    const S = window.Sq3D;
    const BEAKS = [["🥜", "Nutcracker beak", "seeds"], ["🥤", "Long thin straw beak", "nectar"], ["🪣", "Scoop pouch beak", "fish"], ["🔨", "Chisel beak", "bugs"]];
    const FOODS = [["🌻", "Sunflower seeds", "seeds", "A finch cracks the shell. Crunch!"], ["🌺", "Nectar deep in a flower", "nectar", "A hummingbird sips the nectar. Slurp!"], ["🐟", "Fish in a lake", "fish", "A pelican scoops up the fish. Gulp!"], ["🪵", "Bugs inside a tree", "bugs", "A woodpecker drills for bugs. Tap tap tap!"]];
    const BIRD = [{ head: 0xe8b23a, beak: 0xf07a24, n: "Finch" }, { head: 0x2fb27c, beak: 0x2a2f3a, n: "Hummingbird" }, { head: 0xf4f4f4, beak: 0xf0b13a, n: "Pelican" }, { head: 0x2a2f3a, beak: 0x9aa5b5, n: "Woodpecker" }];
    let beak = null; const solved = new Set();
    const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"></div><p class="lab-hint msg" aria-live="polite"></p><div class="cards foods"></div>`;
    root.append(stage, ctl);
    const msg = stage.querySelector(".msg"), foods = stage.querySelector(".foods");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A bird's head with the beak you picked", target: [0.4, 1.6, 0], dist: 7.5, pitch: 0.15, yaw: 0.5, turn: 0.9, bg: 0xfdf0e0 });
    api.track(d.stop);
    const T = d.T;
    d.ground(8, 5, 0xe6d6b8);
    d.put(null, d.cyl(0.12, 0.16, 1.0, 0x8a5a2b), 0, 0.5, 0);
    const bird = d.group(); bird.position.set(0, 1.6, 0);
    const neck = d.sph(0.62, 0xe8b23a); neck.scale.set(1, 0.9, 0.9); neck.position.set(-0.3, -0.35, 0); bird.add(neck);
    const head = d.sph(0.6, 0xe8b23a); bird.add(head);
    [-1, 1].forEach((sd) => { const e = d.sph(0.14, 0xffffff); e.position.set(0.32, 0.18, sd * 0.45); bird.add(e); const p = d.sph(0.075, 0x13213a); p.position.set(0.4, 0.2, sd * 0.53); bird.add(p); });
    const crest = d.cone(0.18, 0.5, 0xe2392d); crest.position.set(-0.1, 0.62, 0); crest.rotation.z = 0.4; bird.add(crest);
    const beakG = d.group(bird); beakG.position.set(0.5, -0.05, 0);
    const birdTag = d.tag(bird, "Pick a beak", 0.95, "big");
    function makeBeak(k) {
      beakG.clear(); crest.visible = k === 3;
      if (k == null) return;
      const b = BIRD[k]; head.material = d.mat(b.head); neck.material = d.mat(b.head);
      const mat = d.mat(b.beak, { roughness: 0.4 });
      const along = (geo) => { geo.rotateZ(-Math.PI / 2); return d.mesh(geo, mat); };
      if (k === 0) { const u = along(new T.ConeGeometry(0.3, 0.55, 20)); u.position.set(0.25, 0.07, 0); u.scale.set(1, 1, 1); beakG.add(u); const l = along(new T.ConeGeometry(0.26, 0.42, 20)); l.position.set(0.18, -0.12, 0); beakG.add(l); }
      if (k === 1) { const u = along(new T.CylinderGeometry(0.02, 0.07, 1.9, 12)); u.position.set(0.95, 0, 0); beakG.add(u); }
      if (k === 2) { const u = along(new T.ConeGeometry(0.18, 2.0, 16)); u.scale.set(1, 1, 1.6); u.position.set(1.0, 0.05, 0); beakG.add(u); const pouch = d.sph(0.42, d.mat(0xf3a6a0, { roughness: 0.6 })); pouch.scale.set(1.8, 0.75, 0.8); pouch.position.set(0.75, -0.32, 0); beakG.add(pouch); }
      if (k === 3) { const u = along(new T.ConeGeometry(0.15, 0.95, 4)); u.position.set(0.45, 0, 0); beakG.add(u); }
      birdTag.textContent = `${b.n}: ${BEAKS[k][1].toLowerCase()}`;
      d.draw();
    }
    let peck = 0, t0 = 0;
    d.frame = (dt, t) => {
      t0 = t; peck = Math.max(0, peck - dt * 1.4);
      const k = peck > 0 ? Math.sin((1 - peck) * Math.PI * (beak === 3 ? 6 : 2)) : 0;
      bird.position.x = Math.abs(k) * 0.5; bird.rotation.z = -Math.abs(k) * 0.35 + (d.reduced ? 0 : Math.sin(t * 1.3) * 0.04);
      bird.rotation.y = d.reduced ? 0 : Math.sin(t * 0.6) * 0.15;
    };
    void t0;
    function draw(m) {
      msg.textContent = m || "Pick a beak, then tap the food it can eat.";
      foods.innerHTML = FOODS.map((f, i) => `<button class="card-btn food${solved.has(i) ? " won" : ""}" data-i="${i}" type="button"><span class="chain-emo">${f[0]}</span>${f[1]}${solved.has(i) ? " ✓" : ""}</button>`).join("");
      foods.querySelectorAll(".food").forEach((b) => b.addEventListener("click", () => {
        const i = +b.dataset.i;
        if (beak == null) { api.coach("First pick a beak below!"); return; }
        if (BEAKS[beak][2] === FOODS[i][2]) {
          solved.add(i); api.sfx("good"); peck = 1; draw(FOODS[i][3]);
          if (solved.size === FOODS.length) { api.found(); api.coach("Every beak found its food. Each one is an adaptation!"); }
        } else { api.sfx("bad"); draw(`The ${BEAKS[beak][1].toLowerCase()} can't get that food. Try another!`); }
      }));
      ctl.innerHTML = "";
      ctl.append(chips(BEAKS.map((b) => b[0] + " " + b[1]), beak, (k) => { beak = k; makeBeak(k); draw(); }, { label: "beaks" }));
    }
    makeBeak(null); draw(); d.start();
  });

  // ------------------------------------------------------------ Heartbeat lab
  up("heart", function (root, api) {
    const S = window.Sq3D;
    let bpm = 85, effort = 0, peaked = false, t = 0, beatT = 0, found = false, pulse = 0, samples = 0;
    const hist = [];
    const stage = el("div", { cls: "lab-stage heart-stage" }), ctl = el("div", { cls: "lab-ctl" });
    stage.innerHTML = `<div class="gl-box scene"><div class="bpm gl-bpm"><b>85</b><small>beats per minute</small></div></div><canvas class="graph" width="600" height="140" aria-label="heart rate graph"></canvas>`;
    root.append(stage, ctl);
    const num = stage.querySelector(".bpm b"), cv = stage.querySelector("canvas"), g = cv.getContext("2d");
    const d = S.stage(stage.querySelector(".gl-box"), { label: "A beating heart and a kid doing jumping jacks", target: [0.6, 1.6, 0], dist: 8.5, pitch: 0.12, bg: 0xfdeef3 });
    api.track(d.stop);
    const T = d.T;
    d.ground(10, 5, 0xf3d6df);
    // a puffy 3D heart
    const hs = new T.Shape(); hs.moveTo(0, -1); hs.bezierCurveTo(-0.9, -0.35, -1.15, 0.25, -0.75, 0.62); hs.bezierCurveTo(-0.4, 0.95, 0, 0.75, 0, 0.45); hs.bezierCurveTo(0, 0.75, 0.4, 0.95, 0.75, 0.62); hs.bezierCurveTo(1.15, 0.25, 0.9, -0.35, 0, -1);
    const hg = new T.ExtrudeGeometry(hs, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.22, bevelSegments: 6, curveSegments: 24 }); hg.center();
    const heart = d.mesh(hg, d.mat(0xe2468a, { roughness: 0.3 })); d.put(null, heart, -1.4, 2.0, 0);
    // a kid made of capsules
    const kid = d.group(); kid.position.set(2.3, 0, 0);
    const shirt = d.mat(0x2a7de1), skin = d.mat(0xe8b98f), pants = d.mat(0x13213a);
    const torso = d.mesh(new T.CapsuleGeometry(0.32, 0.6, 6, 12), shirt); torso.position.y = 1.55; kid.add(torso);
    const hd = d.sph(0.3, skin); hd.position.y = 2.35; kid.add(hd);
    const limb = (m, len) => { const g2 = new T.Group(); const c = d.mesh(new T.CapsuleGeometry(0.1, len, 4, 8), m); c.position.y = -len / 2 - 0.05; g2.add(c); return g2; };
    const armL = limb(skin, 0.6), armR = limb(skin, 0.6), legL = limb(pants, 0.7), legR = limb(pants, 0.7);
    armL.position.set(-0.38, 1.95, 0); armR.position.set(0.38, 1.95, 0); legL.position.set(-0.15, 1.05, 0); legR.position.set(0.15, 1.05, 0);
    kid.add(armL, armR, legL, legR); kid.rotation.y = -0.25;
    let jj = 0;
    const jump = el("button", { cls: "btn go big-tap", type: "button" }, "🤸 Tap fast to do jumping jacks!");
    jump.addEventListener("click", () => { effort = Math.min(1, effort + 0.09); jj = 1; });
    ctl.append(jump, el("p", { cls: "lab-hint" }, "Then stop and rest. Watch the number and the line."));
    function drawGraph() {
      const W = cv.width, H = cv.height;
      g.clearRect(0, 0, W, H); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "#d9e9f5"; g.lineWidth = 1;
      for (const v of [80, 120, 160]) { const y = H - (v - 60) / 130 * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.fillStyle = "#6f84a5"; g.font = "16px sans-serif"; g.fillText(v, 4, y - 3); }
      g.strokeStyle = "#e2468a"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath();
      hist.forEach((v, i) => { const x = W - (hist.length - 1 - i) * (W / 120), y = H - (v - 60) / 130 * H; i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
    }
    d.frame = (dt) => {
      t += dt; effort = Math.max(0, effort - dt * 0.12);
      const target = 85 + effort * 90;
      bpm += (target - bpm) * Math.min(1, dt * 0.6);
      num.textContent = Math.round(bpm);
      beatT += dt; if (beatT > 60 / bpm) { beatT = 0; pulse = 1; }
      pulse = Math.max(0, pulse - dt * 5);
      heart.scale.setScalar(1 + pulse * 0.16); heart.rotation.y = d.reduced ? 0.3 : Math.sin(t * 0.7) * 0.5;
      // jumping jacks while he's tapping
      jj = Math.max(0, jj - dt * 1.2); const a = effort > 0.05 ? (Math.sin(t * 9) * 0.5 + 0.5) * Math.min(1, effort * 3 + jj) : 0;
      armL.rotation.z = -(0.15 + a * 2.5); armR.rotation.z = 0.15 + a * 2.5; legL.rotation.z = -a * 0.4; legR.rotation.z = a * 0.4;
      kid.position.y = a * 0.18;
      if (bpm > 140) peaked = true;
      if (peaked && bpm < 110 && !found) { found = true; api.found(); api.coach("You saw it race up and slow back down. Your heart works harder when your muscles do!"); }
      if (Math.floor(t * 4) !== samples) { samples = Math.floor(t * 4); hist.push(bpm); if (hist.length > 120) hist.shift(); drawGraph(); }
    };
    drawGraph(); d.start();
  });
})();
