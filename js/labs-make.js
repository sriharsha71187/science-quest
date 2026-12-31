/* Science Quest — new Stuff & Changes and Pushes, Pulls & Energy lessons, built in 3D.
 *   mixtures  Mix & Separate   (magnet, filter, evaporation)
 *   dissolve  Sugar Race       (heat and stirring speed up dissolving)
 *   bricks    Build It Again   (same pieces, new object)
 *   recycle   Recycle Sorter   (sorting materials)
 *   pulley    Pulley Power     (more wheels, less force, more rope)
 *   windmill  Wind Power       (moving air to electricity)
 *   bumper    Bumper Carts     (energy moves in a collision)
 *   waves     Wave Pool        (waves carry energy, not water)
 */
(function () {
  const { add, el, chips } = window.Lab;
  function mount3d(fn) {
    return function (root, api) {
      if (window.Sq3D && window.Sq3D.ok()) { try { return fn(root, api, window.Sq3D); } catch (e) { console.error(e); root.innerHTML = ""; } }
      root.append(el("p", { cls: "lab-hint" }, "This experiment needs 3D graphics, which this browser can't show. Read the big idea on the next page instead!"));
      api.found();
    };
  }
  const scene = (root, ctl, extra) => { const s = el("div", { cls: "lab-stage" }); s.innerHTML = `<div class="gl-box scene"></div>${extra || ""}`; root.append(s, ctl); return s; };
  const hint = (text) => `<p class="lab-hint msg" aria-live="polite">${text}</p>`;
  const btn = (cls, html, on) => { const b = el("button", { cls: "btn " + cls, type: "button" }, html); b.addEventListener("click", on); return b; };
  const slider = (label, min, max, val, aria, on) => { const s = el("input", { type: "range", min: String(min), max: String(max), value: String(val), "aria-label": aria }); s.addEventListener("input", () => on(+s.value)); const l = el("label", { cls: "slider" }, `<span>${label}</span>`); l.append(s); return { l, s }; };
  const mark = (wrap, i) => wrap.querySelectorAll(".chip").forEach((c, k) => { c.classList.toggle("on", k === i); c.setAttribute("aria-pressed", String(k === i)); });
  const once = (api, coach) => { let done = false; return () => { if (done) return; done = true; api.found(); if (coach) api.coach(coach); }; };
  const ease = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  function holdBtn(b, set) {
    const on = (e) => { e.preventDefault(); set(true); }, off = () => set(false);
    b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, off));
    b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); set(true); } });
    b.addEventListener("keyup", off);
    return b;
  }
  function glass(d, r, h) { const T = d.T; const m = new T.Mesh(new T.CylinderGeometry(r, r * 0.92, h, 32, 1, true), new T.MeshStandardMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.28, roughness: 0.05, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 2; return m; }

  // ------------------------------------------------------------- Mix & Separate
  add({
    id: "mixtures", world: "matter", icon: "🧲", title: "Mix & Separate",
    std: "NGSS 2-PS1-1 · properties of matter",
    wonder: "Oh no! Someone dumped sand, iron filings and salt into one jar of water. It looks like a gritty mess. Can you get all three back out?",
    predict: { q: "What could pull the iron filings out of the mix?", options: ["A magnet", "A spoon of sugar", "A flashlight"], answer: 0 },
    explain: "A MIXTURE is two or more things mixed together that can be pulled apart again. We separate them by using their different PROPERTIES. Iron is MAGNETIC, so a magnet pulls it out. Sand grains are too big to pass through tiny holes, so a FILTER catches them while water drips through. Salt DISSOLVES in water, so it can't be filtered, but when the water EVAPORATES into the air, the salt is left behind as crystals. Scientists and factories use these same tricks!",
    home: "Mix salt and pepper on a plate. Rub a plastic spoon on a wool sweater and hold it just above. What jumps up?",
    facts: ["ma8", "el1", "ma21"],
    mount: mount3d(function (root, api, S) {
      let step = 0, anim = null;
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Step 1: use the magnet to pull out the iron."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A jar of sand, iron and salt water, a funnel and a dish", target: [0, 1.3, 0], dist: 9, pitch: 0.28, bg: 0xeaf6f0, turn: 0.6 });
      api.track(d.stop);
      const T = d.T, rr = S.rng(13);
      d.put(null, d.box(10, 0.3, 4, 0xd9c7a8), 0, -0.15, 0);
      const jar = d.group(); jar.position.set(-2.2, 0, 0); jar.add(Object.assign(glass(d, 0.8, 2.2), {})); jar.children[0].position.y = 1.1;
      const jw = d.put(jar, d.cyl(0.76, 0.7, 1.6, 0xa0a878, { transparent: true, opacity: 0.6 }), 0, 0.8, 0);
      const pile = (n, col, geo, yTop) => { const im = new T.InstancedMesh(geo, d.mat(col), n), o = new T.Object3D(), P = []; for (let i = 0; i < n; i++) { const a = rr() * 6.283, r = Math.sqrt(rr()) * 0.66; P.push(new T.Vector3(Math.cos(a) * r, 0.06 + rr() * yTop, Math.sin(a) * r)); o.position.copy(P[i]); o.rotation.set(rr() * 3, rr() * 3, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; return { im, P, o }; };
      const sand = pile(160, 0xd9b26a, new T.IcosahedronGeometry(0.05, 0), 0.4); jar.add(sand.im);
      const iron = pile(90, 0x3b3f4a, new T.BoxGeometry(0.09, 0.025, 0.025), 1.2); jar.add(iron.im);
      const jTag = d.tag(jar, "Sand + iron + salt water", 2.5);
      // magnet
      const mag = d.group(); mag.position.set(-2.2, 4.2, 0);
      const U = d.mesh(new T.TorusGeometry(0.35, 0.12, 10, 24, Math.PI), 0xe2392d); U.rotation.z = Math.PI; mag.add(U);
      [-0.35, 0.35].forEach((x) => d.put(mag, d.cyl(0.12, 0.12, 0.3, 0xd8dde6, { metalness: 0.6, roughness: 0.3 }), x, -0.15, 0));
      // dish for the iron
      const dish = d.put(null, d.cyl(0.6, 0.45, 0.15, 0xf4f1ea), -4.2, 0.08, 0.6); d.tag(dish, "Iron dish", 0.4).hidden = false;
      // funnel + beaker
      const bk = d.group(); bk.position.set(0.8, 0, 0); bk.add(glass(d, 0.65, 1.6)); bk.children[0].position.y = 0.8;
      const fn = new T.Mesh(new T.ConeGeometry(0.8, 1.0, 32, 1, true), d.mat(0xffffff, { transparent: true, opacity: 0.5, side: T.DoubleSide })); fn.rotation.x = Math.PI; fn.position.y = 2.2; bk.add(fn);
      d.put(bk, d.cyl(0.08, 0.08, 0.6, 0xffffff, { transparent: true, opacity: 0.5 }), 0, 1.5, 0);
      const paper = new T.Mesh(new T.ConeGeometry(0.72, 0.9, 32, 1, true), d.mat(0xfffbef, { side: T.DoubleSide })); paper.rotation.x = Math.PI; paper.position.y = 2.25; bk.add(paper);
      const bw = d.put(bk, d.cyl(0.62, 0.6, 1, 0x7fc7f0, { transparent: true, opacity: 0.65 }), 0, 0.5, 0); bw.scale.y = 0.001; bw.visible = false;
      const salt = new T.InstancedMesh(new T.BoxGeometry(0.06, 0.06, 0.06), d.mat(0xffffff, { roughness: 0.2 }), 70); salt.count = 0; bk.add(salt);
      { const o = new T.Object3D(); for (let i = 0; i < 70; i++) { const a = rr() * 6.283, r = Math.sqrt(rr()) * 0.5; o.position.set(Math.cos(a) * r, 0.04, Math.sin(a) * r); o.rotation.set(rr(), rr(), rr()); o.updateMatrix(); salt.setMatrixAt(i, o.matrix); } }
      const lamp = d.group(); lamp.position.set(0.8, 4.6, 0); d.put(lamp, d.cone(0.5, 0.5, 0x3b3f4a), 0, 0, 0); const bulb = d.put(lamp, d.sph(0.2, 0xffe0a0, { emissive: 0xff7a2a, emissiveIntensity: 0 }), 0, -0.25, 0); lamp.visible = false;
      const steam = []; for (let i = 0; i < 8; i++) { const s = d.sph(0.18, 0xffffff, { transparent: true, opacity: 0.5 }); s.visible = false; d.scene.add(s); steam.push(s); }
      const tags = { iron: null, sand: null, salt: null };
      const done = once(api, "A magnet took the iron, a filter caught the sand, and evaporation left the salt. Different properties, different tricks!");
      const o = new T.Object3D(), wp = new T.Vector3();
      d.frame = (dt, t) => {
        if (!anim) return; anim.t += dt; const k = anim.t;
        if (anim.kind === "magnet") {
          if (k < 1) mag.position.y = 4.2 - ease(k) * 2.3;
          else if (k < 2) { const f = ease(k - 1); for (let i = 0; i < iron.P.length; i++) { const p = iron.P[i], tx = (i % 2 ? 0.35 : -0.35), ty = 1.6 + (i % 7) * 0.03; o.position.set(p.x + (tx - p.x) * f, p.y + (ty - p.y) * f, p.z * (1 - f)); o.rotation.set(i, i * 2, 0); o.updateMatrix(); iron.im.setMatrixAt(i, o.matrix); } iron.im.instanceMatrix.needsUpdate = true; }
          else if (k < 3) { mag.position.y = 1.9 + ease(k - 2) * 2; iron.im.position.y = (mag.position.y - 1.9); }
          else if (k < 4) { const f = ease(k - 3); mag.position.x = -2.2 - f * 2; iron.im.position.x = -f * 2; iron.im.position.z = f * 0.6; mag.position.z = f * 0.6; }
          else if (k < 5) { const f = ease(k - 4); mag.position.y = 3.9 - f * 1.5; iron.im.position.y = 2.0 - f * 3.2; }
          else { anim = null; mag.visible = false; tags.iron = d.tag(dish, "🧲 Iron", 0.9, "dark"); step = 1; next(); }
        } else if (anim.kind === "pour") {
          if (k < 1) { jar.position.set(-2.2 + ease(k) * 2.4, ease(k) * 2.6, 0); jar.rotation.z = -ease(k) * 1.6; }
          else if (k < 3) { const f = (k - 1) / 2; jw.scale.y = Math.max(0.01, 1 - f); bw.visible = true; bw.scale.y = Math.max(0.001, f * 0.9); bw.position.y = bw.scale.y / 2;
            for (let i = 0; i < sand.P.length; i++) { const p = sand.P[i]; jar.localToWorld(wp.copy(p)); bk.worldToLocal(wp); const tgt = new T.Vector3(p.x * 0.5, 1.85 + Math.abs(p.z) * 0.2, p.z * 0.5); o.position.lerpVectors(wp, tgt, ease(f)); o.updateMatrix(); sand.im.setMatrixAt(i, o.matrix); }
            if (sand.im.parent !== bk) { bk.add(sand.im); } sand.im.instanceMatrix.needsUpdate = true; }
          else if (k < 4) { const f = ease(k - 3); jar.position.set(0.2 - f * 2.4, 2.6 * (1 - f), 0); jar.rotation.z = -1.6 * (1 - f); }
          else { anim = null; jTag.hidden = true; tags.sand = d.tag(paper, "🏖️ Sand in the filter", 0.6, "dark"); step = 2; next(); }
        } else if (anim.kind === "heat") {
          lamp.visible = true; bulb.material.emissiveIntensity = Math.min(1.5, k);
          bw.scale.y = Math.max(0.001, 0.9 * (1 - Math.min(1, k / 4))); bw.position.y = bw.scale.y / 2;
          salt.count = Math.floor(Math.min(1, k / 4) * 70); salt.instanceMatrix.needsUpdate = true;
          steam.forEach((s, i) => { const q = (k * 0.6 + i / 8) % 1; s.visible = k < 4.2; s.position.set(0.8 + Math.sin(i * 3) * 0.3, 1.2 + q * 2.5, Math.cos(i) * 0.3); s.material.opacity = 0.5 * (1 - q); s.scale.setScalar(0.6 + q); });
          if (k > 4.5) { anim = null; bw.visible = false; lamp.visible = false; steam.forEach((s) => (s.visible = false)); tags.salt = d.tag(bk, "🧂 Salt crystals", 0.35, "dark"); step = 3; next(); api.sfx("win"); done(); }
        }
        void t;
      };
      const b1 = btn("berry", "🧲 Use the magnet", () => { if (step !== 0 || anim) return; anim = { kind: "magnet", t: 0 }; api.sfx("clink"); msg.textContent = "The magnet pulls the iron filings right out! Sand and salt aren't magnetic."; });
      const b2 = btn("sky", "🫗 Pour through the filter", () => { if (step !== 1 || anim) return; anim = { kind: "pour", t: 0 }; api.sfx("rain"); msg.textContent = "The filter paper has tiny holes. Water and dissolved salt slip through, but sand grains are too big!"; });
      const b3 = btn("tang", "🔥 Heat the salty water", () => { if (step !== 2 || anim) return; anim = { kind: "heat", t: 0 }; api.sfx("sizzle"); msg.textContent = "The water evaporates into the air as a gas, and the salt is left behind!"; });
      function next() { [b1, b2, b3].forEach((b, i) => { b.disabled = i !== step; b.classList.toggle("glow", i === step); }); if (step === 1) msg.textContent = "Iron out! Step 2: pour the rest through the filter."; if (step === 2) msg.textContent = "Sand caught! Step 3: the salt is still dissolved in the water. Heat it."; if (step === 3) msg.textContent = "All three are separated: iron, sand and salt!"; }
      ctl.append(b1, b2, b3); next();
      d.start();
    }),
  });

  // ------------------------------------------------------------- Sugar Race
  add({
    id: "dissolve", world: "matter", icon: "🍬", title: "Sugar Race",
    std: "NGSS 2-PS1-4 · some changes can be reversed",
    wonder: "Drop a sugar cube into tea and it slowly vanishes, but the tea tastes sweet. Did the sugar disappear? And why does it vanish faster in hot tea?",
    predict: { q: "Where does sugar go when it dissolves in water?", options: ["It breaks into tiny bits that spread through the water", "It disappears forever", "It sinks and hides"], answer: 0 },
    explain: "When sugar DISSOLVES, it breaks apart into pieces far too tiny to see, and they spread all through the water. The sugar is still there: that's why the water tastes sweet, and if the water EVAPORATES, the sugar is left behind again. Water that is HOT has particles that move faster and bump the sugar apart sooner, so sugar dissolves faster. STIRRING helps too, by moving fresh water past the sugar. To test fairly, change only ONE thing at a time.",
    home: "Put a spoon of sugar in a cup of cold water and one in warm water (with a grown-up). Count how long each takes to vanish. Then taste!",
    facts: ["ma21", "ma23", "th4"],
    mount: mount3d(function (root, api, S) {
      const OPT = [["Hot water", 0.13, true, false], ["Cold water, stirred", 0.075, false, true], ["Hot water, stirred", 0.24, true, true]];
      const COLD = 0.03;
      let opt = 0, run = null; const tried = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Left cup is always cold water. Pick the right cup, then drop the sugar!"));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "Two glasses of water with sugar cubes", target: [0, 1.4, 0], dist: 9.5, pitch: 0.3, bg: 0xfff6ea, turn: 0.6 });
      api.track(d.stop);
      const T = d.T;
      d.put(null, d.box(9, 0.3, 4, 0xc8a06a), 0, -0.15, 0);
      function cup(x, hot) {
        const g = d.group(); g.position.x = x; g.add(glass(d, 0.9, 2.2)); g.children[0].position.y = 1.1;
        const w = d.put(g, d.cyl(0.86, 0.8, 1.7, hot ? 0xbfe2ff : 0x8fc8f5, { transparent: true, opacity: 0.45 }), 0, 0.86, 0);
        const cube = d.box(0.45, 0.45, 0.45, 0xffffff, { roughness: 0.9 }); cube.position.set(0, 3.2, 0); cube.rotation.y = 0.5; g.add(cube);
        const ice = []; if (!hot) for (let i = 0; i < 2; i++) { const c = d.box(0.3, 0.3, 0.3, 0xeaf8ff, { transparent: true, opacity: 0.7, roughness: 0.05 }); c.position.set(i ? 0.4 : -0.35, 1.6, i ? -0.2 : 0.25); g.add(c); ice.push(c); }
        const spoon = d.cyl(0.04, 0.04, 2.4, 0xc0c4cc, { metalness: 0.8, roughness: 0.3 }); spoon.position.set(0.3, 1.8, 0); spoon.rotation.z = 0.3; spoon.visible = false; g.add(spoon);
        const steam = []; for (let i = 0; i < 5; i++) { const s = d.sph(0.16, 0xffffff, { transparent: true, opacity: 0.4 }); g.add(s); steam.push(s); }
        const N = 120, gp = new Float32Array(N * 3), gl = new Float32Array(N); for (let i = 0; i < N; i++) gp[i * 3 + 1] = -99;
        const gg = new T.BufferGeometry(); gg.setAttribute("position", new T.BufferAttribute(gp, 3)); g.add(new T.Points(gg, new T.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.9 })));
        const tag = d.tag(cube, "", 0.5, "you"); tag.hidden = true;
        return { g, w, cube, ice, spoon, steam, gp, gl, gg, k: 0, left: 1, tag, done: false, time: 0, rate: 0, stir: false, hot };
      }
      const L = cup(-1.6, false), R = cup(1.6, true);
      const lt = d.tag(L.g, "Cold water", 2.7), rt = d.tag(R.g, "", 2.7);
      function setRight(i) {
        opt = i; const o = OPT[i]; R.hot = o[2]; R.w.material.color.setHex(o[2] ? 0xbfe2ff : 0x8fc8f5); R.steam.forEach((s) => (s.visible = o[2])); rt.textContent = o[0];
        R.ice.forEach((c) => (c.visible = !o[2]));
        reset();
      }
      function reset() { run = null; [L, R].forEach((c) => { c.left = 1; c.cube.position.set(0, 3.2, 0); c.cube.scale.setScalar(1); c.cube.visible = true; c.tag.hidden = true; c.done = false; c.time = 0; c.spoon.visible = false; }); }
      const done = once(api, "Hot water and stirring make sugar dissolve faster. The sugar is still in the water: it's just in tiny bits!");
      d.frame = (dt, t) => {
        [L, R].forEach((c, ci) => {
          c.steam.forEach((s, i) => { const q = (t * 0.4 + i / 5) % 1; s.position.set(Math.sin(i * 2 + t) * 0.3, 1.9 + q * 1.4, Math.cos(i) * 0.2); s.material.opacity = 0.35 * (1 - q); s.visible = c.hot; });
          if (!run) return;
          if (c.cube.position.y > 0.4 && c.left > 0) { c.cube.position.y = Math.max(0.35, c.cube.position.y - dt * 4); return; }
          if (c.done) return;
          c.time += dt; c.left = Math.max(0, c.left - dt * c.rate); c.cube.scale.setScalar(Math.max(0.01, Math.cbrt(c.left))); c.cube.position.y = 0.12 + 0.23 * Math.cbrt(c.left);
          if (c.stir) { c.spoon.visible = true; c.spoon.position.set(Math.cos(t * 8) * 0.4, 1.8, Math.sin(t * 8) * 0.4); }
          for (let n = 0; n < 2; n++) { const i = Math.floor(Math.random() * 120); if (c.gl[i] <= 0 && c.left > 0) { c.gp[i * 3] = (Math.random() - 0.5) * 0.4; c.gp[i * 3 + 1] = 0.2; c.gp[i * 3 + 2] = (Math.random() - 0.5) * 0.4; c.gl[i] = 1.5; } }
          for (let i = 0; i < 120; i++) { if (c.gl[i] <= 0) continue; c.gl[i] -= dt; c.gp[i * 3] *= 1 + dt * (c.stir ? 2 : 0.8); c.gp[i * 3 + 2] *= 1 + dt * (c.stir ? 2 : 0.8); c.gp[i * 3 + 1] += dt * 0.5; if (c.gl[i] <= 0 || Math.hypot(c.gp[i * 3], c.gp[i * 3 + 2]) > 0.78) { c.gp[i * 3 + 1] = -99; c.gl[i] = 0; } }
          c.gg.attributes.position.needsUpdate = true;
          c.tag.hidden = false; c.tag.textContent = c.left > 0 ? `${Math.round(c.time)} s · ${Math.round(c.left * 100)}% left` : `Dissolved in ${Math.round(c.time)} s!`;
          if (c.left <= 0) { c.done = true; c.cube.visible = false; api.sfx("good"); if (ci === 1) { tried.add(opt); msg.textContent = `${OPT[opt][0]} won! The cold cup still has ${Math.round(L.left * 100)}% of its sugar cube left.`; if (tried.size >= 2) done(); else api.coach("Try another way to speed it up, and race again."); } }
        });
      };
      const wrap = chips(OPT.map((o) => o[0]), 0, (i) => { mark(wrap, i); setRight(i); msg.textContent = `Right cup: ${OPT[i][0].toLowerCase()}. Drop the sugar!`; }, { label: "right cup" });
      ctl.append(el("b", {}, "Right cup"), wrap, btn("go", "🍬 Drop the sugar cubes", () => { reset(); run = true; L.rate = COLD; L.stir = false; R.rate = OPT[opt][1]; R.stir = OPT[opt][3]; api.sfx("pop"); msg.textContent = "Splash! Which one will dissolve first?"; }));
      setRight(0); d.start();
    }),
  });

  // ------------------------------------------------------------- Build It Again
  add({
    id: "bricks", world: "matter", icon: "🧱", title: "Build It Again",
    std: "NGSS 2-PS1-3 · objects made from smaller pieces",
    wonder: "You built an awesome house out of blocks. Now you want a boat instead, but you don't have any more blocks. Do you need new ones?",
    predict: { q: "Can the same 24 blocks make a house AND a boat?", options: ["Yes, take it apart and rebuild", "No, a boat needs different blocks", "Only if you add glue"], answer: 0 },
    explain: "Lots of things are made of smaller PIECES put together. If you take an object apart, you can use the very same pieces to BUILD something completely different. The number of pieces stays the same, and so does how much they weigh altogether. Only the SHAPE changes. That's how builders reuse old bricks and wood, how a train set becomes a new track, and even how nature works: the tiny bits that make up a leaf can later become part of the soil, or a new plant!",
    home: "Build something with 20 blocks or LEGO pieces. Take it apart and build something new using ALL of the same pieces. Count them both times!",
    facts: ["ma18", "me10"],
    mount: mount3d(function (root, api, S) {
      const N = 24;
      const L = {
        House: (() => { const p = []; for (let y = 0; y < 3; y++) for (let i = 0; i < 6; i++) p.push([-2.5 + i, y]); [-1.5, -0.5, 0.5, 1.5].forEach((x) => p.push([x, 3])); [-0.5, 0.5].forEach((x) => p.push([x, 4])); return p; })(),
        Boat: (() => { const p = []; for (let i = 0; i < 6; i++) p.push([-2.5 + i, 0]); for (let i = 0; i < 8; i++) p.push([-3.5 + i, 1]); for (let y = 2; y < 7; y++) p.push([0, y]); [2, 3, 4].forEach((y) => p.push([1, y])); [2, 3].forEach((y) => p.push([2, y])); return p; })(),
        Bridge: (() => { const p = []; for (let y = 0; y < 4; y++) { p.push([-3, y]); p.push([3, y]); } for (let i = 0; i < 8; i++) p.push([-3.5 + i, 4]); [-3, -1, 1, 3].forEach((x) => p.push([x, 5])); [-2, 2, -1, 1].forEach((x, i) => p.push([x, i < 2 ? 3 : 2.0])); return p; })(),
        Robot: (() => { const p = []; for (let y = 0; y < 3; y++) { p.push([-0.5, y]); p.push([0.5, y]); } for (let y = 3; y < 6; y++) for (const x of [-1, 0, 1]) p.push([x, y]); [4, 5].forEach((y) => { p.push([-2, y]); p.push([2, y]); }); p.push([-0.5, 6], [0.5, 6], [0, 7], [-1.5, 0], [1.5, 0]); return p; })(),
      };
      const names = Object.keys(L); let shape = "House"; const built = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Here's a house made of 24 blocks. Take it apart and build something new!"));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "Toy blocks that can be rebuilt into new shapes", target: [0, 1.8, 0], dist: 12, pitch: 0.25, bg: 0xfdf1e4, turn: 0.7 });
      api.track(d.stop);
      const T = d.T, H = 0.5;
      d.put(null, d.box(14, 0.3, 6, 0xe4d2b8), 0, -0.15, 0);
      const COL = [0xe2392d, 0x2a7de1, 0xffc928, 0x1f9d55];
      const bricks = [];
      for (let i = 0; i < N; i++) { const g = new T.Group(); const b = d.box(0.96, H * 0.96, 0.9, COL[i % 4]); g.add(b); [-0.24, 0.24].forEach((x) => { const s = d.cyl(0.12, 0.12, 0.1, COL[i % 4], null, 12); s.position.set(x, H / 2, 0); g.add(s); }); d.scene.add(g); bricks.push({ g, from: new T.Vector3(), to: new T.Vector3(), t: 1 }); }
      const pileAt = (i) => new T.Vector3(-4.5 + (i % 8) * 1.1 + (Math.floor(i / 8) % 2) * 0.5, H / 2 + Math.floor(i / 8) * H, 1.8 - Math.floor(i / 8) * 0.2);
      function go(name, delay) {
        shape = name; const P = L[name];
        bricks.forEach((b, i) => { b.from.copy(b.g.position); b.to.set(P[i][0], H / 2 + P[i][1] * H, 0); b.t = -i * (delay || 0.04); });
      }
      function apart() { bricks.forEach((b, i) => { b.from.copy(b.g.position); b.to.copy(pileAt(i)); b.t = -((N - i) * 0.03); }); shape = ""; api.sfx("clink"); msg.textContent = "All 24 blocks in a pile. Nothing new was added and nothing was lost. Now pick something to build!"; }
      const countTag = d.tag(bricks[0].g, "", 0, "num"); countTag.hidden = true;
      const done = once(api, "Same 24 pieces, totally new things! Objects can be taken apart and built into something new.");
      d.frame = (dt) => {
        bricks.forEach((b) => { if (b.t >= 1) return; b.t += dt * 1.6; const k = ease(Math.max(0, b.t)); b.g.position.lerpVectors(b.from, b.to, k); b.g.position.y += Math.sin(k * Math.PI) * 1.2; });
      };
      bricks.forEach((b, i) => b.g.position.set(L.House[i][0], H / 2 + L.House[i][1] * H, 0));
      const wrap = chips(names, 0, (i) => {
        const n = names[i]; if (n === shape) return; mark(wrap, i); go(n); api.sfx("pop");
        if (n !== "House") built.add(n);
        msg.textContent = `A ${n.toLowerCase()} from the same 24 blocks!${built.size >= 2 ? "" : " Try building one more thing."}`;
        if (built.size >= 2) done();
      }, { label: "build" });
      ctl.append(btn("tang", "🧱 Take it apart", apart), el("b", {}, "Build a..."), wrap, el("p", { cls: "lab-hint" }, "Count them: there are always exactly 24 blocks."));
      d.start();
    }),
  });

  // ------------------------------------------------------------- Recycle Sorter
  add({
    id: "recycle", world: "matter", icon: "♻️", title: "Recycle Sorter",
    std: "NGSS K-ESS3-3 · reduce, reuse, recycle",
    wonder: "An old soda can can be melted down and come back as a brand-new can in about two months! But only if it ends up in the right bin. Where does everything go?",
    predict: { q: "Where should a banana peel go?", options: ["Compost", "Glass", "Metal"], answer: 0 },
    explain: "RECYCLING turns used things into new things, so we dig up fewer new materials and make less trash. Each MATERIAL is recycled differently, so we sort them: PAPER and cardboard are mashed into new paper; PLASTIC bottles are melted into new things like fleece jackets; METAL cans are melted into new cans; GLASS jars are melted into new glass. Food scraps go in COMPOST, where worms and tiny living things turn them into rich soil. Reduce and reuse come first, then recycle!",
    home: "Look at the recycling at home. Can you find one thing made of each material: paper, plastic, metal and glass?",
    facts: ["re1", "re6", "re7"],
    mount: mount3d(function (root, api, S) {
      const BINS = [["Paper", 0x2a7de1], ["Plastic", 0xffc928], ["Metal", 0x8a8f9c], ["Glass", 0x1f9d55], ["Compost", 0x7a4a2a]];
      const ITEMS = [["Newspaper", 0, "Paper gets mashed into pulp and made into new paper."], ["Soda can", 2, "Metal cans melt down and become new cans."], ["Banana peel", 4, "Worms and tiny living things turn food scraps into soil."], ["Plastic bottle", 1, "Bottles melt into new plastic, even cozy fleece jackets!"], ["Glass jar", 3, "Glass melts and becomes new jars and bottles."], ["Cardboard box", 0, "Cardboard is paper too!"], ["Apple core", 4, "Food scraps make great compost."], ["Food can", 2, "Steel cans are metal: a magnet sticks to them!"], ["Yogurt cup", 1, "Rinse it, then recycle it with plastic."], ["Glass bottle", 3, "Glass can be recycled again and again forever."]];
      let cur = 0, fly = null, right = 0;
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Which bin does it go in? Tap a bin."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A conveyor belt and five recycling bins", target: [0, 1.0, 0.5], dist: 11, pitch: 0.45, bg: 0xe8f5ee, turn: 0.6 });
      api.track(d.stop);
      const T = d.T;
      d.ground(14, 8, 0xd6d0c4);
      const c = document.createElement("canvas"); c.width = 64; c.height = 16; const g2 = c.getContext("2d"); g2.fillStyle = "#3b3f4a"; g2.fillRect(0, 0, 64, 16); g2.fillStyle = "#545a68"; for (let x = 0; x < 64; x += 16) g2.fillRect(x, 0, 6, 16);
      const beltTex = new T.CanvasTexture(c); beltTex.wrapS = T.RepeatWrapping; beltTex.repeat.set(6, 1);
      const belt = d.put(null, new T.Mesh(new T.BoxGeometry(8, 0.3, 1.4), [d.mat(0x3b3f4a), d.mat(0x3b3f4a), new T.MeshStandardMaterial({ map: beltTex, roughness: 0.8 }), d.mat(0x3b3f4a), d.mat(0x3b3f4a), d.mat(0x3b3f4a)]), -1, 1.2, -1.6);
      [-4.5, 2.5].forEach((x) => d.put(null, d.cyl(0.1, 0.1, 1.1, 0x8a8f9c), x, 0.55, -1.6));
      void belt;
      const bins = BINS.map(([nm, col], i) => {
        const g = d.group(); g.position.set(-4.4 + i * 2.2, 0, 1.6);
        const body = new T.Mesh(new T.CylinderGeometry(0.75, 0.65, 1.5, 24, 1, true), d.mat(col, { side: T.DoubleSide })); body.position.y = 0.75; body.castShadow = true; g.add(body);
        d.put(g, d.cyl(0.65, 0.65, 0.05, 0x2b2f38), 0, 0.03, 0);
        const lid = d.put(g, d.mesh(new T.TorusGeometry(0.75, 0.06, 6, 24), col), 0, 1.5, 0); lid.rotation.x = Math.PI / 2;
        d.tag(g, nm, 1.9, i === 4 ? "dark" : "");
        return g;
      });
      function make(n) {
        const g = new T.Group(), m = (o, x, y, z) => { o.position.set(x || 0, y || 0, z || 0); g.add(o); return o; };
        if (n === "Newspaper") { m(d.box(0.9, 0.08, 0.6, 0xe8e4da)); m(d.box(0.6, 0.02, 0.1, 0x5b6170), 0, 0.05, -0.15); }
        if (n === "Cardboard box") m(d.box(0.7, 0.5, 0.5, 0xc8955a), 0, 0.2, 0);
        if (n === "Soda can") m(d.cyl(0.18, 0.18, 0.55, 0xe2392d, { metalness: 0.7, roughness: 0.3 }), 0, 0.27, 0);
        if (n === "Food can") m(d.cyl(0.25, 0.25, 0.45, 0xc0c4cc, { metalness: 0.8, roughness: 0.3 }), 0, 0.22, 0);
        if (n === "Banana peel") { [-1, 0, 1].forEach((s) => { const p = m(d.mesh(new T.CapsuleGeometry(0.07, 0.4, 4, 8), 0xf2d34a), s * 0.15, 0.1, 0); p.rotation.z = s * 0.9 + Math.PI / 2; }); }
        if (n === "Apple core") { m(d.cyl(0.08, 0.08, 0.3, 0xf3ead0), 0, 0.2, 0); m(d.sph(0.14, 0xe2392d), 0, 0.38, 0).scale.set(1, 0.4, 1); m(d.sph(0.14, 0xe2392d), 0, 0.04, 0).scale.set(1, 0.4, 1); }
        if (n === "Plastic bottle") { m(d.cyl(0.18, 0.18, 0.7, 0x9fd6ff, { transparent: true, opacity: 0.7, roughness: 0.1 }), 0, 0.35, 0); m(d.cyl(0.08, 0.08, 0.12, 0x2a7de1), 0, 0.78, 0); }
        if (n === "Yogurt cup") m(d.cyl(0.25, 0.18, 0.4, 0xffffff), 0, 0.2, 0);
        if (n === "Glass jar") { m(d.cyl(0.25, 0.25, 0.5, 0xc8f0d8, { transparent: true, opacity: 0.6, roughness: 0.05 }), 0, 0.25, 0); m(d.cyl(0.26, 0.26, 0.08, 0xd4a017, { metalness: 0.6 }), 0, 0.53, 0); }
        if (n === "Glass bottle") { m(d.cyl(0.18, 0.2, 0.6, 0x2f8a4a, { transparent: true, opacity: 0.8, roughness: 0.05 }), 0, 0.3, 0); m(d.cyl(0.07, 0.1, 0.3, 0x2f8a4a, { transparent: true, opacity: 0.8 }), 0, 0.75, 0); }
        return g;
      }
      let item = null; const iTag = d.tag(belt, "", 0.9, "you");
      function spawn() { item = make(ITEMS[cur][0]); item.position.set(-5, 1.35, -1.6); d.scene.add(item); item.userData.x = -5; iTag.textContent = ITEMS[cur][0]; }
      const done = once(api, "Paper, plastic, metal, glass and compost: sorting lets every material become something new!");
      function drop(b) {
        if (fly || !item || item.userData.x < -1.5) return;
        const it = ITEMS[cur];
        if (it[1] === b) { right++; api.sfx("good"); msg.textContent = `Yes! ${it[0]} → ${BINS[b][0]}. ${it[2]} (${right} sorted)`; fly = { t: 0, a: item.position.clone(), b: bins[b].position.clone().setY(1.2), ok: true }; if (right >= 8) done(); }
        else { api.sfx("bad"); msg.textContent = `Hmm, a ${it[0].toLowerCase()} isn't ${BINS[b][0].toLowerCase()}. What is it made of?`; fly = { t: 0, shake: true }; }
      }
      d.onTap(() => bins, (hit) => { const o = d.owner(hit, bins); if (o) drop(bins.indexOf(o)); });
      d.frame = (dt, t) => {
        beltTex.offset.x -= dt * 0.8;
        if (item && !fly && item.userData.x < 1.8) { item.userData.x = Math.min(1.8, item.userData.x + dt * 3); item.position.x = item.userData.x; }
        if (fly) {
          fly.t += dt * 1.8;
          if (fly.shake) { item.rotation.z = Math.sin(fly.t * 25) * 0.25 * (1 - Math.min(1, fly.t)); if (fly.t >= 1) { item.rotation.z = 0; fly = null; } }
          else { const k = ease(fly.t); item.position.lerpVectors(fly.a, fly.b, k); item.position.y += Math.sin(k * Math.PI) * 1.5; item.scale.setScalar(1 - k * 0.6); if (fly.t >= 1) { d.scene.remove(item); fly = null; cur = (cur + 1) % ITEMS.length; spawn(); } }
        }
        if (item) item.rotation.y = Math.sin(t) * 0.3;
      };
      const wrap = chips(BINS.map((b) => b[0]), null, drop, { label: "bins" });
      ctl.append(el("b", {}, "Put it in..."), wrap);
      spawn(); d.start();
    }),
  });

  // ------------------------------------------------------------- Pulley Power
  add({
    id: "pulley", world: "energy", icon: "🏗️", title: "Pulley Power",
    std: "Forces: simple machines",
    wonder: "Builders lift steel beams heavier than a car using ropes and wheels. A grown-up couldn't lift one alone. What's the trick?",
    predict: { q: "With more pulley wheels, lifting the crate feels...", options: ["Easier, but you pull more rope", "Harder", "Exactly the same"], answer: 0 },
    explain: "A PULLEY is a wheel with a rope around it. One fixed pulley lets you pull DOWN to lift something UP, which is handy, but it doesn't make the job lighter. Add a pulley that moves with the load and now two strands of rope hold it up, so you only pull with HALF the force. With four strands, you need just a QUARTER of the force! The catch: you must pull more ROPE. To lift the crate 1 meter with four strands, you pull 4 meters of rope. You trade distance for force.",
    home: "Loop a rope over a sturdy broom handle held by two friends. Try pulling them together, then wrap the rope around more times. What changes?",
    facts: ["fo9", "fo7", "fo22"],
    mount: mount3d(function (root, api, S) {
      const SET = [["1 wheel", 1], ["2 wheels", 2], ["4 wheels", 4]];
      let si = 0, lift = 0, rope = 0, cranking = false; const doneSet = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `${hint("Pick a pulley setup, then hold the crank to lift the crate.")}<div class="sort"><div><b>Pull needed</b><p class="c1 small">…</p></div><div><b>Rope pulled</b><p class="c2 small">0 m</p></div></div>`);
      const msg = st.querySelector(".msg"), c1 = st.querySelector(".c1"), c2 = st.querySelector(".c2");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A crate hanging from pulleys, and a crank", target: [0, 3.6, 0], dist: 14.5, pitch: 0.15, bg: 0xfdf5e6, turn: 0.6 });
      api.track(d.stop);
      const T = d.T, TOP = 6.4;
      d.ground(12, 6, 0xd8c39a);
      d.put(null, d.box(6, 0.3, 0.4, 0x7a4a2a), 0, TOP + 0.4, 0); [-2.8, 2.8].forEach((x) => d.put(null, d.box(0.3, TOP + 0.5, 0.3, 0x7a4a2a), x, (TOP + 0.5) / 2, 0));
      const crate = d.group(); d.put(crate, d.box(1.4, 1.2, 1.2, 0xc8955a), 0, 0.6, 0);
      [-0.45, 0.45].forEach((x) => d.put(crate, d.box(0.1, 1.22, 1.22, 0x8a5a2b), x, 0.6, 0));
      d.tag(crate, "Heavy crate", 0.6);
      const ropeMat = d.mat(0xe8d6a8);
      const topBlock = d.group(); topBlock.position.set(0, TOP, 0);
      const botBlock = d.group();
      const wheel = (g, x) => { const w = d.mesh(new T.TorusGeometry(0.28, 0.07, 8, 20), 0x8a8f9c, { metalness: 0.6, roughness: 0.3 }); w.position.x = x; g.add(w); return w; };
      const strands = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 1, 6), ropeMat); d.scene.add(m); strands.push(m); }
      const drum = d.group(); drum.position.set(2.0, 0.8, 0.6); const dr = d.cyl(0.35, 0.35, 0.8, 0x8a5a2b); dr.rotation.x = Math.PI / 2; drum.add(dr);
      const coil = d.cyl(0.38, 0.38, 0.5, 0xe8d6a8); coil.rotation.x = Math.PI / 2; drum.add(coil);
      const handle = d.group(drum); handle.position.z = 0.45; d.put(handle, d.box(0.08, 0.9, 0.08, 0x3b3f4a), 0, 0.45, 0); d.put(handle, d.cyl(0.07, 0.07, 0.4, 0xe2392d), 0, 0.9, 0.2).rotation.x = Math.PI / 2;
      d.put(null, d.box(0.15, 0.8, 0.9, 0x5b6170), 2.0, 0.4, 0.6);
      function seg(m, a, b) { const L = a.distanceTo(b); m.visible = L > 0.01; m.scale.set(1, L, 1); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); m.rotateX(Math.PI / 2); }
      function setup(i) {
        si = i; lift = 0; rope = 0; topBlock.clear(); botBlock.clear(); if (botBlock.parent) botBlock.parent.remove(botBlock);
        const ma = SET[i][1];
        for (let k = 0; k < Math.max(1, ma / 2); k++) wheel(topBlock, (k - (Math.max(1, ma / 2) - 1) / 2) * 0.65);
        if (ma > 1) { for (let k = 0; k < ma / 2; k++) wheel(botBlock, (k - (ma / 2 - 1) / 2) * 0.65); crate.add(botBlock); botBlock.position.y = 1.6; d.put(botBlock, d.box(0.06, 0.4, 0.06, 0x3b3f4a), 0, -0.3, 0); }
        c1.textContent = ma === 1 ? "As heavy as the crate" : `1/${ma} of the crate's weight`;
        c2.textContent = "0 m"; msg.textContent = ma === 1 ? "One fixed wheel: you pull down to lift up, but it's just as heavy." : `${ma} rope strands hold the crate, so each pull is ${ma} times easier!`;
      }
      const done = once(api, "More pulley wheels: less force, more rope. You trade distance for force!");
      const wp = new T.Vector3();
      d.frame = (dt) => {
        const ma = SET[si][1];
        if (cranking && lift < 3) { rope += dt * 1.6; lift = Math.min(3, rope / ma); if (lift >= 3) { cranking = false; doneSet.add(si); api.sfx("win"); msg.textContent = `Lifted 3 meters by pulling ${Math.round(rope)} meters of rope with ${ma === 1 ? "all your strength" : `1/${ma} of the force`}.`; if (doneSet.size >= 2) done(); } }
        crate.position.y = lift;
        drum.rotation.z = -rope * 2; handle.rotation.z = 0; coil.scale.set(1 + rope * 0.03, 1, 1 + rope * 0.03);
        c2.textContent = `${rope.toFixed(1)} m`;
        // rope strands
        const y0 = TOP - 0.28, y1 = lift + (ma > 1 ? 1.6 + 0.28 : 1.2);
        const xs = []; for (let k = 0; k < ma; k++) xs.push((k - (ma - 1) / 2) * 0.32);
        strands.forEach((m) => (m.visible = false));
        xs.forEach((x, k) => seg(strands[k], new T.Vector3(x, y0, 0), new T.Vector3(x, y1, 0)));
        topBlock.updateMatrixWorld(); wp.set(xs[xs.length - 1] + 0.3, TOP, 0);
        seg(strands[5], wp.clone(), new T.Vector3(2.0, 1.15, 0.6));
      };
      const wrap = chips(SET.map((s) => s[0]), 0, (i) => { mark(wrap, i); setup(i); }, { label: "pulleys" });
      const crank = holdBtn(btn("tang", "🔄 Hold to crank", () => {}), (v) => { cranking = v; if (v) api.sfx("tick"); });
      ctl.append(wrap, crank, btn("sky", "↺ Lower the crate", () => setup(si)));
      setup(0); d.start();
    }),
  });

  // ------------------------------------------------------------- Wind Power
  add({
    id: "windmill", world: "energy", icon: "🌬️", title: "Wind Power",
    std: "NGSS 4-PS3-4 · energy from wind",
    wonder: "Giant white turbines taller than a 20-story building spin slowly on hills and out at sea. They don't burn any fuel at all. How do they power people's homes?",
    predict: { q: "What happens when the wind blows harder?", options: ["The blades spin faster and make more electricity", "The turbine makes less electricity", "Nothing changes"], answer: 0 },
    explain: "Moving air has ENERGY. A WIND TURBINE's blades are shaped to catch the wind, so it pushes them around. The spinning blades turn a GENERATOR, which changes that motion energy into ELECTRICITY that travels through wires to homes. Stronger wind means much more electricity. In a dangerous storm, turbines turn their blades sideways and stop to stay safe. Wind is a RENEWABLE energy source: it won't run out, and it doesn't pollute the air.",
    home: "Make a paper pinwheel. Blow gently, then hard. Then try it outside on a windy day!",
    facts: ["re8", "re2", "re12"],
    mount: mount3d(function (root, api, S) {
      let wind = 30, rpm = 0, ang = 0; const seen = { calm: false, all: false };
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Change the wind. How many houses light up?"));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A wind turbine on a hill wired to four houses", target: [1.2, 3.4, 0], dist: 16, pitch: 0.18, bg: 0x9fd3ff, turn: 0.7, yaw: -0.2 });
      api.track(d.stop);
      const T = d.T;
      d.ground(18, 10, 0x6cc24a);
      d.put(null, d.sph(3, 0x5fae45, { flatShading: true }), -3, -1.6, -0.5).scale.set(1.4, 0.8, 1);
      const tw = d.group(); tw.position.set(-3, 0.7, -0.5);
      d.put(tw, d.cyl(0.12, 0.24, 6, 0xf4f1ea), 0, 3, 0); d.put(tw, d.box(0.5, 0.45, 1.0, 0xf4f1ea), 0, 6.1, -0.1);
      const hub = d.group(tw); hub.position.set(0, 6.1, 0.48);
      d.put(hub, d.sph(0.2, 0xf4f1ea), 0, 0, 0.05);
      const blades = []; for (let i = 0; i < 3; i++) { const b = d.group(hub); b.rotation.z = i * 2.094; const bl = d.box(0.26, 2.6, 0.06, 0xf4f1ea); bl.position.y = 1.4; b.add(bl); blades.push(bl); }
      const houses = [0, 1, 2, 3].map((i) => {
        const g = d.group(); g.position.set(1.4 + i * 1.9, 0, 0.8 - (i % 2) * 1.2);
        d.put(g, d.box(1.2, 1.0, 1.0, [0xffe8c8, 0xd8ecff, 0xffd6d6, 0xe0f4d8][i]), 0, 0.5, 0);
        const roof = d.put(g, d.cone(0.95, 0.7, 0xb5523a, null, 4), 0, 1.35, 0); roof.rotation.y = Math.PI / 4;
        const win = new T.MeshStandardMaterial({ color: 0x3b3f4a, emissive: 0xffc928, emissiveIntensity: 0 });
        [-0.28, 0.28].forEach((x) => { const w = new T.Mesh(new T.PlaneGeometry(0.28, 0.28), win); w.position.set(x, 0.55, 0.51); g.add(w); });
        return { g, win };
      });
      // power line
      const poles = []; for (let i = 0; i < 5; i++) { const p = d.put(null, d.cyl(0.05, 0.05, 2, 0x7a4a2a), -1.4 + i * 1.9, 1, -0.8); poles.push(p); }
      const wire = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 8, 4), d.mat(0x1b1b1b)); wire.rotation.z = Math.PI / 2; wire.position.set(2.4, 1.95, -0.8); d.scene.add(wire);
      const N = 120, wp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { wp[i * 3] = Math.random() * 18 - 9; wp[i * 3 + 1] = 1 + Math.random() * 7; wp[i * 3 + 2] = Math.random() * 6 - 3; }
      const wg = new T.BufferGeometry(); wg.setAttribute("position", new T.BufferAttribute(wp, 3));
      const streaks = new T.Points(wg, new T.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.7 })); d.scene.add(streaks);
      const pTag = d.tag(hub, "", 1.0, "you");
      const done = once(api, "Moving air spins the blades, and the generator turns that motion into electricity. Wind is renewable!");
      d.frame = (dt) => {
        const storm = wind > 90, w = wind / 100;
        const want = storm ? 0 : w * 4.5; rpm += (want - rpm) * Math.min(1, dt * (storm ? 1.5 : 0.8)); ang += rpm * dt;
        hub.rotation.z = -ang;
        blades.forEach((b) => (b.rotation.y += ((storm ? Math.PI / 2 : 0.15) - b.rotation.y) * Math.min(1, dt * 2)));
        const lit = storm ? 0 : Math.min(4, Math.floor((rpm / 4.5) * 5.2));
        houses.forEach((h, i) => (h.win.emissiveIntensity += ((i < lit ? 1.4 : 0) - h.win.emissiveIntensity) * Math.min(1, dt * 4)));
        streaks.material.opacity = 0.15 + w * 0.7;
        for (let i = 0; i < N; i++) { wp[i * 3] += dt * (1 + w * 14); if (wp[i * 3] > 9) wp[i * 3] = -9; }
        wg.attributes.position.needsUpdate = true;
        pTag.textContent = storm ? "Storm! Blades turned sideways to stay safe" : `${lit} of 4 houses powered`;
        if (lit === 0 && wind < 8) seen.calm = true;
        if (lit === 4) seen.all = true;
        if (seen.calm && seen.all) done();
      };
      const sl = slider("🌬️ Wind strength", 0, 100, wind, "Wind strength", (v) => {
        wind = v;
        msg.textContent = v < 8 ? "No wind, no spin, no electricity. The houses are dark." : v > 90 ? "Too stormy! The turbine turns its blades and stops so it won't break." : v > 70 ? "Strong wind! The blades spin fast and power every house." : "A breeze turns the blades slowly. Stronger wind makes much more electricity.";
      });
      ctl.append(sl.l, el("p", { cls: "lab-hint" }, "Try no wind, strong wind and a storm."));
      d.start();
    }),
  });

  // ------------------------------------------------------------- Bumper Carts
  add({
    id: "bumper", world: "energy", icon: "🛒", title: "Bumper Carts",
    std: "NGSS 4-PS3-3 · energy changes in collisions",
    wonder: "In a game of marbles, one shooter marble can send another one zooming off while the shooter stops dead. Where did the shooter's speed go?",
    predict: { q: "A fast cart hits a parked cart. What happens?", options: ["Energy moves to the parked cart and it rolls away", "Both carts stop forever", "The fast cart speeds up"], answer: 0 },
    explain: "Moving things have ENERGY of motion. The FASTER something moves, the more energy it has. When two things COLLIDE, energy moves from one to the other: the moving cart slows down and the parked cart starts rolling. Some energy also turns into SOUND (the bang) and a little heat. A HEAVY cart is harder to get moving, so it rolls away more slowly. A faster crash means more energy, a louder bang and a bigger push.",
    home: "Line up two marbles or toy cars. Roll one gently into the other, then roll it fast. What changes?",
    facts: ["fo19", "fo20", "fo15"],
    mount: mount3d(function (root, api, S) {
      let fast = 0, heavy = 0, run = null; const tried = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Set up the carts, then let the blue cart go."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "Two carts on a track", target: [0.6, 0.6, 0], dist: 15.5, pitch: 0.35, bg: 0xeef3ff, turn: 0.6 });
      api.track(d.stop);
      const T = d.T;
      d.ground(18, 6, 0xd9d4c8);
      d.put(null, d.box(16, 0.08, 1.6, 0x8a8f9c), 0, 0.04, 0); [-0.75, 0.75].forEach((z) => d.put(null, d.box(16, 0.18, 0.08, 0x5b6170), 0, 0.12, z));
      function cart(col) {
        const g = d.group(); d.put(g, d.box(1.3, 0.5, 1.0, col), 0, 0.5, 0); d.put(g, d.box(0.1, 0.4, 1.0, 0x13213a), 0.7, 0.5, 0);
        const wheels = []; for (const x of [-0.4, 0.4]) for (const z of [-0.5, 0.5]) { const w = d.cyl(0.18, 0.18, 0.1, 0x1b1b1b); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); g.add(w); wheels.push(w); }
        const load = d.group(g); for (let i = 0; i < 4; i++) d.put(load, d.box(0.5, 0.3, 0.4, 0xb5523a), (i % 2) * 0.55 - 0.27, 0.9 + Math.floor(i / 2) * 0.3, 0);
        load.visible = false; return { g, wheels, load, x: 0, v: 0, m: 1 };
      }
      const A = cart(0x2a7de1), B = cart(0xe2392d); A.g.children[1].position.x = 0.7; B.g.children[1].position.x = -0.7;
      const aT = d.tag(A.g, "", 1.2), bT = d.tag(B.g, "", 1.6);
      const bars = (v, m) => { const e = 0.5 * m * v * v, n = Math.min(10, Math.round(e / 1.6)); return n ? "⚡".repeat(Math.max(1, Math.min(6, n))) : "no energy"; };
      function place() { A.x = -6; A.v = 0; B.x = 1; B.v = 0; B.m = heavy ? 3 : 1; B.load.visible = !!heavy; run = null; }
      const done = once(api, "When things crash, energy moves from one to the other. Faster crashes move more energy!");
      d.frame = (dt) => {
        if (run) {
          A.x += A.v * dt; B.x += B.v * dt;
          if (!run.hit && B.x - A.x <= 1.4) {
            run.hit = true; const e = 0.85, ma = 1, mb = B.m, ua = A.v, ub = B.v;
            A.v = (ma * ua + mb * ub - mb * e * (ua - ub)) / (ma + mb); B.v = (ma * ua + mb * ub + ma * e * (ua - ub)) / (ma + mb);
            api.sfx(fast ? "thud" : "clink");
            msg.textContent = `Bang! The blue cart gave its energy to the ${heavy ? "heavy" : ""} red cart${heavy ? ", which is harder to move, so it rolls off slowly" : ", which zooms away"}.`;
            tried.add(`${fast}${heavy}`);
            if (tried.size >= 3 && [...tried].some((k) => k[0] === "1")) done();
          }
          [A, B].forEach((c) => { c.v *= Math.pow(0.82, dt); if (Math.abs(c.v) < 0.05) c.v = 0; });
          if (B.x > 7.2) { B.x = 7.2; B.v = 0; }
          if (run.hit && A.v === 0 && B.v === 0) run = null;
        }
        [A, B].forEach((c) => { c.g.position.x = c.x; c.wheels.forEach((w) => (w.rotation.y -= c.v * dt * 5)); });
        aT.textContent = `Blue ${bars(A.v, 1)}`; bT.textContent = `Red ${bars(B.v, B.m)}`;
      };
      const w1 = chips(["Slow push", "Fast push"], fast, (i) => { fast = i; mark(w1, i); place(); }, { label: "blue cart speed" });
      const w2 = chips(["Empty red cart", "Heavy red cart"], heavy, (i) => { heavy = i; mark(w2, i); place(); }, { label: "red cart load" });
      ctl.append(el("b", {}, "Blue cart"), w1, el("b", {}, "Red cart"), w2, btn("sky", "🛒 Let it go!", () => { place(); A.v = fast ? 7 : 3; run = { hit: false }; api.sfx("whoosh"); msg.textContent = "Rolling..."; }));
      place(); d.start();
    }),
  });

  // ------------------------------------------------------------- Wave Pool
  add({
    id: "waves", world: "energy", icon: "🌊", title: "Wave Pool",
    std: "NGSS 4-PS4-1 · waves and their patterns",
    wonder: "Waves roll across the ocean for thousands of kilometers. But a seagull sitting on the water just bobs up and down. If the waves are moving, why doesn't the seagull get carried away?",
    predict: { q: "As a wave passes a floating duck, the duck...", options: ["Bobs up and down but stays in about the same place", "Rides the wave all the way to the edge", "Sinks to the bottom"], answer: 0 },
    explain: "A WAVE is a moving pattern that carries ENERGY from place to place. In a water wave, the water itself mostly moves up and down, and the up-and-down pattern travels along. That's why a floating duck bobs but stays put. The top of a wave is the CREST and the bottom is the TROUGH. AMPLITUDE is how tall a wave is: taller waves carry more energy. WAVELENGTH is the distance from one crest to the next. Sound and light travel as waves too!",
    home: "Tie a rope to a doorknob and shake the other end up and down. Watch the wave travel along. Try shaking faster and bigger!",
    facts: ["ls17", "ls18", "ls21", "ls1"],
    mount: mount3d(function (root, api, S) {
      let amp = 0, len = 0, A = 0.25, k = 2 * Math.PI / 3.2, ph = 0; const changed = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Watch the duck. Then make bigger waves or change their spacing."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A wave pool with a rubber duck", target: [0, 0.4, 0], dist: 12, pitch: 0.32, bg: 0xdff1ff, turn: 0.6 });
      api.track(d.stop);
      const T = d.T;
      d.put(null, d.box(13, 0.3, 5, 0x9aa7b8), 0, -1.2, 0);
      [[-6.6, 0, 0.2, 1.6, 5], [6.6, 0, 0.2, 1.6, 5], [0, 0, 13.4, 1.6, 0.2]].forEach(([x, y, w, h, dd], i) => d.put(null, d.box(w, h, dd, 0xe8eef4), x, -0.5, i === 2 ? -2.6 : 0));
      const geo = new T.PlaneGeometry(12.8, 4.8, 160, 20); geo.rotateX(-Math.PI / 2);
      const P = geo.attributes.position;
      const water = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x2f8fe0, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.88, flatShading: false })); water.receiveShadow = true; d.scene.add(water);
      const front = d.put(null, d.box(13.4, 1.6, 0.05, 0xdff3ff, { transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), 0, -0.5, 2.45); front.castShadow = false;
      const paddle = d.put(null, d.box(0.2, 1.6, 4.6, 0xffc928), -6.3, 0, 0);
      const duck = d.group();
      const db = d.sph(0.35, 0xffd23f); db.scale.set(1.3, 0.85, 1); duck.add(db);
      d.put(duck, d.sph(0.22, 0xffd23f), 0.3, 0.38, 0); d.put(duck, d.cone(0.08, 0.2, 0xf07a24), 0.55, 0.36, 0).rotation.z = -Math.PI / 2;
      [-0.1, 0.1].forEach((z) => d.put(duck, d.sph(0.04, 0x1b1b1b), 0.42, 0.45, z));
      d.scene.add(duck);
      const post = d.put(null, d.cyl(0.04, 0.04, 2.2, 0xffffff), 0.6, 0.1, -1.6);
      [-0.5, 0, 0.5].forEach((y) => d.put(null, d.box(0.25, 0.03, 0.03, 0xe2392d), 0.7, y, -1.6));
      void post;
      const crest = new T.Object3D(); d.scene.add(crest); const cTag = d.tag(crest, "Crest", 0.35, "dark");
      const trough = new T.Object3D(); d.scene.add(trough); const tTag = d.tag(trough, "Trough", -0.35, "num");
      const duckTag = d.tag(duck, "Up and down!", 0.9, "you");
      const y = (x) => A * Math.sin(k * x - ph);
      const done = once(api, "Waves carry energy, not the water. The duck bobbed up and down as the waves passed by!");
      let watch = 0;
      d.frame = (dt) => {
        const tA = [0.25, 0.6][amp], tk = 2 * Math.PI / [3.2, 1.6][len];
        A += (tA - A) * Math.min(1, dt * 2); k += (tk - k) * Math.min(1, dt * 2);
        if (!d.reduced) ph += dt * 3; else ph += dt * 1;
        for (let i = 0; i < P.count; i++) { const x = P.getX(i), fade = Math.min(1, (x + 6.4) / 1.5); P.setY(i, y(x) * fade); }
        P.needsUpdate = true; geo.computeVertexNormals();
        paddle.position.y = Math.sin(-k * 6.3 - ph) * A * 0.9;
        const dx = 0.15 * A * Math.cos(k * 0 - ph); duck.position.set(dx, y(0) + 0.05, 0);
        duck.rotation.z = -Math.atan(A * k * Math.cos(-ph)) * 0.8;
        // find a crest and trough near x = 2
        const lam = 2 * Math.PI / k; let xc = (ph + Math.PI / 2) / k; xc = xc - Math.floor((xc - 1.5) / lam) * lam; const xt = xc - lam / 2 < -5 ? xc + lam / 2 : xc - lam / 2;
        crest.position.set(xc, y(xc), 0.6); trough.position.set(xt, y(xt), 0.6); cTag.hidden = xc > 6; tTag.hidden = xt > 6 || xt < -6;
        watch += dt; if (watch > 4) duckTag.hidden = true;
        if (changed.size >= 2) done();
      };
      const w1 = chips(["Small waves", "Big waves"], amp, (i) => { amp = i; mark(w1, i); changed.add("amp" + i); msg.textContent = i ? "Big waves have a bigger amplitude: they carry more energy. The duck bobs higher, but still stays in place!" : "Small waves carry less energy."; }, { label: "wave height" });
      const w2 = chips(["Long waves", "Short waves"], len, (i) => { len = i; mark(w2, i); changed.add("len" + i); msg.textContent = i ? "Short wavelength: the crests are closer together, so the duck bobs faster." : "Long wavelength: the crests are far apart."; }, { label: "wavelength" });
      ctl.append(el("b", {}, "Wave height (amplitude)"), w1, el("b", {}, "Crest spacing (wavelength)"), w2);
      d.start();
    }),
  });
})();
