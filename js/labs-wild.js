/* Science Quest — new Living Things and Earth & Weather lessons, built in 3D.
 *   pollinate   Bee Buddy         (pollen makes fruit)
 *   habitats    Habitat Match     (adaptations fit a home)
 *   camouflage  Hide and Seek     (blending in helps survival)
 *   skeleton    Bone Builder      (bones hold us up, muscles pull)
 *   volcano     Volcano Lab       (magma, lava, new rock)
 *   quake       Shake Table       (engineer a tower for earthquakes)
 *   weather     Weather Station   (tools that measure weather)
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

  // ------------------------------------------------------------- Bee Buddy
  add({
    id: "pollinate", world: "life", icon: "🐝", title: "Bee Buddy",
    std: "NGSS 2-LS2-2 · animals help plants make seeds",
    wonder: "A bee buzzes from flower to flower all morning, slurping sweet nectar. The flowers don't seem to mind sharing. What do the flowers get out of it?",
    predict: { q: "What does a bee carry from flower to flower?", options: ["Pollen", "Water", "Seeds"], answer: 0 },
    explain: "Flowers make a sweet juice called NECTAR that bees drink, and a yellow dust called POLLEN. When a bee visits, pollen sticks to its fuzzy body. At the next flower of the SAME KIND, some pollen rubs off. That's POLLINATION! A pollinated flower can make seeds, and the part around the seeds often grows into a FRUIT, like an apple. Bees, butterflies, birds and even bats help plants this way, and the plants feed them in return.",
    home: "Look closely at a flower with a magnifying glass. Can you find the powdery pollen? Watch which insects visit it.",
    facts: ["pl8", "pl19", "pl21", "pl3"],
    mount: mount3d(function (root, api, S) {
      const KIND = [["apple blossom", 0xffb3cf, 0xe2392d, "apple"], ["squash flower", 0xffc928, 0xf07a24, "squash"]];
      const F = [[-3.2, 0, 0], [-1.6, 1.8, 1], [0.4, -0.4, 0], [2.0, 1.6, 1], [3.4, -0.6, 1], [-0.6, -2.4, 0]];
      let carry = -1, from = -1, at = -1, fly = null; const fruits = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Tap a flower to fly the bee there."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A garden with flowers and a bee", target: [0, 0.9, 0], dist: 9, pitch: 0.5, bg: 0xcdeeff, turn: 0.7 });
      api.track(d.stop);
      const T = d.T;
      d.ground(14, 10, 0x6cc24a);
      const rr = S.rng(3); for (let i = 0; i < 60; i++) { const b = d.cone(0.04, 0.3, 0x3f9a3a, null, 4); b.position.set((rr() - 0.5) * 13, 0.15, (rr() - 0.5) * 9); d.scene.add(b); }
      const flowers = F.map(([x, z, k]) => {
        const g = d.group(); g.position.set(x, 0, z);
        d.put(g, d.cyl(0.04, 0.05, 1.3, 0x2f8a3a), 0, 0.65, 0);
        const leaf = d.put(g, d.sph(0.18, 0x3fa34a), 0.15, 0.4, 0); leaf.scale.set(1.4, 0.3, 0.7);
        const head = d.group(g); head.position.y = 1.35; head.rotation.x = -0.5; head.scale.setScalar(1.5);
        const petals = [];
        for (let i = 0; i < 6; i++) { const p = d.sph(0.22, KIND[k][1]); p.scale.set(1, 0.25, 0.55); const a = i * Math.PI / 3; p.position.set(Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24); p.rotation.y = -a; head.add(p); petals.push(p); }
        const mid = d.put(head, d.sph(0.13, 0xffd34d, { emissive: 0x5a3c00 }), 0, 0.05, 0);
        const fruit = k === 0 ? d.sph(0.3, KIND[k][2]) : d.mesh(new T.CapsuleGeometry(0.2, 0.35, 4, 12), KIND[k][2]);
        fruit.position.y = 1.1; fruit.scale.setScalar(0.01); fruit.visible = false; g.add(fruit);
        const hit = new T.Mesh(new T.SphereGeometry(0.6, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 1.3; g.add(hit);
        return { g, head, petals, mid, fruit, hit, k, grow: 0 };
      });
      const bee = d.group(); bee.position.set(-2.4, 2.3, 1.6);
      const bb = d.sph(0.2, 0xffc928); bb.scale.set(1.4, 1, 1); bee.add(bb);
      [-0.08, 0.1].forEach((x) => { const s = d.mesh(new T.TorusGeometry(0.19, 0.05, 6, 16), 0x1b1b1b); s.rotation.y = Math.PI / 2; s.position.x = x; bee.add(s); });
      d.put(bee, d.sph(0.13, 0x1b1b1b), 0.3, 0.02, 0);
      const wm = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
      const wings = [-1, 1].map((s) => { const w = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), wm); w.scale.set(0.6, 0.1, 1); w.position.set(0, 0.18, s * 0.18); bee.add(w); return w; });
      const dust = []; for (let i = 0; i < 6; i++) { const p = d.sph(0.04, 0xffd34d); p.position.set(-0.1 + (i % 3) * 0.1, -0.18, (i < 3 ? -1 : 1) * 0.1); p.visible = false; bee.add(p); dust.push(p); }
      const beeTag = d.tag(bee, "", 0.45, "you"); beeTag.hidden = true;
      const done = once(api, "Bees carry pollen between flowers of the same kind. Pollinated flowers grow fruit and seeds!");
      function go(i) {
        if (fly || i === at) return;
        const f = flowers[i], to = f.g.position.clone(); to.y = 1.62;
        fly = { a: bee.position.clone(), b: to, t: 0, i }; api.sfx("whoosh");
      }
      function land(i) {
        at = i; const f = flowers[i];
        if (carry >= 0 && from !== i && !fruits.has(i)) {
          if (carry === f.k) { fruits.add(i); f.grow = 0.001; f.fruit.visible = true; api.sfx("good"); msg.textContent = `Pollen from another ${KIND[f.k][0]} rubbed off. This flower is pollinated: watch the ${KIND[f.k][3]} grow!`; }
          else { api.sfx("bad"); msg.textContent = `That pollen came from a different kind of flower. It only works on the same kind!`; }
        } else msg.textContent = fruits.has(i) ? "This one is already growing fruit." : "Slurp! The bee sips nectar and fuzzy pollen sticks to it.";
        carry = f.k; from = i; dust.forEach((p) => { p.visible = true; p.material = d.mat(KIND[f.k][1] === 0xffc928 ? 0xffd34d : 0xfff0a0); });
        beeTag.hidden = false; beeTag.textContent = `Carrying ${KIND[f.k][0]} pollen`;
        if (fruits.size >= 3) done();
      }
      d.onTap(() => flowers.map((f) => f.hit), (hit) => { const f = hit && flowers.find((q) => q.hit === hit.object); if (f) go(flowers.indexOf(f)); });
      d.frame = (dt, t) => {
        wings.forEach((w, s) => (w.rotation.x = (s ? 1 : -1) * (0.3 + Math.sin(t * 50) * 0.5)));
        if (fly) {
          fly.t += dt * 1.1; const k = ease(fly.t);
          bee.position.lerpVectors(fly.a, fly.b, k); bee.position.y += Math.sin(k * Math.PI) * 1.2;
          const dx = fly.b.x - fly.a.x, dz = fly.b.z - fly.a.z; bee.rotation.y = -Math.atan2(dz, dx);
          if (fly.t >= 1) { const i = fly.i; fly = null; land(i); }
        } else bee.position.y += Math.sin(t * 6) * 0.002;
        flowers.forEach((f) => {
          if (f.grow > 0 && f.grow < 1) { f.grow = Math.min(1, f.grow + dt * 0.4); f.fruit.scale.setScalar(ease(f.grow)); f.petals.forEach((p) => (p.scale.x = Math.max(0.01, 1 - f.grow))); f.head.position.y = 1.35 - f.grow * 0.05; }
          f.head.rotation.z = Math.sin(t * 1.3 + f.g.position.x) * 0.06;
        });
      };
      ctl.append(el("p", { cls: "lab-hint" }, "🌸 Pink apple blossoms and 🌼 yellow squash flowers. Grow three fruits!"));
      d.start();
    }),
  });

  // ------------------------------------------------------------- Habitat Match
  add({
    id: "habitats", world: "life", icon: "🐪", title: "Habitat Match",
    std: "NGSS 3-LS4-3 · living things fit their habitat",
    wonder: "A polar bear would be miserable in the desert, and a camel would freeze at the North Pole. Why is each animal so good at living in its own home?",
    predict: { q: "Why can a camel live in the hot, dry desert?", options: ["It can go a long time without drinking", "It has thick fur to stay warm", "It breathes under water"], answer: 0 },
    explain: "A HABITAT is the natural home where a living thing finds food, water and shelter. Each kind of animal and plant has ADAPTATIONS: body parts and behaviors that help it survive in its habitat. Camels go days without water and have wide feet for sand. Polar bears have thick fur and fat for the cold. Fish have gills to breathe under water. Toucans' big beaks reach fruit in rainforest trees. Cactus plants store water in thick stems and have spines instead of leaves.",
    home: "Pick an animal you love. What three things about its body help it live where it lives?",
    facts: ["hb1", "hb2", "hb3", "hb12", "pl15"],
    mount: mount3d(function (root, api, S) {
      const H = [["Desert", 0xe9c98a], ["Arctic", 0xeef6fb], ["Ocean", 0x2f86d0], ["Rainforest", 0x2f8a3a]];
      const A = [
        ["Camel", 0, "Humps store fat for energy, and it can go days without water."],
        ["Polar bear", 1, "Thick fur and a layer of fat keep it warm on the ice."],
        ["Clownfish", 2, "Gills let it breathe under water, and fins help it swim."],
        ["Toucan", 3, "Its long beak reaches fruit at the ends of rainforest branches."],
        ["Cactus", 0, "Thick stems store water, and spines protect it from thirsty animals."],
        ["Penguin", 1, "Packed feathers and fat keep it warm, and it swims to catch fish."],
        ["Octopus", 2, "It squeezes into rocky cracks and changes color to hide."],
        ["Tree frog", 3, "Sticky toes grip wet leaves high in the trees."],
      ];
      let cur = 0, busy = null; let right = 0;
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Where does this one live? Tap its home."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "Four habitats: desert, arctic, ocean and rainforest", target: [0, 0.6, 0.4], dist: 12, pitch: 0.55, bg: 0xd6efff, turn: 0.5 });
      api.track(d.stop);
      const T = d.T, rr = S.rng(8);
      const tiles = H.map(([nm, c], i) => {
        const g = d.group(); g.position.set(-4.5 + i * 3, 0, -1);
        const base = d.put(g, d.box(2.8, 0.4, 2.8, c), 0, 0.2, 0);
        if (i === 0) { d.put(g, d.sph(0.9, 0xdcb36d), 0.5, 0.2, -0.6).scale.set(1.4, 0.4, 1); const cac = d.put(g, d.cyl(0.14, 0.16, 1.0, 0x3f8f45), -0.8, 0.9, 0.4); d.put(cac, d.cyl(0.08, 0.08, 0.4, 0x3f8f45), 0.22, 0.1, 0).rotation.z = 0.0; }
        if (i === 1) { for (let k = 0; k < 3; k++) d.put(g, d.cone(0.35, 0.8 + k * 0.2, 0xffffff, null, 5), -0.8 + k * 0.7, 0.8, -0.7 + (k % 2) * 0.4); d.put(g, d.box(1.2, 0.1, 0.9, 0xbfe3f5), 0.5, 0.42, 0.6); }
        if (i === 2) { base.material = d.mat(0x2f86d0, { roughness: 0.2, transparent: true, opacity: 0.85 }); for (let k = 0; k < 4; k++) d.put(g, d.cyl(0.05, 0.08, 0.5 + rr() * 0.4, 0xff7a59), -0.8 + k * 0.5, 0.6, -0.8); }
        if (i === 3) { for (let k = 0; k < 3; k++) { d.put(g, d.cyl(0.08, 0.1, 1.6, 0x7a4a2a), -0.8 + k * 0.8, 1.2, -0.7); d.put(g, d.sph(0.55, 0x2f9a46, { flatShading: true }), -0.8 + k * 0.8, 2.1, -0.7); } }
        d.tag(base, nm, 0.5);
        return { g, base };
      });
      // little figurines
      function make(n) {
        const g = new T.Group(), m = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
        if (n === "Camel") { const b = m(d.sph(0.35, 0xc8955a), 0, 0.75, 0); b.scale.set(1.5, 0.8, 0.8); m(d.sph(0.2, 0xc8955a), -0.15, 1.0, 0); m(d.sph(0.2, 0xc8955a), 0.2, 1.0, 0); const nk = m(d.cyl(0.07, 0.09, 0.6, 0xc8955a), 0.55, 1.0, 0); nk.rotation.z = -0.5; m(d.sph(0.13, 0xc8955a), 0.72, 1.3, 0).scale.set(1.5, 1, 1); for (const x of [-0.3, 0.3]) for (const z of [-0.15, 0.15]) m(d.cyl(0.05, 0.05, 0.6, 0xb5844a), x, 0.3, z); }
        if (n === "Polar bear") { const b = m(d.sph(0.4, 0xf4f1ea), 0, 0.55, 0); b.scale.set(1.5, 0.9, 0.9); m(d.sph(0.24, 0xf4f1ea), 0.6, 0.7, 0); m(d.sph(0.06, 0x1b1b1b), 0.83, 0.68, 0); [-0.1, 0.1].forEach((z) => m(d.sph(0.07, 0xf4f1ea), 0.55, 0.92, z)); for (const x of [-0.35, 0.35]) for (const z of [-0.2, 0.2]) m(d.cyl(0.1, 0.1, 0.35, 0xe8e4da), x, 0.18, z); }
        if (n === "Clownfish") { const b = m(d.sph(0.35, 0xf07a24), 0, 0.7, 0); b.scale.set(1.5, 0.9, 0.5); [-0.15, 0.2].forEach((x) => { const s = m(d.mesh(new T.TorusGeometry(0.3, 0.05, 6, 20), 0xffffff), x, 0.7, 0); s.rotation.y = Math.PI / 2; s.scale.set(0.5, 1, 1); }); const tl = m(d.cone(0.22, 0.3, 0xf07a24, null, 4), -0.62, 0.7, 0); tl.rotation.z = -Math.PI / 2; m(d.sph(0.05, 0x1b1b1b), 0.38, 0.78, 0.12); }
        if (n === "Toucan") { const b = m(d.sph(0.3, 0x1b1b1b), 0, 0.7, 0); b.scale.set(0.9, 1.3, 0.9); m(d.sph(0.16, 0xffffff), 0.12, 0.85, 0); const bk = m(d.cone(0.12, 0.55, 0xf07a24), 0.45, 1.0, 0); bk.rotation.z = -Math.PI / 2; m(d.cyl(0.03, 0.03, 0.3, 0x3b3f4a), 0, 0.2, 0); }
        if (n === "Cactus") { m(d.cyl(0.18, 0.2, 1.2, 0x3f8f45), 0, 0.6, 0); const a1 = m(d.cyl(0.1, 0.1, 0.5, 0x3f8f45), 0.3, 0.8, 0); a1.rotation.z = 0.0; m(d.sph(0.1, 0xff6fae), 0, 1.25, 0); }
        if (n === "Penguin") { const b = m(d.sph(0.3, 0x1b1b1b), 0, 0.6, 0); b.scale.set(0.9, 1.5, 0.9); const bl = m(d.sph(0.24, 0xffffff), 0.1, 0.55, 0); bl.scale.set(0.6, 1.4, 0.8); m(d.cone(0.06, 0.18, 0xf07a24), 0.3, 0.95, 0).rotation.z = -Math.PI / 2; [-0.1, 0.1].forEach((z) => m(d.box(0.2, 0.04, 0.1, 0xf07a24), 0.08, 0.04, z)); }
        if (n === "Octopus") { m(d.sph(0.35, 0xb8478a), 0, 0.85, 0).scale.set(1, 1.15, 1); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, t = m(d.mesh(new T.CapsuleGeometry(0.05, 0.45, 4, 6), 0xb8478a), Math.cos(a) * 0.3, 0.35, Math.sin(a) * 0.3); t.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); } [-0.12, 0.12].forEach((z) => m(d.sph(0.06, 0xffffff), 0.3, 0.9, z)); }
        if (n === "Tree frog") { const b = m(d.sph(0.3, 0x3fbf4a), 0, 0.35, 0); b.scale.set(1.3, 0.7, 1); [-0.13, 0.13].forEach((z) => { m(d.sph(0.1, 0xe2392d), 0.25, 0.55, z); m(d.sph(0.05, 0x1b1b1b), 0.32, 0.57, z); }); [-0.3, 0.3].forEach((z) => m(d.sph(0.08, 0xff9a3a), 0.25, 0.08, z)); }
        g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        return g;
      }
      const ped = d.put(null, d.cyl(0.7, 0.8, 0.3, 0xf4f1ea), 0, 0.15, 2.6);
      let fig = null; const figTag = d.tag(ped, "", 1.7, "you");
      function show(i) { if (fig) d.scene.remove(fig); fig = make(A[i][0]); fig.position.set(0, 0.3, 2.6); d.scene.add(fig); figTag.textContent = A[i][0]; }
      const done = once(api, "Every living thing has adaptations that fit its habitat, like humps, fur, gills and spines!");
      function send(h) {
        if (busy) return;
        const a = A[cur];
        if (a[1] === h) { api.sfx("good"); right++; msg.textContent = `Yes! ${a[0]}: ${a[2]}`; busy = { t: 0, from: fig.position.clone(), to: tiles[h].g.position.clone().add(new T.Vector3((right % 2 ? 0.5 : -0.4), 0.4, 0.8)), keep: true }; if (right >= 6) done(); }
        else { api.sfx("bad"); msg.textContent = `Hmm, a ${a[0].toLowerCase()} wouldn't do well in the ${H[h][0].toLowerCase()}. Try another home.`; busy = { t: 0, shake: true }; }
      }
      d.onTap(() => tiles.map((t) => t.g), (hit) => { const o = d.owner(hit, tiles.map((t) => t.g)); if (o) send(tiles.findIndex((t) => t.g === o)); });
      d.frame = (dt, t) => {
        if (fig) fig.rotation.y = Math.sin(t * 0.8) * 0.4 - 0.4;
        if (!busy) return;
        busy.t += dt * 1.6;
        if (busy.shake) { fig.position.x = Math.sin(busy.t * 30) * 0.08 * (1 - Math.min(1, busy.t)); if (busy.t >= 1) { fig.position.x = 0; busy = null; } return; }
        const k = ease(busy.t); fig.position.lerpVectors(busy.from, busy.to, k); fig.position.y += Math.sin(k * Math.PI) * 1.5; fig.scale.setScalar(1 - k * 0.45);
        if (busy.t >= 1) { busy = null; fig = null; cur = (cur + 1) % A.length; show(cur); }
      };
      const wrap = chips(H.map((h) => h[0]), null, (i) => send(i), { label: "habitats" });
      ctl.append(el("b", {}, "Send it home"), wrap);
      show(0); d.start();
    }),
  });

  // ------------------------------------------------------------- Hide and Seek
  add({
    id: "camouflage", world: "life", icon: "🦋", title: "Hide and Seek",
    std: "NGSS 3-LS4-2 · traits help animals survive",
    wonder: "Long ago in England, most moths on the trees were speckled pale. Then factory smoke turned the bark black with soot, and soon most of the moths were dark! How could that happen?",
    predict: { q: "On a light tree, which moths will birds catch first?", options: ["The dark moths, because they stand out", "The light moths", "Both the same"], answer: 0 },
    explain: "CAMOUFLAGE is coloring or a shape that helps an animal blend in with its surroundings. A PREDATOR, like a bird, catches the moths it can see easily. Moths that match the bark are more likely to SURVIVE and have babies that look like them. When soot made the bark dark, the dark moths blended in instead, and after many years most moths were dark. Chameleons, snowshoe hares, stick insects and flounder all use camouflage too.",
    home: "Cut little moths from white, gray and black paper. Hide them on a tree or a rug, and see which ones a friend finds first.",
    facts: ["hb5", "hb6", "hb12"],
    mount: mount3d(function (root, api, S) {
      let bark = 0, caught = [0, 0], left = 0, timer = 0; const rounds = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, `${hint("You're a hungry bird! Tap moths to catch them. You have 12 seconds.")}<div class="sort"><div><b>Light moths caught</b><p class="c1">0</p></div><div><b>Dark moths caught</b><p class="c2">0</p></div></div>`);
      const msg = st.querySelector(".msg"), c1 = st.querySelector(".c1"), c2 = st.querySelector(".c2");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A tree trunk with moths resting on it", target: [0, 3, 0], dist: 7.5, pitch: 0.08, bg: 0xbfe0c8, turn: 0.3 });
      api.track(d.stop);
      const T = d.T;
      d.ground(12, 8, 0x5a8f3c);
      function barkTex(light) {
        const c = document.createElement("canvas"); c.width = 256; c.height = 512; const g = c.getContext("2d"), r = S.rng(light ? 4 : 9);
        g.fillStyle = light ? "#d9d3c5" : "#3d3630"; g.fillRect(0, 0, 256, 512);
        for (let i = 0; i < 900; i++) { const v = light ? 70 + r() * 120 : 20 + r() * 60; g.fillStyle = `rgba(${v},${v * 0.95},${v * 0.88},${0.3 + r() * 0.5})`; g.fillRect(r() * 256, r() * 512, 2 + r() * 10, 1 + r() * 4); }
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
      }
      const tex = [barkTex(true), barkTex(false)];
      const trunk = new T.Mesh(new T.CylinderGeometry(1.5, 1.8, 8, 40), new T.MeshStandardMaterial({ map: tex[0], roughness: 1 })); trunk.position.y = 3.8; trunk.receiveShadow = true; d.scene.add(trunk);
      function mothTex(light) {
        const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = S.rng(light ? 2 : 6);
        g.fillStyle = light ? "#d5cfc1" : "#3b342e"; g.beginPath(); g.ellipse(32, 32, 30, 22, 0, 0, 7); g.fill();
        for (let i = 0; i < 60; i++) { const v = light ? 60 + r() * 120 : 30 + r() * 50; g.fillStyle = `rgb(${v},${v},${v * 0.9})`; g.fillRect(r() * 60, 12 + r() * 40, 2, 2); }
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
      }
      const mm = [true, false].map((l) => new T.MeshStandardMaterial({ map: mothTex(l), transparent: true, alphaTest: 0.5, roughness: 1 }));
      const moths = [];
      function place() {
        moths.forEach((m) => trunk.remove(m.g)); moths.length = 0;
        const r = S.rng(Math.floor(Math.random() * 9999) + 1);
        for (let i = 0; i < 14; i++) {
          const kind = i % 2, a = (r() - 0.5) * 2.2, y = -3 + r() * 6.5, rad = 1.5 + (1.8 - 1.5) * (1 - (y + 4) / 8) + 0.02;
          const g = new T.Group(); g.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); g.rotation.y = a;
          const w = new T.Mesh(new T.PlaneGeometry(0.5, 0.36), mm[kind]); g.add(w); g.rotation.z = (r() - 0.5) * 0.6;
          const hit = new T.Mesh(new T.SphereGeometry(0.35, 8, 6), new T.MeshBasicMaterial({ visible: false })); g.add(hit);
          trunk.add(g); moths.push({ g, hit, kind, gone: false, fly: 0 });
        }
      }
      const done = once(api, "Moths that match the bark survive. Matching your surroundings is camouflage!");
      function start() {
        caught = [0, 0]; c1.textContent = "0"; c2.textContent = "0"; timer = 12; left = 14; place();
        msg.textContent = `Go! Catch as many moths as you can on the ${bark ? "dark" : "light"} bark.`;
      }
      d.onTap(() => moths.filter((m) => !m.gone).map((m) => m.hit), (hit) => {
        if (!hit || timer <= 0) return; const m = moths.find((q) => q.hit === hit.object); if (!m || m.gone) return;
        m.gone = true; m.fly = 0.001; caught[m.kind]++; left--; api.sfx("pop"); c1.textContent = String(caught[0]); c2.textContent = String(caught[1]);
      });
      d.frame = (dt) => {
        if (timer > 0) {
          timer -= dt;
          if (timer <= 0 || left === 0) {
            timer = 0; rounds.add(bark); api.sfx("win");
            const stand = bark ? "light" : "dark", hide = bark ? "dark" : "light";
            msg.textContent = `Time's up! You caught ${caught[0]} light and ${caught[1]} dark moths. The ${stand} ones stood out; the ${hide} ones were camouflaged.`;
            if (rounds.size === 2) done(); else api.coach(`Now switch to ${bark ? "light" : "dark"} bark and play again.`);
          } else tLabel.textContent = `⏱ ${Math.ceil(timer)}`;
        } else tLabel.textContent = "";
        moths.forEach((m) => { if (m.fly > 0 && m.fly < 1) { m.fly += dt; m.g.position.multiplyScalar(1 + dt * 1.5); m.g.position.y += dt * 2; m.g.scale.setScalar(Math.max(0.01, 1 - m.fly)); if (m.fly >= 1) m.g.visible = false; } });
      };
      const tLabel = el("b", { cls: "timer" }, "");
      const wrap = chips(["Light bark", "Dark, sooty bark"], 0, (i) => { bark = i; mark(wrap, i); trunk.material.map = tex[i]; trunk.material.needsUpdate = true; timer = 0; msg.textContent = "Press Play to start a round."; }, { label: "bark color" });
      ctl.append(el("b", {}, "Tree bark"), wrap, btn("go", "▶️ Play a round", start), tLabel);
      place(); d.start();
    }),
  });

  // ------------------------------------------------------------- Bone Builder
  add({
    id: "skeleton", world: "body", icon: "💀", title: "Bone Builder",
    std: "Human body: bones and muscles",
    wonder: "Without bones you'd flop on the floor like a jellyfish! Grown-ups have 206 bones, and babies have even more. How do bones and muscles work together?",
    predict: { q: "What makes your bones move?", options: ["Muscles pulling on them", "The bones push themselves", "Your blood pushes them"], answer: 0 },
    explain: "Your SKELETON is all your bones joined together. It holds you up, gives your body its shape and protects soft parts inside: the SKULL guards your brain, and your RIBS make a cage around your heart and lungs. Your SPINE is a stack of 33 small bones, so you can bend and twist. The FEMUR, your thigh bone, is the longest. Bones meet at JOINTS, like knees and elbows. MUSCLES are attached to bones, and when a muscle squeezes and gets shorter, it pulls a bone and you move!",
    home: "Put your hand on your upper arm and bend your elbow. Feel your biceps muscle bunch up as it pulls your forearm?",
    facts: ["bo4", "bo5", "bo6", "bo7"],
    mount: mount3d(function (root, api, S) {
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Pick a bone and it will snap into place."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A skeleton being built bone by bone", target: [0.8, 2.3, 0], dist: 11.5, pitch: 0.1, bg: 0xf3ecff, turn: 0.8 });
      api.track(d.stop);
      const T = d.T, bone = 0xf6f0e0;
      d.ground(12, 6, 0xd8cfe8);
      const ghost = new T.MeshBasicMaterial({ color: 0x9a85d6, transparent: true, opacity: 0.25, depthWrite: false });
      const body = d.group(); const parts = {};
      function part(key, build) { const g = new T.Group(); build(g); body.add(g); const gh = g.clone(); gh.traverse((o) => { if (o.isMesh) { o.material = ghost; o.castShadow = false; } }); body.add(gh); parts[key] = { g, home: g.position.clone(), placed: false, t: 0 }; g.visible = false; return g; }
      const m = (g, o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
      part("skull", (g) => { m(g, d.sph(0.42, bone), 0, 3.95, 0).scale.set(0.9, 1, 0.95); m(g, d.box(0.4, 0.16, 0.34, bone), 0, 3.55, 0.08); [-0.15, 0.15].forEach((x) => m(g, d.sph(0.09, 0x3b3550), x, 3.98, 0.33)); });
      part("spine", (g) => { for (let i = 0; i < 12; i++) m(g, d.cyl(0.11, 0.11, 0.12, bone), 0, 3.3 - i * 0.16, -0.12); });
      part("ribs", (g) => { for (let i = 0; i < 6; i++) { const r = m(g, d.mesh(new T.TorusGeometry(0.48 - Math.abs(i - 2) * 0.04, 0.035, 6, 24, Math.PI * 1.7), bone), 0, 3.15 - i * 0.16, 0); r.rotation.x = Math.PI / 2; r.rotation.z = -Math.PI * 0.35; } });
      part("pelvis", (g) => { const p = m(g, d.mesh(new T.TorusGeometry(0.36, 0.1, 8, 20), bone), 0, 1.35, 0); p.rotation.x = Math.PI / 2.3; });
      const arms = [];
      part("arms", (g) => { [-1, 1].forEach((s) => { const sh = new T.Group(); sh.position.set(s * 0.62, 3.2, 0); g.add(sh); m(sh, d.cyl(0.06, 0.05, 0.8, bone), 0, -0.4, 0); const el2 = new T.Group(); el2.position.y = -0.82; sh.add(el2); m(el2, d.cyl(0.05, 0.045, 0.72, bone), 0, -0.36, 0); m(el2, d.sph(0.1, bone), 0, -0.78, 0); arms.push({ sh, el: el2, s }); }); });
      const legs = [];
      part("legs", (g) => { [-1, 1].forEach((s) => { const hip = new T.Group(); hip.position.set(s * 0.25, 1.25, 0); g.add(hip); m(hip, d.cyl(0.08, 0.06, 0.6, bone), 0, -0.3, 0); const kn = new T.Group(); kn.position.y = -0.62; hip.add(kn); m(kn, d.cyl(0.06, 0.05, 0.55, bone), 0, -0.28, 0); m(kn, d.box(0.16, 0.06, 0.3, bone), 0, -0.58, 0.08); legs.push({ hip, kn }); }); });
      // muscle on the upper arm, shown once the skeleton moves
      const mus = d.mesh(new T.CapsuleGeometry(0.09, 0.4, 4, 8), 0xe2463a); mus.position.set(0, -0.38, 0.09); arms[1].sh.add(mus); mus.visible = false;
      const musTag = d.tag(mus, "Muscle pulls!", 0.25, "dark"); musTag.hidden = true;
      body.position.y = 0.05;
      const B = [["Skull", "skull", "The skull protects your brain like a helmet."], ["Spine", "spine", "Your spine is a stack of 33 small bones, so you can bend and twist."], ["Ribs", "ribs", "Your ribs make a cage that protects your heart and lungs."], ["Hips", "pelvis", "Your hip bones hold up your body and connect to your legs."], ["Arms", "arms", "Arm bones meet at the elbow, a joint that bends like a door hinge."], ["Legs", "legs", "Your thigh bone, the femur, is the longest bone in your body!"]];
      let placed = 0, moving = 0;
      const done = once(api, "Bones hold you up and protect you, and muscles pull on them to move you!");
      function placeBone(i) {
        const p = parts[B[i][1]]; if (p.placed) return;
        p.placed = true; p.t = 0.001; p.g.visible = true; p.g.position.set(3.5, 2, 1); placed++; api.sfx("clink"); msg.textContent = B[i][2];
        wrap.querySelectorAll(".chip")[i].disabled = true;
        if (placed === B.length) { mv.disabled = false; mv.classList.add("glow"); msg.textContent += " The skeleton is complete! Now make it move."; }
      }
      d.frame = (dt, t) => {
        Object.values(parts).forEach((p) => { if (p.t > 0 && p.t < 1) { p.t = Math.min(1, p.t + dt * 1.6); const k = ease(p.t); p.g.position.set(3.5 * (1 - k), 2 * (1 - k) + Math.sin(k * Math.PI) * 0.8, 1 - k); } });
        if (moving > 0) {
          moving -= dt; const k = Math.sin((4 - moving) * 3);
          arms[1].sh.rotation.z = 0.25; arms[1].el.rotation.x = -1.2 - k * 0.8; mus.scale.set(1 + (k + 1) * 0.2, 1 - (k + 1) * 0.15, 1 + (k + 1) * 0.2);
          arms[0].sh.rotation.z = -0.15 + Math.sin(t * 4) * 0.1;
          legs[0].hip.rotation.x = -0.4 - k * 0.3; legs[0].kn.rotation.x = 0.8 + k * 0.4;
          if (moving <= 0) { arms.forEach((a) => { a.sh.rotation.z = 0; a.el.rotation.x = 0; }); legs.forEach((l) => { l.hip.rotation.x = 0; l.kn.rotation.x = 0; }); }
        }
      };
      const wrap = chips(B.map((b) => b[0]), null, placeBone, { label: "bones" });
      const mv = btn("berry", "💪 Make it move", () => { if (placed < B.length) return; moving = 4; mus.visible = true; musTag.hidden = false; api.sfx("whoosh"); msg.textContent = "The muscle squeezes and gets shorter, pulling the forearm bone up at the elbow joint. That's how you move!"; done(); });
      mv.disabled = true;
      ctl.append(el("b", {}, "Add a bone"), wrap, mv);
      d.start();
    }),
  });

  // ------------------------------------------------------------- Volcano Lab
  add({
    id: "volcano", world: "earth", icon: "🌋", title: "Volcano Lab",
    std: "NGSS 4-ESS2-2 · Earth's features; rocks",
    wonder: "Deep under our feet, it's so hot that rock melts into a glowing liquid. Sometimes it bursts out of a mountain in fountains of fire. Where does it go after that?",
    predict: { q: "What happens to lava when it cools down?", options: ["It hardens into new rock", "It turns into water", "It disappears"], answer: 0 },
    explain: "Far below the ground, rock is so hot it melts into MAGMA. Magma is lighter than the solid rock around it, so it rises and collects in a MAGMA CHAMBER. When the pressure builds up, it bursts out through a VOLCANO: that's an ERUPTION. Once magma comes out of the ground, we call it LAVA. Lava cools and hardens into new rock called IGNEOUS rock. Over many eruptions, the layers of cooled lava and ash pile up and the volcano grows taller. Whole islands, like Hawaii, were built this way!",
    home: "Ask a grown-up to help melt chocolate chips and pour a little onto a cold plate. Watch the 'lava' flow and harden!",
    facts: ["la2", "la3", "la4", "la25"],
    mount: mount3d(function (root, api, S) {
      let p = 0, state = "rest", heat = 1, cool = 0; const did = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Hold the button to heat the magma and build up pressure."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A volcano cut open to show the magma inside", target: [0, 1.4, 0], dist: 11, pitch: 0.28, bg: 0xbcd9ee, turn: 0.6, yaw: 0.15 });
      api.track(d.stop);
      const T = d.T, Rv = 3.2, Hv = 3.2;
      d.ground(16, 10, 0x7da35a);
      const rockMat = d.mat(0x6e5a4a, { side: T.DoubleSide, flatShading: true });
      const cone = new T.Mesh(new T.CylinderGeometry(0.45, Rv, Hv, 40, 6, true, Math.PI / 4, Math.PI * 1.5), rockMat); cone.position.y = Hv / 2; cone.castShadow = cone.receiveShadow = true; d.scene.add(cone);
      // the cut faces show stripes of old lava and ash
      function cutFace(theta) {
        const g = new T.Group(); g.rotation.y = theta - Math.PI / 2; d.scene.add(g);
        const cols = [0x5a4638, 0x7a6352, 0x4f3d31, 0x8a7360, 0x5d4a3c];
        for (let i = 0; i < 5; i++) { const y0 = i * Hv / 5, y1 = (i + 1) * Hv / 5, x0 = Rv - (Rv - 0.45) * y0 / Hv, x1 = Rv - (Rv - 0.45) * y1 / Hv; const sh = new T.Shape(); sh.moveTo(0.22, y0); sh.lineTo(x0, y0); sh.lineTo(x1, y1); sh.lineTo(0.22, y1); const m = new T.Mesh(new T.ShapeGeometry(sh), d.mat(cols[i], { side: T.DoubleSide })); g.add(m); }
        return g;
      }
      cutFace(Math.PI / 4); cutFace(Math.PI * 1.75);
      const glowMat = new T.MeshStandardMaterial({ color: 0xff5a1f, emissive: 0xff3a00, emissiveIntensity: 1.2, roughness: 0.5 });
      const pipe = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, Hv, 16), glowMat); pipe.position.y = Hv / 2; d.scene.add(pipe);
      const chamber = new T.Mesh(new T.SphereGeometry(1.1, 32, 16), glowMat); chamber.scale.set(1.3, 0.45, 1); chamber.position.y = 0.45; d.scene.add(chamber);
      const lamp = new T.PointLight(0xff6a2a, 10, 8, 2); lamp.position.set(0, 1, 1.5); d.scene.add(lamp);
      d.tag(chamber, "Magma chamber", 0.6, "dark");
      const N = 400, pp = new Float32Array(N * 3), pv = new Float32Array(N * 3), pl = new Float32Array(N); let pk = 0;
      for (let i = 0; i < N; i++) pp[i * 3 + 1] = -99;
      const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pp, 3));
      d.scene.add(new T.Points(pg, new T.PointsMaterial({ color: 0xffa53a, size: 0.16, transparent: true, opacity: 0.95 })));
      const ash = []; for (let i = 0; i < 10; i++) { const a = d.sph(0.5 + Math.random() * 0.4, 0x6b6b70, { roughness: 1 }); a.visible = false; d.scene.add(a); ash.push({ a, t: 0 }); }
      // lava flows down the outside slope
      const flows = [-0.6, 0.9, 2.4, 3.6].map((ang) => {
        const pts = []; for (let k = 0; k <= 12; k++) { const f = k / 12, r = 0.5 + f * (Rv - 0.3), y = Hv - f * Hv + 0.08; pts.push(new T.Vector3(Math.sin(ang + Math.sin(f * 4) * 0.15) * r, Math.max(0.1, y), Math.cos(ang + Math.sin(f * 4) * 0.15) * r)); }
        pts.push(new T.Vector3(Math.sin(ang) * (Rv + 1), 0.1, Math.cos(ang) * (Rv + 1)));
        const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, 0.16, 8, false);
        const mat = new T.MeshStandardMaterial({ color: 0xff6a2a, emissive: 0xff3a00, emissiveIntensity: 1.3, roughness: 0.6 });
        const m = new T.Mesh(geo, mat); m.geometry.setDrawRange(0, 0); d.scene.add(m); return { m, mat, n: geo.index.count };
      });
      const top = new T.Vector3(0, Hv + 0.1, 0);
      const pTag = d.tag(cone, "", Hv + 0.9, "you"); pTag.hidden = true;
      let flowK = 0;
      const done = once(api, "Magma rises, erupts as lava, and cools into new igneous rock. Volcanoes build new land!");
      const rest = new T.Color(0x3b3632), hot = new T.Color(0xff6a2a), hotE = new T.Color(0xff3a00), black = new T.Color(0x000000);
      d.frame = (dt, t) => {
        if (state === "rest" && hold) { p = Math.min(1, p + dt * 0.35); }
        else if (state === "rest") p = Math.max(0, p - dt * 0.1);
        glowMat.emissiveIntensity = 0.8 + p * 1.4 + Math.sin(t * 6) * 0.1 * p;
        cone.position.x = state === "rest" ? Math.sin(t * 50) * 0.02 * p * p : 0;
        if (state === "rest") { pTag.hidden = p <= 0; pTag.textContent = `Pressure ${Math.round(p * 100)}%`; }
        if (state === "rest" && p >= 1) { state = "erupt"; heat = 3.5; did.add("erupt"); api.sfx("thud"); msg.textContent = "ERUPTION! Magma bursts out. Now that it's outside, we call it lava."; pTag.hidden = true; ash.forEach((a, i) => { a.t = -i * 0.25; a.a.visible = true; a.a.position.copy(top); }); }
        if (state === "erupt") {
          heat -= dt; p = Math.max(0, heat / 3.5);
          for (let n = 0; n < 8; n++) { const i = pk++ % N, a = Math.random() * 6.283, s = 0.8 + Math.random() * 1.6; pp[i * 3] = 0; pp[i * 3 + 1] = Hv; pp[i * 3 + 2] = 0; pv[i * 3] = Math.cos(a) * s; pv[i * 3 + 1] = 5 + Math.random() * 4; pv[i * 3 + 2] = Math.sin(a) * s; pl[i] = 2; }
          flowK = Math.min(1, flowK + dt * 0.35);
          if (heat <= 0) { state = "flow"; msg.textContent = "The lava is flowing down the sides. Now let it cool."; coolB.disabled = false; coolB.classList.add("glow"); }
        }
        flows.forEach((f) => f.m.geometry.setDrawRange(0, Math.floor(f.n * flowK / 3) * 3));
        for (let i = 0; i < N; i++) { if (pl[i] <= 0) continue; pl[i] -= dt; pv[i * 3 + 1] -= 9 * dt; for (let a = 0; a < 3; a++) pp[i * 3 + a] += pv[i * 3 + a] * dt; if (pp[i * 3 + 1] < 0.1) { pp[i * 3 + 1] = -99; pl[i] = 0; } }
        pg.attributes.position.needsUpdate = true;
        ash.forEach((a, i) => { if (!a.a.visible) return; a.t += dt; if (a.t < 0) return; a.a.position.set(Math.sin(i) * a.t * 0.6, Hv + a.t * 1.6, Math.cos(i * 2) * a.t * 0.4); a.a.scale.setScalar(0.4 + a.t * 0.4); if (a.t > 5) a.a.visible = false; });
        if (state === "cooling") {
          cool = Math.min(1, cool + dt * 0.3);
          flows.forEach((f) => { f.mat.color.copy(hot).lerp(rest, cool); f.mat.emissive.copy(hotE).lerp(black, cool); });
          if (cool >= 1) { state = "done"; did.add("cool"); api.sfx("good"); msg.textContent = "The lava cooled into dark new rock, called igneous rock. The volcano just grew a little!"; done(); }
        }
        lamp.intensity = 6 + p * 14;
      };
      let hold = false;
      const hb = btn("tang", "🔥 Hold to heat the magma", () => {});
      const on = (e) => { e.preventDefault(); if (state === "rest") hold = true; }, off = () => { hold = false; };
      hb.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => hb.addEventListener(ev, off));
      hb.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (state === "rest") { hold = true; setTimeout(() => (hold = false), 600); } } });
      const coolB = btn("sky", "❄️ Let the lava cool", () => { if (state !== "flow") return; state = "cooling"; coolB.disabled = true; coolB.classList.remove("glow"); msg.textContent = "Cooling... the lava gets darker and harder."; });
      coolB.disabled = true;
      const again = btn("grape", "↺ Reset", () => { state = "rest"; p = 0; cool = 0; flowK = 0; flows.forEach((f) => { f.mat.color.copy(hot); f.mat.emissive.copy(hotE); }); coolB.disabled = true; msg.textContent = "Hold the button to heat the magma and build up pressure."; });
      ctl.append(hb, coolB, again);
      d.start();
    }),
  });

  // ------------------------------------------------------------- Shake Table
  add({
    id: "quake", world: "earth", icon: "🏚️", title: "Shake Table",
    std: "NGSS 3-5-ETS1 · design and test solutions",
    wonder: "In places with lots of earthquakes, like Japan and the west coast of America, engineers build tall towers that sway but don't fall. How do they do it?",
    predict: { q: "Which tower survives an earthquake best?", options: ["A short one with a wide base and braces", "A tall, skinny one", "One made of loose blocks"], answer: 0 },
    explain: "An EARTHQUAKE happens when huge pieces of Earth's crust suddenly slip, shaking the ground. ENGINEERS design buildings to stay standing. A WIDE BASE makes a building harder to tip over. Diagonal BRACES make the frame stiff so it doesn't wobble as much. Taller buildings sway more, so they need extra help. Engineers test designs on shake tables, look at what failed, IMPROVE the design and test again. That's the engineering design process!",
    home: "Build a tower from spaghetti and marshmallows on a tray of jelly. Shake the tray. How can you make it stronger?",
    facts: ["la9", "la25", "th19", "th20"],
    mount: mount3d(function (root, api, S) {
      let floors = 1, wide = 0, braced = 0, power = 1, shaking = 0, falling = 0, fell = false; const results = { fell: false, stood: false };
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Design a tower, then shake it!"));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A tower on a shake table", target: [0, 2.2, 0], dist: 11, pitch: 0.2, bg: 0xe9f1f7, turn: 0.7 });
      api.track(d.stop);
      const T = d.T;
      d.ground(14, 8, 0xc9c2b6);
      const table = d.group(); d.put(table, d.box(5, 0.3, 3, 0x7a8597), 0, 0.45, 0);
      [-1.8, 0, 1.8].forEach((x) => d.put(null, d.cyl(0.18, 0.18, 2.8, 0x3b3f4a), x, 0.18, 0).rotation.x = Math.PI / 2);
      const pivot = d.group(table); pivot.position.y = 0.6;
      const tower = d.group(pivot);
      const FL = [2, 4, 6];
      function build() {
        tower.clear(); pivot.rotation.z = 0; tower.position.x = 0; fell = false; falling = 0;
        const n = FL[floors], w = wide ? 2.2 : 1.1, h = 0.62, col = 0xf4f1ea;
        for (let i = 0; i < n; i++) {
          const y = i * h;
          d.put(tower, d.box(w + 0.1, 0.1, 1.2, 0xe2463a), 0, y + h, 0);
          for (const x of [-w / 2, w / 2]) for (const z of [-0.5, 0.5]) d.put(tower, d.box(0.08, h, 0.08, col), x, y + h / 2, z);
          if (braced) for (const z of [-0.52, 0.52]) { const L = Math.hypot(w, h); [1, -1].forEach((s) => { const b = d.box(0.05, L, 0.04, 0x2a7de1); b.position.set(0, y + h / 2, z); b.rotation.z = s * Math.atan2(w, h); tower.add(b); }); }
        }
        tower.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        pivot.position.x = 0;
      }
      const done = once(api, "Wide bases and braces help towers survive. Test, see what fails, improve and test again: that's engineering!");
      function shake() {
        if (shaking > 0) return; build(); shaking = 3.5; api.sfx("thud");
        const n = FL[floors], w = wide ? 2.2 : 1.1, sway = [0.55, 1][power] * n / (w * (braced ? 2.6 : 1));
        fell = sway > 1.3; shake.sway = sway; msg.textContent = "Shaking...";
      }
      d.frame = (dt, t) => {
        if (shaking > 0) {
          shaking -= dt; const A = [0.12, 0.28][power];
          table.position.x = Math.sin(t * 22) * A * Math.min(1, shaking);
          const s = Math.min(0.3, shake.sway * 0.06);
          tower.rotation.z = Math.sin(t * 22 - 0.8) * s * Math.min(1, shaking);
          if (fell && shaking < 2.4 && falling === 0) { falling = 0.001; pivot.position.x = (wide ? 1.1 : 0.55); tower.position.x = -(wide ? 1.1 : 0.55); }
          if (shaking <= 0) {
            table.position.x = 0; tower.rotation.z = 0;
            if (fell) { results.fell = results.fell || power === 1; api.sfx("bad"); msg.textContent = "Crash! The tower fell over. What could you change to make it stronger?"; }
            else { if (power === 1) results.stood = true; api.sfx("good"); msg.textContent = power === 1 ? "It swayed but stayed standing through a strong quake. Great engineering!" : "It survived a gentle shake. Try a strong one!"; }
            if (results.fell && results.stood) done();
          }
        }
        if (falling > 0 && falling < 1) { falling = Math.min(1, falling + dt * (0.4 + falling * 2)); pivot.rotation.z = -ease(falling) * Math.PI * 0.48; }
      };
      const w1 = chips(["2 floors", "4 floors", "6 floors"], floors, (i) => { floors = i; mark(w1, i); build(); }, { label: "height" });
      const w2 = chips(["Narrow base", "Wide base"], wide, (i) => { wide = i; mark(w2, i); build(); }, { label: "base" });
      const w3 = chips(["No braces", "Cross braces"], braced, (i) => { braced = i; mark(w3, i); build(); }, { label: "braces" });
      const w4 = chips(["Gentle quake", "Strong quake"], power, (i) => { power = i; mark(w4, i); }, { label: "quake strength" });
      ctl.append(el("b", {}, "Design"), w1, w2, w3, el("b", {}, "Test"), w4, btn("tang", "🌎 Shake it!", shake));
      build(); d.start();
    }),
  });

  // ------------------------------------------------------------- Weather Station
  add({
    id: "weather", world: "earth", icon: "🌦️", title: "Weather Station",
    std: "NGSS 3-ESS2-1 · measuring weather",
    wonder: "The weather reporter says tomorrow will be windy with a chance of rain. How do scientists know what the weather is doing, and what it might do next?",
    predict: { q: "Which tool measures how hot or cold it is?", options: ["A thermometer", "A rain gauge", "A wind vane"], answer: 0 },
    explain: "METEOROLOGISTS are scientists who study weather. They use tools to measure it. A THERMOMETER measures temperature. A WIND VANE points into the wind to show which way it's coming from. An ANEMOMETER has cups that spin faster when the wind is stronger. A RAIN GAUGE collects rain so you can measure how much fell. By recording these numbers every day and looking for patterns, scientists can describe the weather and PREDICT what's coming.",
    home: "Make a rain gauge from a clear jar with a ruler taped to the side. Check it after each rain and keep a weather chart for a week!",
    facts: ["we6", "we7", "we8", "we22", "we12"],
    mount: mount3d(function (root, api, S) {
      const DAYS = [
        { n: "☀️ Sunny", temp: 31, wind: 0.3, dir: 0.6, rain: 0, sky: 0x8fd0ff, cloud: 0, dark: 0 },
        { n: "🌬️ Windy", temp: 16, wind: 4, dir: -1.2, rain: 0, sky: 0xb7d7ea, cloud: 3, dark: 0 },
        { n: "🌧️ Rainy", temp: 12, wind: 1.5, dir: 2.4, rain: 18, sky: 0x8a9aa8, cloud: 6, dark: 0.3 },
        { n: "⛈️ Stormy", temp: 21, wind: 6, dir: 1.0, rain: 42, sky: 0x4a5464, cloud: 8, dark: 0.7 },
      ];
      const DIRS = ["east", "northeast", "north", "northwest", "west", "southwest", "south", "southeast"];
      let day = 0, gauge = 0, flash = 0; const read = new Set(), days = new Set([0]);
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Pick a kind of day, then tap a tool to read it."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A backyard weather station", target: [0, 1.6, 0], dist: 11, pitch: 0.22, bg: 0x8fd0ff, turn: 0.6 });
      api.track(d.stop);
      const T = d.T;
      d.ground(16, 9, 0x6cc24a);
      const sunM = new T.Mesh(new T.SphereGeometry(0.8, 24, 12), new T.MeshBasicMaterial({ color: 0xffd34d })); sunM.position.set(-6, 6.5, -6); d.scene.add(sunM); const sunG = S.glow(0xffc23d, 5); sunM.add(sunG);
      const clouds = []; for (let i = 0; i < 8; i++) { const c = d.group(); for (let k = 0; k < 3; k++) d.put(c, d.sph(0.7 - k * 0.12, 0xffffff, { roughness: 1 }), k * 0.7 - 0.7, (k % 2) * 0.25, 0); c.position.set(-7 + i * 2, 5.2 + (i % 3) * 0.5, -4 - (i % 2)); clouds.push(c); }
      const tools = [];
      // thermometer
      const th = d.group(); th.position.set(-3.2, 0, 0); d.put(th, d.box(0.6, 3, 0.15, 0xf4f1ea), 0, 1.7, 0); d.put(th, d.cyl(0.08, 0.08, 2.4, 0xe8eef4, { transparent: true, opacity: 0.6 }), 0, 1.75, 0.1); d.put(th, d.sph(0.16, 0xe2392d), 0, 0.5, 0.1); d.put(th, d.cyl(0.05, 0.05, 3, 0x8a8f9c), 0, 0, -0.1);
      const col = d.put(th, d.cyl(0.055, 0.055, 1, 0xe2392d), 0, 0.6, 0.1);
      tools.push(["Thermometer", th, () => `Thermometer: ${DAYS[day].temp}°C (${Math.round(DAYS[day].temp * 9 / 5 + 32)}°F). ${DAYS[day].temp > 25 ? "Hot!" : DAYS[day].temp > 15 ? "Mild." : "Chilly!"}`]);
      // wind vane
      const wv = d.group(); wv.position.set(-1.1, 0, -0.5); d.put(wv, d.cyl(0.05, 0.05, 2.8, 0x3b3f4a), 0, 1.4, 0);
      const arrow = d.group(wv); arrow.position.y = 2.8; d.put(arrow, d.box(1.4, 0.06, 0.06, 0x3b3f4a), 0, 0, 0); d.put(arrow, d.cone(0.14, 0.35, 0xe2392d), 0.8, 0, 0).rotation.z = -Math.PI / 2; d.put(arrow, d.box(0.05, 0.4, 0.45, 0x3b3f4a), -0.65, 0, 0);
      [["N", 0, -0.7], ["S", 0, 0.7], ["E", 0.7, 0], ["W", -0.7, 0]].forEach(([l, x, z]) => { const o = new T.Object3D(); o.position.set(x, 2.45, z); wv.add(o); d.tag(o, l, 0, "num"); });
      tools.push(["Wind vane", wv, () => `Wind vane: the wind is blowing from the ${DIRS[Math.round(((DAYS[day].dir % 6.283) + 6.283) % 6.283 / (Math.PI / 4)) % 8]}.`]);
      // anemometer
      const an = d.group(); an.position.set(1.1, 0, -0.5); d.put(an, d.cyl(0.05, 0.05, 2.6, 0x3b3f4a), 0, 1.3, 0);
      const cups = d.group(an); cups.position.y = 2.6;
      for (let i = 0; i < 3; i++) { const a = i * 2.094, arm = d.box(0.7, 0.04, 0.04, 0x3b3f4a); arm.position.set(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35); arm.rotation.y = -a; cups.add(arm); const c = new T.Mesh(new T.SphereGeometry(0.16, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), d.mat(0xe2392d, { side: T.DoubleSide })); c.position.set(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7); c.rotation.set(0, -a, Math.PI / 2); cups.add(c); }
      tools.push(["Anemometer", an, () => { const w = DAYS[day].wind; return `Anemometer: the cups spin ${w < 1 ? "slowly: barely a breeze" : w < 3 ? "steadily: a light wind" : w < 5 ? "fast: it's windy!" : "super fast: a strong storm wind!"} (about ${Math.round(w * 12)} km/h).`; }]);
      // rain gauge
      const rg = d.group(); rg.position.set(3.2, 0, 0); d.put(rg, d.cyl(0.05, 0.05, 1.2, 0x3b3f4a), 0, 0.6, 0);
      d.put(rg, d.cyl(0.35, 0.35, 1.6, 0xe8f4ff, { transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 2.0, 0); d.put(rg, d.cone(0.5, 0.35, 0xbfc6d0, { side: T.DoubleSide }), 0, 2.95, 0).rotation.x = Math.PI;
      const water = d.put(rg, d.cyl(0.32, 0.32, 1, 0x3aa0ec, { transparent: true, opacity: 0.8 }), 0, 1.2, 0);
      for (let i = 1; i <= 4; i++) { const tk = d.put(rg, d.box(0.12, 0.02, 0.02, 0x13213a), 0.36, 1.2 + i * 0.35, 0); if (i % 2 === 0) d.tag(tk, `${i * 10} mm`, 0.05, "num"); }
      tools.push(["Rain gauge", rg, () => `Rain gauge: ${DAYS[day].rain ? `about ${Math.round(gauge)} mm of rain so far.` : "empty: no rain today."}`]);
      tools.forEach(([n, g]) => d.tag(g, n, 3.3));
      const N = 600, rp = new Float32Array(N * 3); const rgeo = new T.BufferGeometry(); for (let i = 0; i < N; i++) { rp[i * 3] = (Math.random() - 0.5) * 16; rp[i * 3 + 1] = Math.random() * 6; rp[i * 3 + 2] = (Math.random() - 0.5) * 8; }
      rgeo.setAttribute("position", new T.BufferAttribute(rp, 3));
      const rain = new T.Points(rgeo, new T.PointsMaterial({ color: 0xa9c8ff, size: 0.07, transparent: true, opacity: 0.8 })); d.scene.add(rain);
      const done = once(api, "Thermometers, wind vanes, anemometers and rain gauges let us measure the weather and spot patterns!");
      function readTool(i) {
        read.add(i); api.sfx("tick"); msg.textContent = tools[i][2]();
        tw.querySelectorAll(".chip").forEach((c, k) => c.classList.toggle("on", read.has(k)));
        if (read.size === 4 && days.size >= 2) done(); else if (read.size === 4) api.coach("Now pick a different kind of day and read the tools again.");
      }
      d.onTap(() => tools.map((t) => t[1]), (hit) => { const o = d.owner(hit, tools.map((t) => t[1])); if (o) readTool(tools.findIndex((t) => t[1] === o)); });
      const sky = new T.Color(), white = new T.Color(0xffffff), gray = new T.Color(0x5b6170);
      d.frame = (dt, t) => {
        const D = DAYS[day];
        sky.setHex(D.sky); if (flash > 0) { flash -= dt; if (flash > 0.08) sky.setHex(0xf0f4ff); } d.scene.background.copy(sky);
        if (D.dark > 0.5 && Math.random() < dt * 0.25 && flash <= 0) { flash = 0.14; api.sfx("thud"); }
        const want = (D.temp + 5) / 45 * 2.2; col.scale.y += (want - col.scale.y) * Math.min(1, dt * 2); col.position.y = 0.55 + col.scale.y / 2;
        arrow.rotation.y += (-(D.dir) + Math.PI - arrow.rotation.y + Math.sin(t * 2) * 0.05 * D.wind) * Math.min(1, dt * 2);
        cups.rotation.y += D.wind * dt * 2.2;
        if (D.rain) gauge = Math.min(D.rain, gauge + dt * D.rain / 6); else gauge = Math.max(0, gauge - dt * 6);
        water.scale.y = Math.max(0.001, gauge / 50 * 1.6); water.position.y = 1.2 + water.scale.y / 2; water.visible = gauge > 0.2;
        rain.visible = D.rain > 0;
        if (rain.visible) { for (let i = 0; i < N; i++) { rp[i * 3 + 1] -= dt * 9; rp[i * 3] += D.wind * dt * 0.4; if (rp[i * 3 + 1] < 0) { rp[i * 3 + 1] = 6; rp[i * 3] = (Math.random() - 0.5) * 16; } } rgeo.attributes.position.needsUpdate = true; }
        clouds.forEach((c, i) => { c.visible = i < D.cloud; c.position.x += D.wind * dt * 0.25; if (c.position.x > 9) c.position.x = -9; c.children.forEach((m) => m.material.color.copy(white).lerp(gray, D.dark)); });
        sunM.visible = D.cloud < 5; d.sun.intensity = 2.1 - D.dark * 1.4;
      };
      const wrap = chips(DAYS.map((x) => x.n), 0, (i) => { day = i; days.add(i); mark(wrap, i); msg.textContent = "New weather! Tap the tools to read them."; if (read.size === 4 && days.size >= 2) done(); }, { label: "kind of day" });
      const tw = chips(tools.map((x) => x[0]), [], readTool, { label: "weather tools" });
      ctl.append(el("b", {}, "What's the weather?"), wrap, el("b", {}, "Read a tool"), tw);
      d.start();
    }),
  });
})();
