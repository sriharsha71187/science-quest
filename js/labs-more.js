/* Science Quest — seven more lessons, built in 3D from the start.
 *   lifecycle  Life Cycle Wheel      (butterfly, frog, bean plant)
 *   fossils    Fossil Dig            (deeper layers are older)
 *   seasons    Season Maker          (Earth's tilt, not its distance)
 *   planets    Planet Parade         (the eight planets)
 *   float      Sink or Float         (wood, rocks, and a foil boat)
 *   mirrors    Light Bender          (mirrors reflect, a prism splits light)
 *   tug        Tug of War            (balanced and unbalanced forces)
 * Without WebGL each one shows a short note and lets the lesson go on.
 */
(function () {
  const { add, el, chips, anim } = window.Lab;
  const D2R = Math.PI / 180;
  function mount3d(fn) {
    return function (root, api) {
      if (window.Sq3D && window.Sq3D.ok()) { try { return fn(root, api, window.Sq3D); } catch (e) { console.error(e); root.innerHTML = ""; } }
      root.append(el("p", { cls: "lab-hint" }, "This experiment needs 3D graphics, which this browser can't show. Read the big idea on the next page instead!"));
      api.found();
    };
  }
  const scene = (root, ctl, extra) => { const s = el("div", { cls: "lab-stage" }); s.innerHTML = `<div class="gl-box scene"></div>${extra || ""}`; root.append(s, ctl); return s; };

  // ------------------------------------------------------------ Life cycles
  add({
    id: "lifecycle", world: "life", icon: "🦋", title: "Life Cycle Wheel",
    std: "NGSS 3-LS1-1 · life cycles",
    wonder: "A tiny caterpillar munches leaves for two weeks, then hangs upside down and hides in a shell. A few days later, out comes a butterfly! Where did the caterpillar go?",
    predict: { q: "What does a caterpillar turn into?", options: ["A butterfly, after resting in a chrysalis", "A bigger caterpillar, forever", "An earthworm"], answer: 0 },
    explain: "Every living thing has a LIFE CYCLE: it is born, grows, becomes an adult and makes new young, and the circle starts again. A butterfly goes egg, caterpillar (larva), chrysalis (pupa), adult. That big change is called METAMORPHOSIS. Frogs change too: eggs, tadpoles with tails, froglets and frogs. Plants have life cycles as well: seed, sprout, young plant, and a grown plant that makes new seeds.",
    home: "Soak a dry bean overnight, then put it in a wet paper towel inside a clear bag. Tape it to a window and watch its life cycle start!",
    facts: ["an12", "an13", "an14", "an29", "pl16"],
    mount: mount3d(function (root, api, S) {
      const CYC = {
        butterfly: { n: "🦋 Butterfly", st: ["Egg", "Caterpillar", "Chrysalis", "Butterfly"] },
        frog: { n: "🐸 Frog", st: ["Eggs", "Tadpole", "Froglet", "Frog"] },
        bean: { n: "🌱 Bean plant", st: ["Seed", "Sprout", "Young plant", "Grown plant with pods"] },
      };
      const KEYS = Object.keys(CYC); let cyc = 0, at = 0; const loops = new Set(); const seenIn = KEYS.map(() => new Set([0]));
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `<p class="state-name" aria-live="polite"><b></b></p>`);
      const nm = st.querySelector(".state-name b");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A turntable with the four stages of a life cycle", target: [0, 0.9, 0], dist: 9, pitch: 0.4, bg: 0xeaf7e6 });
      api.track(d.stop);
      const T = d.T;
      d.ground(10, 8, 0xcfe8c4);
      const wheel = d.group(); d.put(wheel, d.cyl(3, 3, 0.25, 0xf3efe2, null, 48), 0, 0.12, 0);
      const pads = [0, 1, 2, 3].map((i) => { const g = d.group(wheel); const a = (i / 4) * Math.PI * 2; g.position.set(Math.sin(a) * 2, 0.25, Math.cos(a) * 2); g.rotation.y = a; return g; });
      const arrows = [0, 1, 2, 3].map((i) => { const a = ((i + 0.5) / 4) * Math.PI * 2, c = d.cone(0.14, 0.35, 0xe08a2a); c.position.set(Math.sin(a) * 2.25, 0.35, Math.cos(a) * 2.25); c.rotation.set(Math.PI / 2, 0, -a - Math.PI / 2); c.rotation.order = "YXZ"; c.rotation.set(0, a + Math.PI / 2, Math.PI / 2); wheel.add(c); return c; });
      void arrows;
      const tags = pads.map((p) => d.tag(p, "", 1.6));
      const green = 0x55b947, leaf = () => { const l = d.sph(0.55, 0x3fae49, null, 16); l.scale.set(1, 0.08, 0.6); l.position.y = 0.03; return l; };
      const wings = [];
      function build(k) {
        wings.length = 0; tails.length = 0;
        pads.forEach((p) => p.clear());
        if (k === "butterfly") {
          pads[0].add(leaf()); for (let i = 0; i < 5; i++) { const e = d.sph(0.06, 0xf6f0c8); e.position.set(-0.2 + i * 0.1, 0.1, (i % 2) * 0.08); pads[0].add(e); }
          pads[1].add(leaf()); for (let i = 0; i < 7; i++) { const s = d.sph(0.11 - i * 0.004, i % 2 ? 0xffd34d : 0x2f9a46, null, 12); s.position.set(-0.35 + i * 0.12, 0.13 + Math.sin(i) * 0.02, 0); pads[1].add(s); }
          const twig = d.cyl(0.04, 0.04, 1.6, 0x8a5a2b); twig.position.set(0, 0.8, -0.2); pads[2].add(twig);
          const pts = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; pts.push(new T.Vector2(Math.sin(a) * 0.2 * (1 - 0.3 * Math.cos(a)), -Math.cos(a) * 0.4)); }
          const ch = d.mesh(new T.LatheGeometry(pts, 16), 0x7fb04a); ch.position.set(0, 0.95, 0); pads[2].add(ch);
          const body = d.mesh(new T.CapsuleGeometry(0.06, 0.4, 4, 8), 0x2a2f3a); body.rotation.x = Math.PI / 2; body.position.y = 0.6; pads[3].add(body);
          const ws = new T.Shape(); ws.moveTo(0, 0); ws.bezierCurveTo(0.3, 0.6, 0.8, 0.5, 0.7, 0.1); ws.bezierCurveTo(0.6, -0.2, 0.3, -0.3, 0, 0);
          [-1, 1].forEach((sd) => { const w = d.mesh(new T.ShapeGeometry(ws), d.mat(0xf07a24, { side: T.DoubleSide })); const g = new T.Group(); g.position.y = 0.6; w.rotation.x = -Math.PI / 2; w.scale.x = sd; g.add(w); pads[3].add(g); wings.push({ g, sd }); });
        }
        if (k === "frog") {
          const pond = () => { const w = d.cyl(0.75, 0.75, 0.06, d.mat(0x5ab8ff, { roughness: 0.15, transparent: true, opacity: 0.8 }), null, 24); w.position.y = 0.03; return w; };
          pads.forEach((p) => p.add(pond()));
          for (let i = 0; i < 14; i++) { const e = d.sph(0.09, d.mat(0xeaf6ff, { transparent: true, opacity: 0.7 }), null, 10); const a = i * 2.4, r = 0.12 * Math.sqrt(i); e.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r); pads[0].add(e); const dot = d.sph(0.03, 0x13213a, null, 6); dot.position.copy(e.position); pads[0].add(dot); }
          const tad = (p, s, tail) => { const b = d.sph(0.16 * s, 0x3a4a2a, null, 14); b.scale.set(1.2, 0.8, 1); b.position.y = 0.18; p.add(b); const tl = d.mesh(new T.ConeGeometry(0.08 * s, 0.5 * s * tail, 8), 0x5a6a3a); tl.rotation.z = Math.PI / 2; tl.position.set(-0.32 * s, 0.18, 0); p.add(tl); tails.push(tl); return b; };
          tad(pads[1], 1, 1);
          const fl = tad(pads[2], 1.2, 0.5); fl.material = d.mat(0x5a8a3a); [-1, 1].forEach((sd) => { const leg = d.mesh(new T.CapsuleGeometry(0.03, 0.18, 4, 6), 0x5a8a3a); leg.position.set(-0.05, 0.12, sd * 0.15); leg.rotation.x = sd * 0.9; pads[2].add(leg); });
          const fb = d.sph(0.3, 0x3fae49, null, 18); fb.scale.set(1.25, 0.75, 1); fb.position.y = 0.3; pads[3].add(fb);
          [-1, 1].forEach((sd) => { const e = d.sph(0.1, 0x3fae49, null, 10); e.position.set(0.22, 0.52, sd * 0.13); pads[3].add(e); const p2 = d.sph(0.05, 0x13213a, null, 8); p2.position.set(0.3, 0.55, sd * 0.13); pads[3].add(p2); const leg = d.mesh(new T.CapsuleGeometry(0.06, 0.32, 4, 8), 0x2f8a3a); leg.position.set(-0.25, 0.12, sd * 0.28); leg.rotation.set(sd * 1.1, 0, 0.6); pads[3].add(leg); });
        }
        if (k === "bean") {
          pads.forEach((p) => { const soil = d.cyl(0.7, 0.75, 0.15, 0x5a3a1e, null, 24); soil.position.y = 0.075; p.add(soil); });
          const bean = () => { const b = d.mesh(S.lumpy(0.13, 4, 0.1), 0xe8d8b0); b.scale.set(1.4, 0.8, 0.9); return b; };
          const b0 = bean(); b0.position.y = 0.22; pads[0].add(b0);
          const b1 = bean(); b1.position.y = 0.25; pads[1].add(b1); const root1 = d.cyl(0.02, 0.01, 0.3, 0xf3efe2, null, 6); root1.position.set(0.05, 0.12, 0); pads[1].add(root1); const sh = d.cyl(0.025, 0.025, 0.3, green, null, 6); sh.position.set(-0.02, 0.42, 0); sh.rotation.z = 0.4; pads[1].add(sh);
          const plant = (p, h, leaves, pods) => { const s = d.cyl(0.035, 0.045, h, green, null, 8); s.position.y = 0.15 + h / 2; p.add(s); for (let i = 0; i < leaves; i++) { const l = d.sph(0.2, 0x3fae49, null, 12); l.scale.set(1, 0.15, 0.55); const sd = i % 2 ? 1 : -1; l.position.set(sd * 0.2, 0.15 + h * (0.45 + 0.5 * i / leaves), 0); l.rotation.z = sd * -0.4; p.add(l); } for (let i = 0; i < pods; i++) { const pd = d.mesh(new T.CapsuleGeometry(0.04, 0.3, 4, 8), 0x7fb04a); pd.position.set((i % 2 ? 1 : -1) * 0.12, 0.15 + h * 0.5 + i * 0.12, 0.1); pd.rotation.z = 0.3; p.add(pd); } };
          plant(pads[2], 0.7, 2, 0); plant(pads[3], 1.3, 6, 3);
        }
      }
      const tails = [];
      let spin = 0, want = 0;
      function show() {
        const k = KEYS[cyc], C = CYC[k];
        pads.forEach((p, i) => { tags[i].textContent = `${i + 1}. ${C.st[i]}`; tags[i].classList.toggle("dark", i === at); });
        nm.textContent = `${C.n}: ${C.st[at]}`;
        want = -at * (Math.PI / 2); // bring this stage to the front
      }
      d.frame = (dt, t) => {
        spin += (want - spin) * Math.min(1, dt * 5); wheel.rotation.y = spin;
        if (!d.reduced) { wings.forEach((w) => (w.g.rotation.z = w.sd * Math.sin(t * 8) * 0.5)); tails.forEach((tl, i) => (tl.rotation.y = Math.sin(t * 9 + i) * 0.4)); }
      };
      function ui() {
        ctl.innerHTML = "";
        ctl.append(chips(KEYS.map((k) => CYC[k].n), cyc, (k) => { cyc = k; at = 0; build(KEYS[k]); spin = want = 0; show(); ui(); api.sfx("pop"); }, { label: "life cycle" }));
        const b = el("button", { cls: "btn go", type: "button" }, "➡️ Next stage");
        b.addEventListener("click", () => {
          at = (at + 1) % 4; want -= Math.PI / 2; seenIn[cyc].add(at); api.sfx("tick");
          const k = KEYS[cyc], C = CYC[k];
          nm.textContent = `${C.n}: ${C.st[at]}`;
          pads.forEach((p, i) => tags[i].classList.toggle("dark", i === at));
          if (at === 0 && seenIn[cyc].size === 4) { loops.add(cyc); api.sfx("good"); api.coach(`Back to the start! The ${k === "bean" ? "grown plant made seeds" : "adult laid eggs"}, so the cycle goes round and round.`); }
          if (loops.size >= 2) api.found();
        });
        ctl.append(b, el("p", { cls: "lab-hint" }, "Go all the way round two different life cycles."));
      }
      build("butterfly"); show(); ui(); d.start();
    }),
  });

  // ------------------------------------------------------------- Fossil Dig
  add({
    id: "fossils", world: "earth", icon: "🦴", title: "Fossil Dig",
    std: "NGSS 3-LS4-1 · fossils and rock layers",
    wonder: "Scientists once found the fossil of a fish on top of a tall, dry mountain. How did a fish end up up there, and how do scientists know how old it is?",
    predict: { q: "In layers of rock, where are the oldest fossils?", options: ["Deepest down, in the bottom layers", "Right at the top", "Fossils are all the same age"], answer: 0 },
    explain: "A FOSSIL is the shape or remains of a living thing from long ago, saved in rock. Mud and sand pile up in LAYERS, one on top of another, over millions of years. So the deeper the layer, the older it is, and the older its fossils. Fossils tell us what lived long ago and how places changed: a sea fossil on a mountain means that land was once under water. Some animals in fossils, like dinosaurs, are now EXTINCT. Scientists who study fossils are called PALEONTOLOGISTS.",
    home: "Press a shell or a leaf into a flat lump of play dough, then take it out. The print it leaves is like a trace fossil!",
    facts: ["la20", "la21", "hb21", "hb23", "an17"],
    mount: mount3d(function (root, api, S) {
      const LAYERS = [
        { n: "Top layer", age: "about 20,000 years old", col: 0xc8a06a, f: [["Woolly mammoth tooth", "tooth"], ["Seashell", "shell"]] },
        { n: "Middle layer", age: "about 70 million years old", col: 0xb07a45, f: [["Dinosaur skull", "skull"], ["Dinosaur bones", "bones"]] },
        { n: "Bottom layer", age: "about 400 million years old", col: 0x8a5a3a, f: [["Trilobite", "trilobite"], ["Ancient fish", "fish"], ["Ammonite", "ammonite"]] },
      ];
      let dug = 0; const found = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `<p class="lab-hint msg" aria-live="polite">Dig down one layer at a time. Tap each fossil you uncover.</p><div class="sort"><div><b>Found 🦴</b><p class="c1">…</p></div><div><b>Deepest so far</b><p class="c2 small">Sand on top</p></div></div>`);
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A dig site with rock layers", target: [0, 0.2, 0], dist: 10, pitch: 0.75, bg: 0xfdf0dc });
      api.track(d.stop);
      const T = d.T, bone = 0xf3e7cf;
      d.put(null, d.box(9, 0.4, 7, 0xe8d39a), 0, -2.6, 0);
      const slabs = [], fossils = [];
      const mk = {
        tooth: () => { const g = new T.Group(); for (let i = 0; i < 4; i++) { const r = d.box(0.14, 0.3, 0.6, 0xe8dcc2); r.position.x = i * 0.16; g.add(r); } return g; },
        shell: () => { const g = new T.Group(); for (let i = 0; i < 7; i++) { const r = d.cyl(0.03, 0.03, 0.7, 0xf0d8c0, null, 6); r.rotation.set(Math.PI / 2, 0, (i - 3) * 0.22); r.position.z = 0.0; r.position.x = Math.sin((i - 3) * 0.22) * 0.3; g.add(r); } const b = d.sph(0.38, 0xf5e2cc, null, 16); b.scale.set(1, 0.25, 1); g.add(b); return g; },
        skull: () => { const g = new T.Group(); const h = d.box(0.9, 0.45, 0.5, bone); g.add(h); const j = d.box(0.7, 0.12, 0.42, bone); j.position.set(0.3, -0.25, 0); g.add(j); for (let i = 0; i < 6; i++) { const tth = d.cone(0.035, 0.12, 0xffffff, null, 5); tth.rotation.x = Math.PI; tth.position.set(0.05 + i * 0.1, -0.12, 0.18); g.add(tth); } const eye = d.sph(0.1, 0x5a3a1e); eye.position.set(-0.15, 0.08, 0.24); g.add(eye); return g; },
        bones: () => { const g = new T.Group(); for (let i = 0; i < 6; i++) { const v = d.mesh(new T.CapsuleGeometry(0.09, 0.15, 4, 8), bone); v.rotation.z = Math.PI / 2; v.position.x = i * 0.3 - 0.75; g.add(v); } for (let i = 0; i < 4; i++) { const rb = d.mesh(new T.TorusGeometry(0.35, 0.03, 6, 16, Math.PI), bone); rb.position.set(i * 0.3 - 0.45, -0.05, 0); rb.rotation.x = Math.PI / 2; g.add(rb); } return g; },
        trilobite: () => { const g = new T.Group(); const b = d.sph(0.4, 0x6b5a4a, null, 16); b.scale.set(0.7, 0.2, 1); g.add(b); for (let i = 0; i < 6; i++) { const s = d.mesh(new T.TorusGeometry(0.22 - Math.abs(i - 2.5) * 0.03, 0.025, 6, 16, Math.PI), 0x4a3a2a); s.rotation.set(Math.PI / 2, 0, Math.PI / 2); s.position.set(0, 0.05, (i - 2.5) * 0.12); g.add(s); } return g; },
        fish: () => { const g = new T.Group(); const sp = d.cyl(0.025, 0.025, 1.1, 0x5a4a3a, null, 6); sp.rotation.z = Math.PI / 2; g.add(sp); for (let i = 0; i < 8; i++) { const r = d.cyl(0.015, 0.015, 0.45 - Math.abs(i - 3.5) * 0.04, 0x5a4a3a, null, 5); r.rotation.x = Math.PI / 2; r.position.x = -0.35 + i * 0.1; g.add(r); } const hd = d.sph(0.14, 0x5a4a3a, null, 10); hd.position.x = 0.6; g.add(hd); const tl = d.cone(0.2, 0.25, 0x5a4a3a, null, 3); tl.rotation.z = -Math.PI / 2; tl.position.x = -0.65; g.add(tl); return g; },
        ammonite: () => { const pts = []; for (let i = 0; i <= 60; i++) { const a = i * 0.25, r = 0.04 + i * 0.0075; pts.push(new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); } return d.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, 0.06, 8), 0x7a6a5a); },
      };
      LAYERS.forEach((L, i) => {
        const y = -0.6 - i * 0.7;
        const slab = d.box(6, 0.66, 4.5, d.mat(L.col, { roughness: 1, flatShading: true })); slab.position.y = y; d.scene.add(slab);
        // fossils sit just under the top face of their layer, hidden until it is dug away
        L.f.forEach(([name, kind], j) => {
          const f = mk[kind](); f.position.set(-1.8 + j * (3.6 / Math.max(1, L.f.length - 1)) * (L.f.length > 1 ? 1 : 0), y - 0.15, (j % 2 ? 0.8 : -0.6)); f.visible = false; d.scene.add(f);
          f.userData = { name, layer: i }; fossils.push(f);
        });
        slabs.push(slab);
      });
      const sand = d.box(6.05, 0.5, 4.55, d.mat(0xe8d39a, { roughness: 1 })); sand.position.y = -0.0; d.scene.add(sand);
      const tags = fossils.map((f) => { const e = d.tag(f, "?", 0.5); e.hidden = true; return e; });
      let lift = null;
      function dig() {
        if (lift || dug > LAYERS.length) return;
        const top = dug === 0 ? sand : slabs[dug - 1]; let t = 0; api.sfx("thud");
        lift = anim(api, (dt) => {
          t += dt; top.position.y += dt * 6; top.position.x += dt * 9; top.rotation.z -= dt * 0.6;
          if (t > 0.7) {
            top.visible = false; lift = null;
            const layer = dug; dug++;
            fossils.forEach((f) => { if (f.userData.layer === layer) { f.visible = true; f.position.y += 0.45; } });
            slabs.forEach((s, i) => { if (i === layer) s.position.y -= 0.0; });
            const L = LAYERS[layer];
            if (L) { msg.textContent = `${L.n}: ${L.age}. Tap the fossils to dig them out!`; st.querySelector(".c2").textContent = `${L.n} (${L.age})`; }
            ui(); return false;
          }
        });
      }
      d.onTap(() => fossils.filter((f) => f.visible), (hit) => {
        const f = d.owner(hit, fossils); if (!f) return;
        const i = fossils.indexOf(f); if (found.has(i)) return;
        found.add(i); tags[i].hidden = false; tags[i].textContent = f.userData.name; api.sfx("clink");
        f.position.y += 0.25;
        const L = LAYERS[f.userData.layer];
        msg.textContent = `${f.userData.name}! From the ${L.n.toLowerCase()}, ${L.age}.`;
        st.querySelector(".c1").textContent = [...found].map((k) => fossils[k].userData.name).join(", ");
        if (f.userData.layer === 2 && [...found].some((k) => fossils[k].userData.layer === 0)) { api.found(); api.coach("The bottom fossils are hundreds of millions of years older than the top ones. Deeper means older!"); }
        if (f.userData.name === "Ancient fish") api.coach("A fish fossil in rock means this land was once under the sea!");
      });
      function ui() {
        ctl.innerHTML = "";
        const left = LAYERS.length - dug;
        const b = el("button", { cls: "btn tang", type: "button" }, dug === 0 ? "⛏️ Brush away the sand" : left > 0 ? "⛏️ Dig one layer deeper" : "🏁 You reached the bottom!");
        b.disabled = left <= 0 && dug > 0; b.addEventListener("click", dig);
        ctl.append(b, el("p", { cls: "lab-hint" }, "Tap fossils to collect them. Drag to look around the dig."));
      }
      ui(); d.start();
    }),
  });

  // ------------------------------------------------------------ Season Maker
  add({
    id: "seasons", world: "space", icon: "🌞", title: "Season Maker",
    std: "NGSS 5-ESS1-2 (stretch) · seasons",
    wonder: "In summer the Sun is still up at bedtime and the sidewalk is hot. In winter it's dark before dinner. Does Earth get closer to the Sun in summer?",
    predict: { q: "Why is summer warmer than winter?", options: ["Earth is tilted, so our half leans toward the Sun in summer", "Earth gets much closer to the Sun in summer", "The Sun burns hotter in summer"], answer: 0 },
    explain: "Earth takes one YEAR to ORBIT the Sun, and its AXIS is TILTED. All year it leans the same way in space. For part of the orbit, our half of Earth leans toward the Sun: the Sun climbs high, its light hits us straight on, and days are long. That's summer. Half a year later we lean away: the Sun stays low, its light is spread out, and days are short. That's winter. Earth's distance from the Sun barely changes, and it's actually a little closer in January!",
    home: "Put a stick in the ground and mark the end of its shadow at noon once a month. In winter the noon shadow is long; in summer it's short, because the Sun is higher.",
    facts: ["sp5", "sp3", "sp28"],
    mount: mount3d(function (root, api, S) {
      const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      let m = 5; const seen = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `<div class="season-row"><svg viewBox="0 0 200 110" class="lab-svg noon" aria-hidden="true"><rect width="200" height="110" rx="12" fill="#8fd0ff"/><rect y="88" width="200" height="22" fill="#6cc24a"/><path class="arc" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><circle class="sun" r="9" fill="#ffc928" stroke="#c98a00" stroke-width="2"/><line class="stick" x1="100" y1="88" x2="100" y2="66" stroke="#8a5a2b" stroke-width="4"/><path class="shadow" fill="rgb(19 33 58 / .35)"/></svg>
        <div class="season-read"><p class="state-name"><b>June</b></p><p class="lab-hint sea"></p><div class="bar-row"><span>Daylight</span><span class="bar"><i class="day" style="background:#ffc928"></i></span><b class="hrs"></b></div></div></div>`);
      const d = S.stage(st.querySelector(".gl-box"), { label: "Earth going around the Sun with its tilted axis", target: [0, 0, 0], dist: 15, pitch: 0.55, bg: 0x0d1630, hemi: 0.05, sunI: 0 });
      api.track(d.stop);
      const T = d.T;
      d.scene.add(S.stars(500, 40));
      const sunBall = new T.Mesh(new T.SphereGeometry(1.1, 32, 16), new T.MeshBasicMaterial({ color: 0xffd34d })); d.scene.add(sunBall);
      const halo = S.glow(0xffb02e, 5); d.scene.add(halo);
      const light = new T.PointLight(0xfff4e0, 120, 0, 1.6); d.scene.add(light);
      d.scene.add(new T.AmbientLight(0x6070a0, 0.12));
      const R = 5.2;
      const ring = new T.Mesh(new T.TorusGeometry(R, 0.015, 6, 160), new T.MeshBasicMaterial({ color: 0x3d5070 })); ring.rotation.x = Math.PI / 2; d.scene.add(ring);
      const earthG = d.group(); const tilt = new T.Group(); tilt.rotation.z = -23.4 * D2R; earthG.add(tilt);
      const globe = S.planet(0.6, S.earthTexture()); tilt.add(globe);
      tilt.add(new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 1.8, 6), new T.MeshBasicMaterial({ color: 0xc8d3ea })));
      const youMat = new T.MeshBasicMaterial({ color: 0xffc928 }), you = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), youMat);
      const lat = 45 * D2R; you.position.set(Math.cos(lat) * 0.61, Math.sin(lat) * 0.61, 0); globe.add(you);
      const lab = d.tag(earthG, "", 1.1);
      const svg = st.querySelector(".noon"), sunEl = svg.querySelector(".sun"), arc = svg.querySelector(".arc"), sh = svg.querySelector(".shadow");
      function update() {
        const day = m * 30.4 + 15, decl = 23.44 * Math.sin((2 * Math.PI * (day - 80)) / 365);
        // Earth's place in its orbit: in June our northern half leans toward the Sun
        const th = Math.PI + (2 * Math.PI * (day - 172)) / 365;
        earthG.position.set(R * Math.cos(th), 0, R * Math.sin(th));
        // face "you" toward the Sun so the noon view matches
        globe.rotation.y = -th + Math.PI;
        const alt = 90 - 45 + decl, latR = 45 * D2R, dr = decl * D2R;
        const hrs = (2 / 15) * Math.acos(Math.max(-1, Math.min(1, -Math.tan(latR) * Math.tan(dr)))) / D2R;
        const season = decl > 12 ? "Summer" : decl < -12 ? "Winter" : day < 172 ? "Spring" : "Fall";
        st.querySelector(".state-name b").textContent = `${MON[m]}: ${season}`;
        st.querySelector(".sea").textContent = alt > 55 ? "The noon Sun is high, so its light is strong." : alt < 35 ? "The noon Sun is low, so its light is spread out and weak." : "The noon Sun is in between.";
        st.querySelector(".day").style.width = (hrs / 24 * 100).toFixed(0) + "%";
        st.querySelector(".hrs").textContent = hrs.toFixed(1) + " hours";
        lab.textContent = `${MON[m]} · our half leans ${decl > 5 ? "toward" : decl < -5 ? "away from" : "sideways to"} the Sun`;
        const a = alt * D2R, sx = 100 - Math.cos(a) * 80, sy = 88 - Math.sin(a) * 80;
        sunEl.setAttribute("cx", sx.toFixed(1)); sunEl.setAttribute("cy", sy.toFixed(1));
        arc.setAttribute("d", `M20 88 A80 ${(80 * Math.sin(a)).toFixed(1)} 0 0 1 180 88`);
        const len = Math.min(95, 22 / Math.tan(a)); sh.setAttribute("d", `M98 88 L102 88 L${(100 + len).toFixed(1)} 92 L${(100 + len).toFixed(1)} 90 Z`);
        seen.add(season);
        if (seen.has("Summer") && seen.has("Winter") && !update.done) { update.done = true; api.found(); api.coach("Same distance from the Sun all year, but in summer we lean toward it and in winter we lean away. The tilt makes the seasons!"); }
        d.draw();
      }
      d.frame = (dt) => { if (!d.reduced) halo.material.rotation += dt * 0.1; };
      const s = el("input", { type: "range", min: "0", max: "11", value: String(m), "aria-label": "Month" });
      s.addEventListener("input", () => { m = +s.value; update(); api.sfx("tick"); });
      const sl = el("label", { cls: "slider" }, "<span>📅 Move Earth through the year</span>"); sl.append(s);
      const play = el("button", { cls: "btn sky", type: "button" }, "▶ Play a whole year");
      play.addEventListener("click", () => { let t = 0; const m0 = m; anim(api, (dt) => { t += dt; const nm2 = (m0 + Math.floor(t * 2)) % 12; if (nm2 !== m) { m = nm2; s.value = String(m); update(); } if (t >= 6) return false; }); });
      ctl.append(sl, play);
      update(); d.start();
    }),
  });

  // ----------------------------------------------------------- Planet Parade
  add({
    id: "planets", world: "space", icon: "🪐", title: "Planet Parade",
    std: "Space: the solar system",
    wonder: "Our Sun is a star, and eight planets travel around it. One is so big that more than a thousand Earths could fit inside. Which one is it?",
    predict: { q: "Which planet is the biggest?", options: ["Jupiter", "Earth", "Mars"], answer: 0 },
    explain: "Our SOLAR SYSTEM is the Sun and everything that ORBITS it. The Sun is a STAR, much closer to us than any other. Its gravity keeps eight planets going around it: Mercury (closest), Venus (hottest, wrapped in thick clouds), Earth (our home), Mars (the red planet), Jupiter (the biggest), Saturn (bright rings), Uranus and Neptune (farthest, icy and blue). Planets closer to the Sun go around faster.",
    home: "On a clear night, look for a bright 'star' that doesn't twinkle. It's probably a planet, like Venus or Jupiter!",
    facts: ["sp8", "sp7", "sp9", "sp10", "sp11", "sp12"],
    mount: mount3d(function (root, api, S) {
      const P = [
        ["Mercury", 0.18, 2.4, 0xa39b91, "The closest planet to the Sun, and the fastest. A year there is only 88 days!"],
        ["Venus", 0.3, 3.3, 0xe8c58a, "The hottest planet: thick clouds trap the Sun's heat like a blanket."],
        ["Earth", 0.32, 4.3, 0x2f86e6, "Our home, the only planet we know with life and liquid oceans."],
        ["Mars", 0.24, 5.3, 0xc8553a, "The red planet. Its dust is full of rust!"],
        ["Jupiter", 0.9, 7.2, 0xd9a877, "The biggest planet. More than 1,000 Earths could fit inside!"],
        ["Saturn", 0.75, 9.3, 0xe8d39a, "Its bright rings are made of chunks of ice and rock."],
        ["Uranus", 0.5, 11.1, 0x8fe0e8, "An icy giant that spins tipped over on its side."],
        ["Neptune", 0.48, 12.7, 0x2f5ae6, "The farthest planet, with the fastest winds."],
      ];
      const seen = new Set(); let focus = -1;
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `<p class="lab-hint msg" aria-live="polite">Tap a planet, or pick one below.</p>`);
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "The Sun and the eight planets", target: [0, 0, 0], dist: 24, pitch: 0.55, bg: 0x0b1228, hemi: 0.05, sunI: 0, turn: 0.8 });
      api.track(d.stop);
      const T = d.T;
      d.scene.add(S.stars(700, 60));
      const sun = new T.Mesh(new T.SphereGeometry(1.4, 32, 16), new T.MeshBasicMaterial({ color: 0xffd34d })); d.scene.add(sun);
      const halo = S.glow(0xffb02e, 6); d.scene.add(halo);
      d.scene.add(new T.PointLight(0xfff4e0, 260, 0, 1.4), new T.AmbientLight(0x8090c0, 0.18));
      function bands(base, cols, seed) { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"), r = S.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 128); for (let y = 0; y < 128; y += 6 + r() * 10) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.5; g.fillRect(0, y, 256, 3 + r() * 8); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
      const planets = P.map(([n, r, a, col], i) => {
        const orbit = new T.Mesh(new T.TorusGeometry(a, 0.01, 4, 160), new T.MeshBasicMaterial({ color: 0x2d3d60 })); orbit.rotation.x = Math.PI / 2; d.scene.add(orbit);
        const map = n === "Earth" ? S.earthTexture() : n === "Jupiter" ? bands("#d9a877", ["#b5794a", "#f3dcb8", "#c88d5a"], 3) : n === "Saturn" ? bands("#e8d39a", ["#cfb57a", "#f6e8c3"], 5) : null;
        const m = new T.Mesh(new T.SphereGeometry(r, 32, 16), new T.MeshStandardMaterial({ color: map ? 0xffffff : col, map, roughness: 0.85 }));
        if (n === "Saturn") { const rg = new T.Mesh(new T.TorusGeometry(r * 1.75, r * 0.4, 2, 64), new T.MeshStandardMaterial({ color: 0xd9c690, roughness: 0.9 })); rg.scale.z = 0.05; rg.rotation.x = Math.PI / 2 - 0.4; m.add(rg); }
        if (n === "Uranus") m.rotation.z = 1.7;
        d.scene.add(m);
        const tag = d.tag(m, n, r + 0.25);
        return { m, a, r, ang: i * 1.7, speed: 1.6 / Math.pow(a, 1.5) * 3, tag };
      });
      const camTarget = new T.Vector3(), camWant = new T.Vector3(); let camDist = 24, distWant = 24;
      d.frame = (dt) => {
        planets.forEach((p) => { if (!d.reduced) p.ang += p.speed * dt * 0.25; p.m.position.set(Math.cos(p.ang) * p.a, 0, -Math.sin(p.ang) * p.a); p.m.rotation.y += dt * 0.4; });
        if (focus >= 0) camWant.copy(planets[focus].m.position); else camWant.set(0, 0, 0);
        camTarget.lerp(camWant, Math.min(1, dt * 3)); camDist += (distWant - camDist) * Math.min(1, dt * 3);
        d.look(camTarget.toArray(), camDist);
      };
      function pick(i) {
        focus = i; distWant = Math.max(4, P[i][1] * 9 + 2.5); seen.add(i); api.sfx("pop");
        msg.textContent = `${P[i][0]}: ${P[i][4]}`;
        planets.forEach((p, k) => p.tag.classList.toggle("dark", k === i));
        ctl.querySelectorAll(".chip").forEach((c, k) => c.classList.toggle("on", k === i));
        if (seen.size >= 5 && !pick.done) { pick.done = true; api.found(); api.coach("You toured the solar system! Jupiter is the giant, Mercury is closest, and Neptune is farthest away."); }
      }
      d.onTap(() => planets.map((p) => p.m), (hit) => { const o = d.owner(hit, planets.map((p) => p.m)); if (o) pick(planets.findIndex((p) => p.m === o)); });
      ctl.append(chips(P.map((p) => p[0]), null, (k) => pick(k), { label: "planets" }));
      const all = el("button", { cls: "btn grape", type: "button" }, "🔭 See the whole solar system");
      all.addEventListener("click", () => { focus = -1; distWant = 24; msg.textContent = "Planets closer to the Sun go around faster."; planets.forEach((p) => p.tag.classList.remove("dark")); });
      ctl.append(all);
      d.start();
    }),
  });

  // ------------------------------------------------------------ Sink or Float
  add({
    id: "float", world: "matter", icon: "🛟", title: "Sink or Float",
    std: "NGSS 2-PS1-1 · properties of materials",
    wonder: "A giant ship made of steel floats across the ocean, but a tiny steel key sinks straight to the bottom of the bath. How can that be?",
    predict: { q: "A big, heavy log falls into a lake. What happens?", options: ["It floats", "It sinks because it's heavy", "Only small things can float"], answer: 0 },
    explain: "Whether something floats depends on what it's made of and its shape, not just how heavy it is. Wood is lighter than the same amount of water, so even a huge log FLOATS. A rock or a key is heavier than the same amount of water, so it SINKS. Shape matters too: a flat foil boat spreads out and pushes away lots of water, so the water pushes back up hard enough to hold it. Squash the same foil into a ball and it sinks! That's how steel ships float.",
    home: "Make a boat from a square of foil and float it in the sink. Add coins one at a time. How many can it carry before it sinks? Then squash it into a ball and try again.",
    facts: ["ma20", "ma16", "me10"],
    mount: mount3d(function (root, api, S) {
      const OBJ = [["🪵", "Wood block", true, "wood"], ["🪨", "Rock", false, "rock"], ["🍎", "Apple", true, "apple"], ["🔑", "Metal key", false, "key"], ["🦆", "Rubber duck", true, "duck"], ["🪙", "Coin", false, "coin"], ["🛶", "Foil boat", true, "boat"], ["⚪", "Foil ball (same foil!)", false, "ball"]];
      const tested = {}; let busy = false;
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `<p class="lab-hint msg" aria-live="polite">Drop something in the water. Will it sink or float?</p><div class="sort"><div><b>Floats 🛟</b><p class="c1">…</p></div><div><b>Sinks ⬇️</b><p class="c2">…</p></div></div>`);
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A glass tank of water", target: [0, 1.4, 0], dist: 9, pitch: 0.3, bg: 0xeaf6ff });
      api.track(d.stop);
      const T = d.T, W = 4.4, H = 2.6, Dp = 2.4, LVL = 2.0;
      d.put(null, d.box(7, 0.3, 4, 0xd2b48c), 0, -0.15, 0);
      const glass = new T.Mesh(new T.BoxGeometry(W, H, Dp), new T.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false })); glass.position.y = H / 2; d.scene.add(glass);
      const rim = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(W, H, Dp)), new T.LineBasicMaterial({ color: 0x6f84a5 })); rim.position.y = H / 2; d.scene.add(rim);
      const water = new T.Mesh(new T.BoxGeometry(W - 0.04, LVL, Dp - 0.04), new T.MeshStandardMaterial({ color: 0x3aa0ec, transparent: true, opacity: 0.42, roughness: 0.1, depthWrite: false })); water.position.y = LVL / 2; d.scene.add(water);
      const metal = (c) => d.mat(c, { metalness: 0.8, roughness: 0.3 });
      const mk = {
        wood: () => d.box(0.8, 0.4, 0.5, 0xc8a06a), rock: () => d.mesh(S.lumpy(0.3, 6, 0.4), 0x8c8f9c, { flatShading: true }),
        apple: () => { const g = new T.Group(); g.add(d.sph(0.3, 0xe2392d)); const s = d.cyl(0.02, 0.02, 0.15, 0x5a3a1e); s.position.y = 0.32; g.add(s); return g; },
        key: () => { const g = new T.Group(); const r = d.mesh(new T.TorusGeometry(0.12, 0.04, 8, 16), metal(0xd9a63a)); r.position.x = -0.25; g.add(r); g.add(Object.assign(d.box(0.4, 0.05, 0.06, metal(0xd9a63a)), { position: new T.Vector3(0.05, 0, 0) })); return g; },
        duck: () => { const g = new T.Group(); const b = d.sph(0.3, 0xffd34d); b.scale.set(1.3, 0.8, 1); g.add(b); const h = d.sph(0.18, 0xffd34d); h.position.set(0.3, 0.3, 0); g.add(h); const bk = d.cone(0.07, 0.18, 0xf07a24); bk.rotation.z = -Math.PI / 2; bk.position.set(0.5, 0.28, 0); g.add(bk); return g; },
        coin: () => d.cyl(0.18, 0.18, 0.04, metal(0xd9a63a)),
        boat: () => { const g = new T.Group(); const f = metal(0xdfe5ec); const base = d.box(0.9, 0.03, 0.55, f); g.add(base); [[0, 0.1, 0.28, 0.9, 0.2, 0.03], [0, 0.1, -0.28, 0.9, 0.2, 0.03], [0.45, 0.1, 0, 0.03, 0.2, 0.55], [-0.45, 0.1, 0, 0.03, 0.2, 0.55]].forEach(([x, y, z, w, h, dd]) => g.add(Object.assign(d.box(w, h, dd, f), { position: new T.Vector3(x, y, z) }))); return g; },
        ball: () => d.mesh(S.lumpy(0.16, 9, 0.5), d.mat(0xdfe5ec, { metalness: 0.9, roughness: 0.25, flatShading: true })),
      };
      const inTank = []; const BN = 24, bub = new T.InstancedMesh(new T.SphereGeometry(0.04, 6, 4), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), BN); d.scene.add(bub);
      const B = []; const o3 = new T.Object3D(); let tt = 0;
      function drop(k) {
        if (busy) return; busy = true;
        const [emo, n, fl, kind] = OBJ[k], m = mk[kind]();
        const slot = inTank.length % 4; const x = -1.5 + slot * 1.0, z = (Math.floor(inTank.length / 4) % 2 ? 0.5 : -0.4);
        m.position.set(x, H + 0.9, z); d.scene.add(m);
        const o = { m, fl, vy: 0, kind, x, z, settled: false, k }; inTank.push(o);
        while (inTank.length > 6) { const old = inTank.shift(); d.scene.remove(old.m); }
        api.sfx("whoosh");
        setTimeout(() => {
          busy = false; tested[k] = fl; api.sfx(fl ? "pop" : "thud");
          msg.textContent = `${emo} ${n} ${fl ? "floats!" : "sinks!"}` + (kind === "ball" ? " Same foil as the boat, but squashed small, so it sinks!" : kind === "boat" ? " Its wide shape pushes away lots of water." : "");
          st.querySelector(".c1").textContent = OBJ.filter((x, i) => tested[i] === true).map((x) => x[0]).join(" ") || "…";
          st.querySelector(".c2").textContent = OBJ.filter((x, i) => tested[i] === false).map((x) => x[0]).join(" ") || "…";
          const n2 = Object.keys(tested).length;
          if (n2 >= 5 && Object.values(tested).includes(true) && Object.values(tested).includes(false)) api.found();
          if (tested[6] != null && tested[7] != null && !drop.said) { drop.said = true; api.coach("The boat and the ball are the same foil. Shape changed sink to float!"); }
        }, 1500);
      }
      d.frame = (dt) => {
        tt += dt;
        inTank.forEach((o) => {
          const y = o.m.position.y;
          if (y > LVL + 0.1 || !o.fl) {
            if (y > LVL) o.vy -= 9 * dt; else { o.vy += (-0.6 - o.vy) * Math.min(1, dt * 4); if (Math.random() < dt * 6 && y > 0.4) B.push({ x: o.x, y, z: o.z }); }
            o.m.position.y = Math.max(o.fl ? LVL - 0.1 : 0.22, y + o.vy * dt);
            if (o.fl && o.m.position.y <= LVL - 0.05) { o.vy = 0; }
          } else { o.vy = 0; o.m.position.y += ((LVL - 0.05 + Math.sin(tt * 2 + o.x) * 0.04) - y) * Math.min(1, dt * 4); o.m.rotation.z = Math.sin(tt * 1.5 + o.x) * 0.06; }
          if (!o.fl && o.m.position.y <= 0.25) o.m.rotation.z = 0.2;
        });
        for (let i = B.length - 1; i >= 0; i--) { B[i].y += dt * 1.2; if (B[i].y > LVL) B.splice(i, 1); }
        while (B.length > BN) B.shift();
        for (let i = 0; i < BN; i++) { const b = B[i]; if (b) { o3.position.set(b.x + Math.sin(b.y * 8) * 0.05, b.y, b.z); o3.scale.setScalar(1); } else o3.scale.setScalar(0); o3.updateMatrix(); bub.setMatrixAt(i, o3.matrix); }
        bub.instanceMatrix.needsUpdate = true;
      };
      ctl.append(chips(OBJ.map((o) => o[0] + " " + o[1]), null, (k) => drop(k), { label: "drop into the water" }));
      ctl.append(el("p", { cls: "lab-hint" }, "Make your guess first, then tap to drop it in."));
      d.start();
    }),
  });

  // ------------------------------------------------------------ Light Bender
  add({
    id: "mirrors", world: "energy", icon: "🔦", title: "Light Bender",
    std: "NGSS 1-PS4-3, 4-PS4-2 · light",
    wonder: "A treasure sits behind a wall where your flashlight can't reach. Light only travels in straight lines. How could you get light around the wall?",
    predict: { q: "What happens when light hits a mirror?", options: ["It bounces off in a new direction", "It goes straight through", "It disappears"], answer: 0 },
    explain: "Light travels in straight lines until it hits something. A mirror REFLECTS it: the light bounces off at the same angle it came in, so tilting the mirror steers the beam. Periscopes and car mirrors use this. Light can also bend when it passes into glass or water: that's REFRACTION. A PRISM bends each color of light a different amount, so white light fans out into a rainbow. And light is super fast: much faster than sound.",
    home: "In a dark room, shine a flashlight at a mirror. Can you steer the spot onto a toy across the room? Then look at a straw in a glass of water from the side.",
    facts: ["ls9", "ls11", "ls10", "ls12"],
    mount: mount3d(function (root, api, S) {
      // a 8 x 6 grid; mirrors at fixed squares can be turned / or \
      const MIR = [{ x: 2, z: 1, o: 1, n: "A" }, { x: 2, z: 4, o: 1, n: "B" }, { x: 6, z: 4, o: 1, n: "C" }];
      const WALL = { x: 4, z0: 0, z1: 3 }, TGT = { x: 6, z: 1 }, LASER = { x: 0, z: 1 };
      let prism = false, hit = false; const ctl = el("div", { cls: "lab-ctl" });
      const st = scene(root, ctl, `<p class="lab-hint msg" aria-live="polite">Turn the mirrors so the light gets around the wall to the treasure.</p>`);
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A laser, three mirrors, a wall and a treasure", target: [0, 0, 0.3], dist: 12.5, pitch: 0.95, bg: 0x1b2340, hemi: 0.55, sunI: 0.8 });
      api.track(d.stop);
      const T = d.T, C = (gx, gz) => new T.Vector3((gx - 3.5) * 1.1, 0.4, (gz - 2.5) * 1.1);
      d.put(null, d.box(9.4, 0.3, 7.2, 0x2b3550), 0, -0.15, 0);
      const wall = d.box(0.3, 1.2, (WALL.z1 - WALL.z0 + 1) * 1.1, 0x9aa5b5); wall.position.copy(C(WALL.x, (WALL.z0 + WALL.z1) / 2)); wall.position.y = 0.6; d.scene.add(wall);
      const laser = d.group(); laser.position.copy(C(LASER.x, LASER.z)); laser.position.x -= 0.3;
      const lb = d.cyl(0.18, 0.18, 0.7, 0x13213a); lb.rotation.z = Math.PI / 2; laser.add(lb); const lt = d.cyl(0.1, 0.18, 0.15, 0xe2392d); lt.rotation.z = -Math.PI / 2; lt.position.x = 0.42; laser.add(lt);
      const chest = d.group(); chest.position.copy(C(TGT.x, TGT.z)); chest.position.y = 0;
      d.put(chest, d.box(0.7, 0.45, 0.5, 0x8a5a2b), 0, 0.23, 0); const lid = d.box(0.72, 0.12, 0.52, 0xd9a63a, { metalness: 0.6 }); d.put(chest, lid, 0, 0.5, 0);
      const gem = d.sph(0.16, d.mat(0x2fd0ff, { emissive: 0x2fa0ff, emissiveIntensity: 0.2, roughness: 0.1 })); d.put(chest, gem, 0, 0.75, 0);
      d.tag(chest, "Treasure", 1.0);
      const mirrors = MIR.map((M) => {
        const g = d.group(); g.position.copy(C(M.x, M.z)); g.position.y = 0;
        const stand = d.cyl(0.25, 0.3, 0.12, 0x6f84a5); stand.position.y = 0.06; g.add(stand);
        const pane = d.box(1.05, 0.75, 0.06, d.mat(0xdff3ff, { metalness: 1, roughness: 0.05 })); pane.position.y = 0.45; g.add(pane);
        const back = d.box(1.07, 0.77, 0.03, 0x13213a); back.position.set(0, 0.45, -0.045); g.add(back);
        const tg = d.tag(g, "Mirror " + M.n, 1.0); return { g, tg };
      });
      const prismM = d.mesh(new T.CylinderGeometry(0.4, 0.4, 0.7, 3), d.mat(0xeaf6ff, { transparent: true, opacity: 0.55, roughness: 0.05 })); prismM.position.copy(C(1, 1)); prismM.position.y = 0.35; prismM.rotation.y = Math.PI / 6; prismM.visible = false; d.scene.add(prismM);
      const beams = d.group();
      const beamMat = new T.MeshBasicMaterial({ color: 0xff3b3b }), halo = new T.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.25, depthWrite: false });
      function seg(a, b, mat, r) { const L = a.distanceTo(b); if (L < 0.01) return; const m = new T.Mesh(new T.CylinderGeometry(r || 0.035, r || 0.035, L, 6), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); beams.add(m); }
      function trace() {
        beams.children.forEach((c) => c.geometry.dispose()); beams.clear();
        MIR.forEach((M, i) => (mirrors[i].g.rotation.y = M.o ? -Math.PI / 4 : Math.PI / 4));
        let x = LASER.x, z = LASER.z, dx = 1, dz = 0, pts = [C(x, z)]; hit = false;
        if (prism) {
          // white light enters the prism and fans out into a rainbow on the board
          const p0 = C(1, 1); seg(C(0, 1), p0, new T.MeshBasicMaterial({ color: 0xffffff }));
          [0xff3b3b, 0xff8a24, 0xffd34d, 0x3fd25a, 0x3aa0ec, 0x5a4fd8, 0x9a4fd8].forEach((c, i) => { const a = (-0.32 + i * 0.1); seg(p0, p0.clone().add(new T.Vector3(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4)), new T.MeshBasicMaterial({ color: c }), 0.03); });
          return;
        }
        for (let step = 0; step < 30; step++) {
          x += dx; z += dz;
          if (x < 0 || x > 7 || z < 0 || z > 5) { pts.push(C(x - dx * 0.5, z - dz * 0.5)); break; }
          if (x === WALL.x && z >= WALL.z0 && z <= WALL.z1) { pts.push(C(x - dx * 0.55, z)); break; }
          if (x === TGT.x && z === TGT.z) { pts.push(C(x, z)); hit = true; break; }
          const m = MIR.find((M) => M.x === x && M.z === z);
          if (m) { pts.push(C(x, z)); const ndx = m.o ? -dz : dz, ndz = m.o ? -dx : dx; dx = ndx; dz = ndz; }
        }
        for (let i = 1; i < pts.length; i++) { seg(pts[i - 1], pts[i], beamMat); seg(pts[i - 1], pts[i], halo, 0.1); }
      }
      d.frame = (dt, t) => { gem.material.emissiveIntensity = hit ? 1.5 + Math.sin(t * 6) * 0.5 : 0.2; lid.rotation.x = hit ? Math.min(0.9, lid.rotation.x + dt * 3) : 0; lid.position.z = hit ? -0.15 : 0; };
      function turn(i) {
        MIR[i].o = 1 - MIR[i].o; api.sfx("tick"); trace();
        if (hit) { api.sfx("win"); msg.textContent = "The light bounced around the wall and found the treasure!"; api.found(); api.coach("Each mirror bounced the light in a new direction. Now try the prism!"); }
        else msg.textContent = "Keep turning the mirrors. Follow the red beam!";
      }
      d.onTap(() => mirrors.map((m) => m.g), (h) => { const o = d.owner(h, mirrors.map((m) => m.g)); if (o && !prism) turn(mirrors.findIndex((m) => m.g === o)); });
      const row = el("div", { cls: "btn-row" });
      MIR.forEach((M, i) => { const b = el("button", { cls: "btn grape", type: "button" }, `🔄 Turn mirror ${M.n}`); b.addEventListener("click", () => { if (!prism) turn(i); }); row.append(b); });
      const pb = el("button", { cls: "btn sky", type: "button" }, "🌈 Put a prism in the beam");
      pb.addEventListener("click", () => { prism = !prism; prismM.visible = prism; pb.textContent = prism ? "🔦 Take the prism out" : "🌈 Put a prism in the beam"; trace(); if (prism) { msg.textContent = "The prism bends each color a different amount, so white light fans into a rainbow!"; api.sfx("good"); } });
      ctl.append(row, pb, el("p", { cls: "lab-hint" }, "Tap a mirror (or its button) to turn it."));
      trace(); d.start();
    }),
  });

  // -------------------------------------------------------------- Tug of War
  add({
    id: "tug", world: "energy", icon: "🪢", title: "Tug of War",
    std: "NGSS 3-PS2-1 · balanced and unbalanced forces",
    wonder: "Two teams pull on a rope as hard as they can, faces red, feet digging in, but the flag in the middle doesn't move at all. Is anybody even pulling?",
    predict: { q: "Two teams pull a rope with the same force. What happens?", options: ["Nothing moves: the forces are balanced", "The rope moves toward the bigger kids", "The rope snaps"], answer: 0 },
    explain: "A FORCE is a push or a pull. When two forces are the same size and pull in opposite directions, they are BALANCED and cancel out, so nothing moves, even though everyone is pulling hard! When one side pulls harder, the forces are UNBALANCED and things move toward the stronger force. The bigger the difference, the faster it moves. You need a force to start something moving, stop it, or change its direction.",
    home: "Play tug of war with a friend using a towel. First pull equally, then let one person pull harder. Feel the difference!",
    facts: ["fo17", "fo18", "fo19"],
    mount: mount3d(function (root, api, S) {
      let L = 2, R = 2, flag = 0, vel = 0, pulling = false; const tried = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `<p class="lab-hint msg" aria-live="polite">Pick how many kids pull on each side, then pull!</p>`);
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "Two teams pulling a rope", target: [0, 0.8, 0], dist: 12, pitch: 0.32, bg: 0xd6efff });
      api.track(d.stop);
      const T = d.T;
      d.ground(16, 6, 0x6cc24a);
      d.put(null, d.box(0.08, 0.02, 4, 0xffffff), 0, 0.01, 0);
      const world = d.group();
      const rope = d.cyl(0.06, 0.06, 13, 0xc8a06a); rope.rotation.z = Math.PI / 2; rope.position.y = 1.05; world.add(rope);
      const fl = d.group(world); fl.position.y = 1.05; d.put(fl, d.box(0.05, 0.6, 0.4, 0xe2392d), 0, -0.3, 0);
      const fTag = d.tag(fl, "", 0.3);
      const shirts = [0x2a7de1, 0xe2392d];
      function kid(sd, i) {
        const g = new T.Group(), skin = d.mat(0xe8b98f);
        const t = d.mesh(new T.CapsuleGeometry(0.22, 0.45, 4, 10), shirts[sd < 0 ? 0 : 1]); t.position.y = 0.95; g.add(t);
        const h = d.sph(0.2, skin); h.position.y = 1.5; g.add(h);
        [-0.12, 0.12].forEach((z) => { const lg = d.mesh(new T.CapsuleGeometry(0.08, 0.5, 4, 8), 0x13213a); lg.position.set(0, 0.38, z); g.add(lg); const a = d.mesh(new T.CapsuleGeometry(0.06, 0.45, 4, 8), skin); a.rotation.z = Math.PI / 2; a.position.set(-sd * 0.3, 1.05, z * 1.4); g.add(a); });
        g.position.set(sd * (1.6 + i * 1.0), 0, 0); g.userData.sd = sd; return g;
      }
      const teams = [d.group(world), d.group(world)];
      function build() {
        teams[0].clear(); teams[1].clear();
        for (let i = 0; i < L; i++) teams[0].add(kid(-1, i));
        for (let i = 0; i < R; i++) teams[1].add(kid(1, i));
        teams.forEach((tm) => tm.traverse((o) => { if (o.isMesh) o.castShadow = true; }));
      }
      d.frame = (dt, t) => {
        const net = pulling ? R - L : 0;
        vel += (net * 0.6 - vel) * Math.min(1, dt * 2); if (!pulling) vel *= 0.9;
        flag = Math.max(-3, Math.min(3, flag + vel * dt));
        world.position.x = flag;
        teams.forEach((tm, s) => tm.children.forEach((k, i) => { k.rotation.z = pulling ? (s ? -0.35 : 0.35) : 0; k.position.y = pulling ? Math.abs(Math.sin(t * 8 + i)) * 0.04 : 0; }));
        fTag.textContent = pulling ? (net === 0 ? "Balanced: no movement" : `${Math.abs(net)} more pulling ${net > 0 ? "right →" : "← left"}`) : "Flag";
        if (Math.abs(flag) >= 3 && pulling) { pulling = false; api.sfx("win"); msg.textContent = `The ${flag > 0 ? "red" : "blue"} team wins! Unbalanced forces made the rope move.`; }
      };
      function pull() {
        flag = 0; vel = 0; pulling = true; const net = R - L; api.sfx("whoosh");
        tried.add(net === 0 ? "bal" : "unbal");
        msg.textContent = net === 0 ? "Everyone is pulling hard... but it doesn't move! The forces are balanced." : `Unbalanced! The ${net > 0 ? "red" : "blue"} team pulls harder, so the rope moves toward them.`;
        if (net === 0) setTimeout(() => { pulling = false; }, 2500);
        if (tried.size === 2 && !pull.done) { pull.done = true; setTimeout(() => { api.found(); api.coach("Balanced forces: no movement. Unbalanced forces: things move toward the stronger pull!"); }, 1200); }
      }
      function ui() {
        ctl.innerHTML = "";
        ctl.append(el("b", {}, "🔵 Blue team (left)"), chips(["1 kid", "2 kids", "3 kids", "4 kids"], L - 1, (k) => { L = k + 1; flag = 0; pulling = false; build(); ui(); }, { label: "blue team size" }));
        ctl.append(el("b", {}, "🔴 Red team (right)"), chips(["1 kid", "2 kids", "3 kids", "4 kids"], R - 1, (k) => { R = k + 1; flag = 0; pulling = false; build(); ui(); }, { label: "red team size" }));
        const b = el("button", { cls: "btn go", type: "button" }, "💪 Pull!"); b.addEventListener("click", pull); ctl.append(b);
      }
      build(); ui(); d.start();
    }),
  });
})();
