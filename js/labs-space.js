/* Science Quest — Space & Stars: ten new lessons, built in 3D from the start.
 *   sunsize    How Big Is the Sun?   (109 Earths across; far away looks small)
 *   gravity    Moon Jump             (gravity is weaker on smaller worlds)
 *   stars      Star Connect          (constellations; the sky turns around the North Star)
 *   craters    Crater Maker          (space rocks blast craters; no air or rain on the Moon)
 *   rocket     Rocket Launch         (push gas down, go up; space vs orbit)
 *   eclipse    Eclipse Lineup        (solar and lunar eclipses)
 *   comet      Comet Chaser          (the tail grows near the Sun and points away from it)
 *   rover      Mars Rover            (drive and collect samples)
 *   orbit      Orbit Launcher        (fast enough sideways = falling around Earth)
 *   telescope  Telescope Lookout     (what a telescope shows us)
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
  function sunTex(T, S) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"), r = S.rng(7);
    g.fillStyle = "#ffcf4a"; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,140,30,.35)" : "rgba(255,244,190,.4)"; g.beginPath(); g.arc(r() * 256, r() * 128, 1 + r() * 4, 0, 7); g.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function makeSun(d, S, r) {
    const T = d.T, g = new T.Group();
    g.add(new T.Mesh(new T.SphereGeometry(r, 48, 24), new T.MeshBasicMaterial({ map: sunTex(T, S) })));
    g.add(S.glow(0xffa62e, r * 3.4));
    return g;
  }
  function farSky(d, S, n) { const s = S.stars(n || 900, 150); s.material.sizeAttenuation = false; s.material.size = 1.6; d.scene.add(s); return s; }
  function kid(d, shirt) {
    const T = d.T, g = new T.Group(), skin = d.mat(0xe8b98f);
    const body = d.mesh(new T.CapsuleGeometry(0.24, 0.5, 4, 10), shirt); body.position.y = 1.0; g.add(body);
    const head = d.sph(0.22, skin); head.position.y = 1.6; g.add(head);
    const arms = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * 0.3, 1.25, 0); const m = d.mesh(new T.CapsuleGeometry(0.065, 0.42, 4, 8), skin); m.position.y = -0.26; a.add(m); g.add(a); return a; });
    [-0.12, 0.12].forEach((x) => { const l = d.mesh(new T.CapsuleGeometry(0.085, 0.5, 4, 8), 0x13213a); l.position.set(x, 0.38, 0); g.add(l); });
    g.userData.arms = arms; return g;
  }

  // ------------------------------------------------------------- Sun size
  add({
    id: "sunsize", world: "space", icon: "🌞", title: "How Big Is the Sun?",
    std: "NGSS 5-ESS1-1 · the Sun is a star",
    wonder: "The Sun looks about as big as a coin held at arm's length, and other stars look like tiny dots. Is the Sun really small, or is it just close?",
    predict: { q: "How many Earths could line up across the middle of the Sun?", options: ["About 109", "About 3", "Just 1"], answer: 0 },
    explain: "The Sun is a STAR: a giant ball of glowing hot gas. It is HUGE. You could line up 109 Earths across its middle, and about a million Earths could fit inside. It only looks small because it is very far away, about 150 million kilometers. Other stars are suns too, and some are even bigger, but they are so much farther away that they look like tiny dots. The farther away something is, the smaller and dimmer it looks.",
    home: "Hold a coin near your eye, then at arm's length, then put it across the room. It's the same coin. What changes?",
    facts: ["sp1", "sp26", "sp8", "sp38"],
    mount: mount3d(function (root, api, S) {
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Put a planet next to the Sun to compare sizes."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "The Sun with a planet beside it", target: [0, 0, 0], dist: 16, pitch: 0.12, bg: 0x070b1c, hemi: 0.1, sunI: 0, turn: 0.4 });
      api.track(d.stop);
      const T = d.T, R = 4; d.camera.far = 6000; d.camera.updateProjectionMatrix();
      farSky(d, S);
      const sun = makeSun(d, S, R); d.scene.add(sun);
      d.scene.add(new T.PointLight(0xfff1d6, 500, 0, 1.2), new T.AmbientLight(0x8090c0, 0.3));
      d.tag(sun, "Sun", R + 0.4, "big");
      const B = [["Earth", R / 109, 0x2f86e6, "Earth is a tiny speck next to the Sun. Can you even see it?"], ["Jupiter", R / 9.7, 0xd9a877, "Even giant Jupiter is small next to the Sun: about 10 Jupiters fit across it."], ["Moon", R / 400, 0xcfcac0, "Our Moon is so small here you can hardly find it!"]];
      const body = new T.Mesh(new T.SphereGeometry(1, 32, 16), new T.MeshStandardMaterial({ color: 0x2f86e6, roughness: 0.8 })); body.visible = false; d.scene.add(body);
      const anchor = new T.Object3D(); d.scene.add(anchor); const bTag = d.tag(anchor, "", 0, "dark"); bTag.hidden = true;
      const er = R / 109, line = new T.InstancedMesh(new T.SphereGeometry(er * 0.96, 10, 6), new T.MeshBasicMaterial({ color: 0x2f7fe0 }), 109);
      const o = new T.Object3D(); for (let i = 0; i < 109; i++) { o.position.set(-R + er + i * 2 * er, 0, R + 0.05); o.updateMatrix(); line.setMatrixAt(i, o.matrix); }
      line.count = 0; d.scene.add(line);
      let n = 0, lining = false, far = 0; const did = new Set();
      const done = once(api, "The Sun is enormous, but it is so far away that it looks small. The other stars are suns that are even farther away!");
      d.frame = (dt) => {
        sun.rotation.y += dt * 0.05;
        if (lining) { n = Math.min(109, n + dt * 55); line.count = Math.floor(n); if (line.count === 109) { lining = false; msg.textContent = "109 Earths fit across the Sun! About a million Earths could fit inside it."; did.add("line"); } }
        const a = d.w() / d.h(), base = 16 * Math.max(1, 1.45 / a);
        d.look([0, 0, 0], base + far * far * 4000);
        if (did.has("line") && did.has("far")) done();
      };
      const wrap = chips(B.map((b) => b[0]), null, (i) => {
        const [nm, r, c, txt] = B[i]; mark(wrap, i); api.sfx("pop");
        body.scale.setScalar(r); body.position.set(R + 0.5 + r, 0, 0); body.material.color.setHex(c); body.visible = true;
        anchor.position.set(body.position.x, r + 0.12, 0); bTag.textContent = nm; bTag.hidden = false; msg.textContent = txt;
      }, { label: "compare with" });
      ctl.append(el("b", {}, "Put next to the Sun"), wrap);
      ctl.append(btn("sky", "🌍 Line up Earths across the Sun", () => { if (lining || line.count === 109) return; n = 0; lining = true; api.sfx("whoosh"); msg.textContent = "Counting Earths..."; }));
      const sl = slider("🚀 Fly away from the Sun", 0, 100, 0, "Distance from the Sun", (v) => {
        far = v / 100;
        if (far > 0.8) { did.add("far"); msg.textContent = "From very far away, the giant Sun shrinks to a tiny dot, just like the other stars at night!"; }
        else if (far > 0.3) msg.textContent = "The farther you go, the smaller the Sun looks. It isn't shrinking!";
      });
      ctl.append(sl.l);
      d.start();
    }),
  });

  // ------------------------------------------------------------- Moon Jump
  add({
    id: "gravity", world: "space", icon: "🦘", title: "Moon Jump",
    std: "NGSS 5-PS2-1 · gravity pulls things down",
    wonder: "Astronauts on the Moon bounced around like kangaroos, even in heavy space suits. Were they super strong, or was something different about the Moon?",
    predict: { q: "Where could you jump the highest?", options: ["On the Moon", "On Earth", "On Jupiter"], answer: 0 },
    explain: "GRAVITY is the pull that every world has on things near it. Big, heavy worlds pull harder. The Moon is much smaller than Earth, so its gravity is only about one sixth as strong: the same jump sends you six times higher and you float down slowly. Mars pulls a bit more than a third as hard as Earth. Giant Jupiter pulls more than twice as hard, so you'd barely leave the ground. Your WEIGHT is how hard gravity pulls on you, so you'd weigh less on the Moon even though you are the same you.",
    home: "Jump as high as you can next to a wall and have someone mark it with tape. On the Moon, your mark would be six times higher!",
    facts: ["fo2", "sp28", "sp29"],
    mount: mount3d(function (root, api, S) {
      const W = [
        ["Earth", 9.8, 0x6cc24a, 0x9fd3ff, "On Earth you jump about half a meter."],
        ["Moon", 1.62, 0xb9b6ae, 0x05070f, "On the Moon you fly six times higher and float down slowly!"],
        ["Mars", 3.7, 0xc8643a, 0xe0a27c, "Mars pulls less than Earth, so you jump more than twice as high."],
        ["Jupiter", 24.8, 0xd9a877, 0x6b4a2e, "Jupiter pulls so hard you hardly leave the ground. (It has no solid ground, so this is pretend!)"],
      ];
      let wi = 0, y = 0, vy = 0, air = false, best = 0; const tried = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Pick a world and jump!"));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A kid jumping next to a measuring pole", target: [0.6, 2.3, 0], dist: 13, pitch: 0.12, bg: 0x9fd3ff, turn: 0.6 });
      api.track(d.stop);
      const T = d.T;
      const ground = d.ground(40, 30, 0x6cc24a); ground.material = d.mat(0x6cc24a, {});
      const sky = farSky(d, S, 500); sky.visible = false;
      const pole = d.group(); pole.position.set(1.6, 0, -0.4);
      d.put(pole, d.cyl(0.05, 0.05, 4, 0xf4f1ea), 0, 2, 0);
      for (let m = 1; m <= 3; m++) { const t = d.put(pole, d.box(0.4, 0.05, 0.05, 0xe2392d), 0.1, m, 0); d.tag(t, `${m} m`, 0.12, "num"); }
      const k = kid(d, 0xf07a24); d.scene.add(k);
      const peak = d.box(0.5, 0.03, 0.5, 0xffc928); peak.material = d.mat(0xffc928, { emissive: 0x7a5a00 }); peak.visible = false; d.scene.add(peak);
      const hTag = d.tag(k, "", 2.0, "you"); hTag.hidden = true;
      const v0 = Math.sqrt(2 * 9.8 * 0.5);
      function setWorld(i) {
        wi = i; y = 0; air = false; best = 0; peak.visible = false; hTag.hidden = true;
        ground.material.color.setHex(W[i][2]); d.scene.background.setHex(W[i][3]); sky.visible = i === 1;
        d.hemi.intensity = i === 1 ? 0.5 : 1.25;
        msg.textContent = `You're on ${W[i][0]}. Jump!`;
      }
      const done = once(api, "Smaller worlds pull less, so you jump higher. Bigger worlds pull more. That pull is gravity!");
      d.frame = (dt) => {
        if (air) {
          const g = W[wi][1]; vy -= g * dt; y += vy * dt; best = Math.max(best, y);
          if (y <= 0) { y = 0; air = false; api.sfx("thud"); peak.visible = true; peak.position.set(0, best + 0.02, 0.6); hTag.hidden = false; hTag.textContent = `${best.toFixed(1)} m high`; msg.textContent = W[wi][4]; tried.add(wi); if (tried.size >= 3) done(); }
        }
        k.position.y = y;
        const up = air ? 1 : 0; k.userData.arms.forEach((a, s) => { a.rotation.z += ((up ? (s ? 2.6 : -2.6) : (s ? 0.15 : -0.15)) - a.rotation.z) * Math.min(1, dt * 10); });
      };
      const wrap = chips(W.map((w) => w[0]), 0, (i) => { mark(wrap, i); setWorld(i); }, { label: "world" });
      ctl.append(el("b", {}, "Where are you?"), wrap, btn("go", "🦘 Jump!", () => { if (air) return; vy = v0; air = true; best = 0; peak.visible = false; hTag.hidden = true; api.sfx("whoosh"); }));
      const wt = el("p", { cls: "lab-hint" }); ctl.append(wt);
      const showWt = () => { wt.textContent = `A kid who weighs 60 pounds on Earth would weigh ${Math.round(60 * W[wi][1] / 9.8)} pounds here.`; };
      wrap.addEventListener("click", showWt); showWt();
      setWorld(0); d.start();
    }),
  });

  // ------------------------------------------------------------- Star Connect
  add({
    id: "stars", world: "space", icon: "✨", title: "Star Connect",
    std: "NGSS 1-ESS1-1 · patterns of the stars",
    wonder: "Long ago, people looked up at night and saw pictures in the stars: a bear, a hunter, a queen on a throne. Sailors even used the stars to find their way home. How?",
    predict: { q: "Why do the stars seem to move across the sky during the night?", options: ["Because Earth is spinning", "Because the stars are flying away", "Because clouds push them"], answer: 0 },
    explain: "A CONSTELLATION is a group of stars that makes a picture in the sky. The Big Dipper is part of the Great Bear, Orion is a hunter, and Cassiopeia is a queen shaped like a W. The stars in a picture aren't really close together: some are much farther away than others. The two stars at the front of the Big Dipper's bowl point to POLARIS, the North Star. Because EARTH SPINS, the whole sky seems to turn around Polaris each night, but Polaris barely moves, so it always shows which way is north.",
    home: "On a clear night, find the Big Dipper with a grown-up. Follow its two front stars up to Polaris. Now you know which way is north!",
    facts: ["sp19", "sp25", "sp30", "sp24"],
    mount: mount3d(function (root, api, S) {
      const C = [
        ["Big Dipper", [[-9, 3], [-7, 3.6], [-5.5, 3.3], [-4, 2.7], [-3.7, 1.0], [-1.6, 0.6], [-1.3, 2.5]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], "The Big Dipper! Its two front stars point up to Polaris, the North Star."],
        ["Cassiopeia", [[2.6, 6.4], [3.8, 5.0], [5.0, 5.9], [6.3, 4.8], [7.5, 6.1]], [[0, 1], [1, 2], [2, 3], [3, 4]], "Cassiopeia, the queen. She looks like a big W!"],
        ["Orion", [[3.6, 1.4], [6.6, 1.6], [4.6, -0.7], [5.2, -0.9], [5.8, -1.1], [3.9, -3.2], [7.0, -3.3]], [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]], "Orion, the hunter. The three stars in a row are his belt."],
      ];
      const POL = [-0.7, 7.4];
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Pick a star picture, then tap its stars in number order."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "The night sky over dark hills", target: [0, 2.2, -20], dist: 21, pitch: 0.04, bg: 0x070c22, hemi: 0.2, sunI: 0, turn: 0.25 });
      api.track(d.stop);
      const T = d.T;
      const sky = d.group(); sky.position.set(POL[0], POL[1], -20);
      const r = S.rng(42), pts = new Float32Array(500 * 3);
      for (let i = 0; i < 500; i++) { pts[i * 3] = (r() - 0.5) * 70; pts[i * 3 + 1] = (r() - 0.5) * 50; pts[i * 3 + 2] = -1; }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pts, 3));
      sky.add(new T.Points(g, new T.PointsMaterial({ color: 0xcfd8ff, size: 0.12, transparent: true, opacity: 0.8 })));
      const starMat = new T.MeshBasicMaterial({ color: 0xfff6d8 }), hitMat = new T.MeshBasicMaterial({ visible: false });
      const at = (x, y) => [x - POL[0], y - POL[1]];
      const pol = new T.Mesh(new T.SphereGeometry(0.2, 16, 8), starMat); pol.position.set(0, 0, 0); sky.add(pol);
      const pg = S.glow(0xbcd2ff, 1.6); sky.add(pg); const polTag = d.tag(pol, "Polaris, the North Star", 0.5); polTag.hidden = true;
      const sets = C.map(([nm, P], ci) => P.map(([x, y], i) => {
        const s = new T.Mesh(new T.SphereGeometry(0.15, 12, 8), starMat); const [lx, ly] = at(x, y); s.position.set(lx, ly, 0); sky.add(s);
        const glow = S.glow(0xfff0c0, 1.1); glow.position.copy(s.position); sky.add(glow);
        const hit = new T.Mesh(new T.SphereGeometry(0.7, 8, 6), hitMat); hit.position.copy(s.position); sky.add(hit);
        const tag = d.tag(s, String(i + 1), 0.25, "num"); tag.style.color = "#cfd8ff"; tag.hidden = true;
        return { s, glow, hit, tag, ci, i };
      }));
      // dark hills in front
      const hills = new T.Shape(); hills.moveTo(-40, -12); for (let x = -40; x <= 40; x += 2) hills.lineTo(x, -4.2 + Math.sin(x * 0.25) * 0.8 + Math.sin(x * 0.7) * 0.3); hills.lineTo(40, -12);
      const hm = new T.Mesh(new T.ShapeGeometry(hills), new T.MeshBasicMaterial({ color: 0x04060f })); hm.position.z = -12; d.scene.add(hm);
      const lineMat = new T.MeshBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: 0.85 });
      function seg(a, b) { const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy); const m = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, L, 6), lineMat); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, -0.05); m.rotation.z = -Math.atan2(dx, dy); sky.add(m); return m; }
      let cur = -1, next = 0, spin = 0, spinning = 0; const doneSet = new Set(); let spun = false;
      const done = once(api, "You found star pictures and watched the sky turn. The stars don't move: Earth spins under them!");
      function choose(ci) {
        cur = ci; next = 0; mark(wrap, ci); api.sfx("pop");
        sets.forEach((set, k) => set.forEach((p) => { p.tag.hidden = k !== ci || doneSet.has(ci); p.glow.material.opacity = k === ci ? 1 : 0.5; }));
        msg.textContent = doneSet.has(ci) ? C[ci][3] : `Tap star 1 of ${C[ci][0]}.`;
      }
      function tap(p) {
        if (p.ci !== cur || doneSet.has(cur)) return;
        if (p.i !== next) { msg.textContent = `Find star number ${next + 1}.`; api.sfx("bad"); return; }
        api.sfx("tick"); p.tag.hidden = true;
        const [, P, E] = C[cur], pos = sets[cur].map((q) => q.s.position);
        E.forEach(([a, b]) => { if ((a === next && b < next) || (b === next && a < next)) seg(pos[a], pos[b]); });
        next++;
        if (next === P.length) {
          doneSet.add(cur); api.sfx("good"); msg.textContent = C[cur][3];
          if (cur === 0) polTag.hidden = false;
          if (doneSet.size >= 2 && spun) done(); else if (doneSet.size >= 2) msg.textContent += " Now spin the Earth!";
        } else msg.textContent = `Now star ${next + 1}.`;
      }
      d.onTap(() => sets.flat().map((p) => p.hit), (hit) => { if (!hit) return; const p = sets.flat().find((q) => q.hit === hit.object); if (p) tap(p); });
      d.frame = (dt) => {
        if (spinning > 0) { const s = Math.min(spinning, dt); spinning -= s; spin += s * 0.45; if (spinning <= 0) { spun = true; msg.textContent = "The whole sky turned around Polaris, but Polaris stayed put! That's because Earth spins."; polTag.hidden = false; if (doneSet.size >= 2) done(); } }
        sky.rotation.z = spin;
        sets.flat().forEach((p, i) => { p.glow.scale.setScalar((p.ci === cur && !doneSet.has(cur) ? 1.4 : 1.0) + Math.sin(performance.now() / 400 + i) * 0.08); });
      };
      const wrap = chips(C.map((c) => c[0]), null, choose, { label: "star pictures" });
      ctl.append(wrap, btn("grape", "🌍 Spin the Earth (a few hours pass)", () => { if (spinning > 0) return; spinning = 2.5; api.sfx("whoosh"); }));
      d.start();
    }),
  });

  // ------------------------------------------------------------- Crater Maker
  add({
    id: "craters", world: "space", icon: "☄️", title: "Crater Maker",
    std: "Space: the Moon's surface",
    wonder: "Look at the Moon with binoculars and you'll see it's covered in round holes, big and small. Earth gets hit by space rocks too, so why isn't Earth covered in holes like the Moon?",
    predict: { q: "What makes the round holes on the Moon?", options: ["Space rocks crashing into it", "Giant moles digging", "Astronauts' footprints"], answer: 0 },
    explain: "Space rocks called ASTEROIDS and METEOROIDS zoom through space. When one hits the Moon, it blasts out a round hole called a CRATER, often much bigger than the rock itself, with a rim of thrown-out dust around it. Faster and bigger rocks make bigger craters. Earth has AIR that burns up most small rocks as shooting stars, and wind, rain and plants slowly wipe old craters away. The Moon has no air and no weather, so its craters stay for billions of years.",
    home: "Fill a pan with flour and sprinkle cocoa on top. Drop marbles from different heights and measure the craters!",
    facts: ["sp21", "sp14", "sp31"],
    mount: mount3d(function (root, api, S) {
      const SZ = [["Pebble", 0.1], ["Boulder", 0.2], ["Mountain-size", 0.36]], SP = [["Slow", 2.6], ["Super fast", 4.2]];
      let size = 1, speed = 0; const made = []; const sizes = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Tap the Moon's surface to send a space rock crashing down."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "The dusty surface of the Moon", target: [0, 0, 0], dist: 11, pitch: 0.3, bg: 0x03050c, hemi: 0.25, sunI: 2.6, turn: 0.6, fit: 1.4 });
      api.track(d.stop);
      const T = d.T; d.sun.position.set(-8, 6, 3);
      farSky(d, S, 600);
      const earth = new T.Mesh(new T.SphereGeometry(0.8, 32, 16), new T.MeshStandardMaterial({ map: S.earthTexture(), roughness: 0.8 })); earth.position.set(4, 4.5, -16); d.scene.add(earth);
      const geo = new T.PlaneGeometry(30, 20, 240, 160); geo.rotateX(-Math.PI / 2);
      const P = geo.attributes.position, base = new Float32Array(P.count); const rr = S.rng(5);
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); base[i] = Math.sin(x * 1.3) * 0.04 + Math.sin(z * 1.7 + 1) * 0.04 + (rr() - 0.5) * 0.02; P.setY(i, base[i]); }
      geo.computeVertexNormals();
      const ground = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xb4b1aa, roughness: 0.95 })); ground.receiveShadow = true; d.scene.add(ground);
      function crater(cx, cz, R) {
        for (let i = 0; i < P.count; i++) {
          const x = P.getX(i), z = P.getZ(i), q = Math.hypot(x - cx, z - cz) / R; if (q > 2.2) continue;
          let dy = 0; if (q < 1) dy = -0.42 * R * (1 - q * q); dy += 0.16 * R * Math.exp(-((q - 1) * (q - 1)) / 0.06);
          P.setY(i, P.getY(i) + dy);
        }
        P.needsUpdate = true; geo.computeVertexNormals();
      }
      // flying rocks and dust
      const rocks = [], N = 300, dpos = new Float32Array(N * 3), dvel = new Float32Array(N * 3), dlife = new Float32Array(N); let dk = 0;
      const dg = new T.BufferGeometry(); dg.setAttribute("position", new T.BufferAttribute(dpos, 3));
      const dust = new T.Points(dg, new T.PointsMaterial({ color: 0xd9d4c8, size: 0.07, transparent: true, opacity: 0.9 })); d.scene.add(dust);
      for (let i = 0; i < N; i++) dpos[i * 3 + 1] = -99;
      function burst(x, z, R) { for (let n = 0; n < 60; n++) { const i = dk++ % N, a = Math.random() * 6.283, s = (0.8 + Math.random() * 2) * R * 4; dpos[i * 3] = x; dpos[i * 3 + 1] = 0.05; dpos[i * 3 + 2] = z; dvel[i * 3] = Math.cos(a) * s; dvel[i * 3 + 1] = 1 + Math.random() * 2.5 * R * 4; dvel[i * 3 + 2] = Math.sin(a) * s; dlife[i] = 1.6; } }
      const done = once(api, "Bigger and faster rocks blast bigger craters. With no air or rain, the Moon's craters last for billions of years!");
      d.onTap([ground], (hit) => {
        if (!hit || rocks.length > 3) return;
        const r = SZ[size][1], m = new T.Mesh(S.lumpy(r, 3 + made.length, 0.4), d.mat(0x6d6a64, { flatShading: true }));
        const p = hit.point; m.position.set(p.x - 3, 7, p.z - 1); m.castShadow = true; d.scene.add(m);
        const tail = S.glow(0xffb02e, r * 6); m.add(tail);
        rocks.push({ m, to: p.clone(), r, v: SP[speed][1], t: 0 }); api.sfx("whoosh");
      });
      d.frame = (dt) => {
        for (let k = rocks.length - 1; k >= 0; k--) {
          const R = rocks[k]; R.t += dt * R.v * 0.5; const from = new T.Vector3(R.to.x - 3, 7, R.to.z - 1);
          R.m.position.lerpVectors(from, R.to, Math.min(1, R.t)); R.m.rotation.x += dt * 4;
          if (R.t >= 1) {
            const Rc = R.r * (R.v > 3 ? 5.5 : 3.4); crater(R.to.x, R.to.z, Rc); burst(R.to.x, R.to.z, R.r); d.scene.remove(R.m); rocks.splice(k, 1); api.sfx("thud");
            made.push(Rc); sizes.add(R.r);
            msg.textContent = `Boom! A ${SZ.find((s) => s[1] === R.r)[0].toLowerCase()} going ${R.v > 3 ? "super fast" : "slowly"} made a crater ${Math.round(Rc / R.r)} times wider than itself.`;
            if (made.length >= 4 && sizes.size >= 2) done();
          }
        }
        for (let i = 0; i < N; i++) { if (dlife[i] <= 0) continue; dlife[i] -= dt; dvel[i * 3 + 1] -= 1.62 * dt; for (let a = 0; a < 3; a++) dpos[i * 3 + a] += dvel[i * 3 + a] * dt; if (dpos[i * 3 + 1] < 0 || dlife[i] <= 0) { dpos[i * 3 + 1] = -99; dlife[i] = 0; } }
        dg.attributes.position.needsUpdate = true; earth.rotation.y += dt * 0.1;
      };
      const w1 = chips(SZ.map((s) => s[0]), size, (i) => { size = i; mark(w1, i); }, { label: "rock size" });
      const w2 = chips(SP.map((s) => s[0]), speed, (i) => { speed = i; mark(w2, i); }, { label: "rock speed" });
      ctl.append(el("b", {}, "Space rock size"), w1, el("b", {}, "How fast?"), w2);
      d.start();
    }),
  });

  // ------------------------------------------------------------- Rocket Launch
  add({
    id: "rocket", world: "space", icon: "🚀", title: "Rocket Launch",
    std: "NGSS 3-PS2-1 · forces and motion",
    wonder: "A rocket is as tall as a building and heavier than a herd of elephants, yet it climbs all the way to space. There's nothing to push against up there. So how does it move?",
    predict: { q: "How does a rocket push itself up?", options: ["It pushes hot gas down hard, and the gas pushes it up", "Wings catch the wind", "Giant springs throw it"], answer: 0 },
    explain: "A rocket burns fuel and blasts hot gas DOWN out of its engines very fast. Pushing the gas down pushes the rocket UP: every push has an equal push back, like when you let go of a blown-up balloon. GRAVITY pulls the rocket back down the whole time, so it needs lots of fuel. Space starts about 100 kilometers up. But reaching space isn't enough to stay there: to go into ORBIT, a rocket must also zoom sideways super fast, so it keeps falling around Earth instead of back onto it.",
    home: "Blow up a balloon, tape a straw to it, thread a string through the straw and let go. Which way does the air go, and which way does the balloon go?",
    facts: ["fo1", "fo18", "sp32", "sp37"],
    mount: mount3d(function (root, api, S) {
      const F = [["Small tank", 2], ["Medium tank", 3.2], ["Huge tank", 5]];
      let fuel = 0, y = 0, vy = 0, x = 0, vx = 0, t = 0, state = "pad", chute = false, oR = 0, oT = 0; const tried = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Pick how much fuel, then launch!"));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A rocket on its launch pad", target: [0, 2, 0], dist: 12, pitch: 0.12, bg: 0x8fd0ff, turn: 0.5 });
      api.track(d.stop);
      const T = d.T; d.camera.far = 3000; d.camera.updateProjectionMatrix();
      const ER = 800, earth = new T.Mesh(new T.SphereGeometry(ER, 96, 48), new T.MeshStandardMaterial({ map: S.earthTexture(), roughness: 0.9 })); earth.position.y = -ER; earth.rotation.z = 0.3; d.scene.add(earth);
      const pad = d.group(); d.put(pad, d.box(4, 0.3, 4, 0x9aa0aa), 0, 0.15, 0); d.put(pad, d.box(0.3, 5.5, 0.3, 0xe2392d), 1.5, 2.75, 0);
      const sky = farSky(d, S, 900); sky.material.transparent = true; sky.material.opacity = 0;
      const clouds = [];
      for (let i = 0; i < 6; i++) { const c = d.group(); for (let k = 0; k < 3; k++) d.put(c, d.sph(1.2 - k * 0.25, 0xffffff, { roughness: 1 }), k * 1.2 - 1.2, (k % 2) * 0.4, 0); c.position.set((i % 2 ? 1 : -1) * (5 + i * 1.5), 8 + i * 4, -4 - i); clouds.push(c); }
      const rk = d.group();
      d.put(rk, d.cyl(0.45, 0.5, 3.4, 0xf4f1ea), 0, 2.0, 0); d.put(rk, d.cone(0.45, 1.1, 0xe2392d), 0, 4.25, 0);
      d.put(rk, d.cyl(0.18, 0.18, 0.06, 0x2a7de1), 0, 3.1, 0.45).rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) { const f = d.put(rk, d.box(0.08, 0.9, 0.6, 0xe2392d), Math.cos(i * 2.094) * 0.55, 0.75, Math.sin(i * 2.094) * 0.55); f.rotation.y = -i * 2.094; }
      d.put(rk, d.cone(0.42, 0.5, 0x3b3f4a), 0, 0.1, 0).rotation.x = Math.PI;
      const can = d.group(rk); can.position.y = 5.2; can.visible = false;
      d.put(can, new T.Mesh(new T.SphereGeometry(1.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), d.mat(0xff7a59, { side: T.DoubleSide })), 0, 0.6, 0);
      const flame = new T.Mesh(new T.ConeGeometry(0.38, 1.8, 16), new T.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.9 })); flame.rotation.x = Math.PI; flame.position.y = -0.9; rk.add(flame); flame.visible = false;
      const N = 260, pp = new Float32Array(N * 3), pv = new Float32Array(N * 3), pl = new Float32Array(N); let pk = 0;
      for (let i = 0; i < N; i++) pp[i * 3 + 1] = -999;
      const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pp, 3));
      d.scene.add(new T.Points(pg, new T.PointsMaterial({ color: 0xffe2b0, size: 0.45, transparent: true, opacity: 0.55, depthWrite: false })));
      const aTag = d.tag(rk, "", 5.4, "you"); aTag.hidden = true;
      const fTag = d.tag(flame, "Gas pushed down ↓  Rocket pushed up ↑", -1.2, "dark"); fTag.hidden = true;
      const skyA = new T.Color(0x8fd0ff), skyB = new T.Color(0x03050e);
      const done = once(api, "Pushing gas down sends the rocket up. With enough fuel it goes fast enough sideways to stay in orbit!");
      function reset() { oR = 0; oT = 0; y = 0; vy = 0; x = 0; vx = 0; t = 0; state = "pad"; chute = false; rk.rotation.z = 0; can.visible = false; flame.visible = false; aTag.hidden = true; fTag.hidden = true; }
      function launch() { if (state !== "pad" && state !== "landed" && state !== "orbit") return; reset(); state = "burn"; tried.add(fuel); api.sfx("whoosh"); msg.textContent = "3, 2, 1... liftoff!"; fTag.hidden = false; }
      d.frame = (dt) => {
        const g = 5, acc = 11;
        if (state === "burn") {
          t += dt; vy += (acc - g) * dt;
          if (fuel === 2 && y > 85) { vx += acc * 1.2 * dt; rk.rotation.z = Math.max(-1.3, rk.rotation.z - dt * 0.6); }
          if (t > F[fuel][1]) {
            if (fuel === 2) { state = "orbit"; msg.textContent = "In orbit! It's zooming sideways so fast that it keeps falling around Earth instead of onto it."; api.sfx("win"); done(); }
            else { state = "coast"; msg.textContent = "Out of fuel! Gravity is pulling it back..."; }
            fTag.hidden = true;
          }
          for (let n = 0; n < 4; n++) { const i = pk++ % N; pp[i * 3] = x + (Math.random() - 0.5) * 0.5; pp[i * 3 + 1] = y - 0.4; pp[i * 3 + 2] = (Math.random() - 0.5) * 0.5; pv[i * 3] = (Math.random() - 0.5) * 3; pv[i * 3 + 1] = -12 - Math.random() * 6 + vy; pv[i * 3 + 2] = (Math.random() - 0.5) * 3; pl[i] = 1.2; }
        } else if (state === "coast") {
          vy -= g * dt; if (vy < 0 && !chute && y < 60) { chute = true; can.visible = true; }
          if (chute) vy = Math.max(vy, -9);
          if (y <= 0 && vy < 0) { y = 0; vy = 0; state = "landed"; api.sfx("thud"); msg.textContent = fuel === 0 ? "Not enough fuel to reach space. Try a bigger tank!" : "It reached space (above 100 km) but fell back down. To stay up you must also go sideways super fast!"; if (tried.size >= 2 && tried.has(2)) done(); }
        }
        if (state === "orbit") { if (!oR) { oR = ER + y; oT = Math.asin(x / oR); } oT += 30 / oR * dt; x = oR * Math.sin(oT); y = oR * Math.cos(oT) - ER; rk.rotation.z = -Math.PI / 2 - oT; }
        else { y += vy * dt; x += vx * dt; }
        rk.position.set(x, y + 0.35, 0);
        flame.visible = state === "burn" || state === "orbit"; flame.scale.y = 0.8 + Math.random() * 0.4;
        for (let i = 0; i < N; i++) { if (pl[i] <= 0) continue; pl[i] -= dt; for (let a = 0; a < 3; a++) pp[i * 3 + a] += pv[i * 3 + a] * dt; if (pl[i] <= 0) pp[i * 3 + 1] = -999; }
        pg.attributes.position.needsUpdate = true;
        const h = Math.max(0, Math.min(1, y / 110));
        d.scene.background.copy(skyA).lerp(skyB, h); sky.material.opacity = Math.max(0, (y - 40) / 60);
        if (state !== "pad") { aTag.hidden = false; aTag.textContent = state === "orbit" ? "In orbit 🛰️" : `${Math.round(y)} km up${y > 100 ? " · in space!" : ""}`; }
        const a = d.w() / d.h(), base = 12 * Math.max(1, 1.5 / a);
        d.look([x, y + 2, 0], base + Math.min(y, 160) * 0.9);
      };
      const wrap = chips(F.map((f) => f[0]), 0, (i) => { fuel = i; mark(wrap, i); if (state === "landed" || state === "orbit") { reset(); msg.textContent = "Back on the pad. Launch again!"; } }, { label: "fuel" });
      ctl.append(el("b", {}, "⛽ Fuel"), wrap, btn("tang", "🚀 Launch!", launch));
      d.start();
    }),
  });

  // ------------------------------------------------------------- Eclipse Lineup
  add({
    id: "eclipse", world: "space", icon: "🌑", title: "Eclipse Lineup",
    std: "Space: Sun, Earth and Moon",
    wonder: "Sometimes, in the middle of the day, the sky goes dark, birds go quiet and stars come out for a few minutes. Other nights, the full Moon slowly turns a deep red. What's going on?",
    predict: { q: "What blocks the Sun during a solar eclipse?", options: ["The Moon", "A cloud", "Another planet"], answer: 0 },
    explain: "An ECLIPSE happens when the Sun, Earth and Moon line up. In a SOLAR ECLIPSE, the Moon passes between the Sun and Earth and its shadow falls on Earth, so the Sun is covered for a few minutes. The Moon is 400 times smaller than the Sun but also about 400 times closer, so it can just cover it! In a LUNAR ECLIPSE, Earth is between the Sun and the Moon, so Earth's shadow falls on the Moon. Sunlight bending through Earth's air turns the Moon red. Never look straight at the Sun, even during an eclipse!",
    home: "In a dark room, use a lamp as the Sun, your head as Earth and a ball on a stick as the Moon. Can you make both kinds of eclipse?",
    facts: ["sp17", "sp18", "sp15"],
    mount: mount3d(function (root, api, S) {
      const ctl = el("div", { cls: "lab-ctl" });
      const st = scene(root, ctl, `${hint("Move the Moon around Earth. Line them up with the Sun!")}<div class="ecl"><svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="14" class="ecl-sky"/><circle cx="60" cy="60" r="26" class="ecl-sun"/><circle cx="60" cy="60" r="27" class="ecl-moon"/></svg><span>What people on Earth see</span></div>`);
      const msg = st.querySelector(".msg"), svgSky = st.querySelector(".ecl-sky"), svgSun = st.querySelector(".ecl-sun"), svgMoon = st.querySelector(".ecl-moon");
      const d = S.stage(st.querySelector(".gl-box"), { label: "The Sun, Earth and the Moon", target: [-6, 0, 0], dist: 24, pitch: 0.5, bg: 0x070b1c, hemi: 0.06, sunI: 3, turn: 0.7, shadow: 5 });
      api.track(d.stop);
      const T = d.T;
      farSky(d, S, 700);
      const sun = makeSun(d, S, 2.4); sun.position.set(-15, 0, 0); d.scene.add(sun); d.tag(sun.children[0], "Sun", 2.8, "big");
      d.sun.position.set(-15, 0, 0); d.sun.target.position.set(0, 0, 0); d.sun.shadow.camera.near = 5; d.sun.shadow.camera.far = 30; d.sun.shadow.mapSize.set(2048, 2048);
      const earth = new T.Mesh(new T.SphereGeometry(1.3, 48, 24), new T.MeshStandardMaterial({ map: S.earthTexture(), roughness: 0.85 })); earth.castShadow = earth.receiveShadow = true; d.scene.add(earth);
      d.tag(earth, "Earth", 1.6);
      const moonMat = new T.MeshStandardMaterial({ map: S.moonTexture(), roughness: 0.95 });
      const moon = new T.Mesh(new T.SphereGeometry(0.42, 32, 16), moonMat); moon.castShadow = moon.receiveShadow = true; d.scene.add(moon);
      d.tag(moon, "Moon", 0.65);
      const orbit = new T.Mesh(new T.TorusGeometry(3.4, 0.012, 4, 128), new T.MeshBasicMaterial({ color: 0x3a4a72 })); orbit.rotation.x = Math.PI / 2; d.scene.add(orbit);
      // the dark cone of each shadow, drawn faintly so kids can see where it goes
      const cone = (len, r) => { const m = new T.Mesh(new T.ConeGeometry(r, len, 24, 1, true), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false })); m.rotation.z = -Math.PI / 2; return m; };
      const eShadow = cone(6, 1.3); eShadow.position.set(3, 0, 0); d.scene.add(eShadow);
      const mShadow = cone(3.2, 0.42); d.scene.add(mShadow);
      let a = 90; const seen = new Set(); const red = new T.Color(0x9b3a22), white = new T.Color(0xffffff);
      const done = once(api, "Solar eclipse: the Moon blocks the Sun. Lunar eclipse: Earth's shadow covers the Moon. It's all about lining up!");
      function place() {
        const r = a * Math.PI / 180; moon.position.set(Math.cos(r) * 3.4, 0, -Math.sin(r) * 3.4);
        mShadow.position.set(moon.position.x + 1.6, 0, moon.position.z);
        const sd = ((a - 180 + 540) % 360) - 180, ld = ((a + 540) % 360) - 180, solar = Math.abs(sd), lunar = Math.abs(ld);
        const day = solar < 90;
        svgSun.style.display = day ? "" : "none";
        svgSky.style.fill = day ? (solar < 3 ? "#0b1230" : solar < 12 ? "#4f86b8" : "#8fd0ff") : "#0b1230";
        svgMoon.setAttribute("cx", String(day ? 60 + sd * 2.2 : 60));
        svgMoon.setAttribute("r", day ? "27" : "24");
        const lk = Math.max(0, 1 - lunar / 8); moonMat.color.copy(white).lerp(red, lk);
        svgMoon.style.fill = day ? "#0d1020" : "#" + new T.Color(0xf3efe4).lerp(red, lk).getHexString();
        if (solar < 3) { msg.textContent = "Solar eclipse! The Moon is between the Sun and Earth. Its shadow turns day into night."; if (!seen.has("s")) api.sfx("good"); seen.add("s"); }
        else if (lunar < 3) { msg.textContent = "Lunar eclipse! Earth is between the Sun and the Moon. Earth's shadow turns the Moon red."; if (!seen.has("l")) api.sfx("good"); seen.add("l"); }
        else msg.textContent = solar < 25 || lunar < 25 ? "Almost lined up..." : day ? "Daytime: the Moon is on the Sun's side. Keep moving it." : "Night: we see the lit-up Moon. Keep moving it.";
        if (seen.size === 2) done();
        d.draw();
      }
      d.frame = (dt) => { earth.rotation.y += dt * 0.2; };
      const sl = slider("🌙 Move the Moon around Earth", 0, 359, 90, "Moon position", (v) => { a = v; place(); });
      ctl.append(sl.l, el("p", { cls: "lab-hint" }, "Tip: when the sky picture shows the Moon, it's the full Moon you see at night."));
      place(); d.start();
    }),
  });

  // ------------------------------------------------------------- Comet Chaser
  add({
    id: "comet", world: "space", icon: "☄️", title: "Comet Chaser",
    std: "Space: comets and the Sun",
    wonder: "Every so often a comet appears in the night sky with a long glowing tail stretched out behind it like a ghostly streamer. Is the tail just dust trailing behind as it flies?",
    predict: { q: "Which way does a comet's tail point?", options: ["Away from the Sun", "Always behind the comet", "Straight down"], answer: 0 },
    explain: "A COMET is a dirty snowball of ice, dust and rock, a few kilometers wide, that ORBITS the Sun on a long stretched-out path. Far from the Sun it's frozen and has no tail. As it swoops close, the Sun's heat turns ice into gas and a glowing cloud and TAIL grow. Light and a wind of tiny bits streaming out from the Sun push the tail, so it always points AWAY from the Sun, even when the comet is heading back out!",
    home: "Stand by a fan with a ribbon. Walk around the fan: which way does the ribbon always point?",
    facts: ["sp20", "sp21", "sp34"],
    mount: mount3d(function (root, api, S) {
      let M = 0, play = true; const seen = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Watch the comet swing around the Sun. Where does its tail point?"));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A comet orbiting the Sun", target: [-4, 0, 0], dist: 22, pitch: 0.85, bg: 0x060a1a, hemi: 0.05, sunI: 0, turn: 0.6 });
      api.track(d.stop);
      const T = d.T;
      farSky(d, S, 800);
      const sun = makeSun(d, S, 1.1); d.scene.add(sun); d.scene.add(new T.PointLight(0xfff1d6, 120, 0, 1.4), new T.AmbientLight(0x8090c0, 0.25));
      const eo = new T.Mesh(new T.TorusGeometry(3, 0.012, 4, 128), new T.MeshBasicMaterial({ color: 0x2a3a66 })); eo.rotation.x = Math.PI / 2; d.scene.add(eo);
      const earth = new T.Mesh(new T.SphereGeometry(0.25, 24, 12), new T.MeshStandardMaterial({ map: S.earthTexture(), roughness: 0.8 })); d.scene.add(earth); d.tag(earth, "Earth", 0.35, "num").style.color = "#cfd8ff";
      const A = 9, E = 0.82, B = A * Math.sqrt(1 - E * E);
      const path = []; for (let i = 0; i <= 160; i++) { const t = i / 160 * 6.283; path.push(new T.Vector3(A * Math.cos(t) - A * E, 0, B * Math.sin(t))); }
      const pathM = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path, true), 200, 0.015, 4, true), new T.MeshBasicMaterial({ color: 0x3a4a72 })); d.scene.add(pathM);
      const nucleus = new T.Mesh(S.lumpy(0.16, 9, 0.5), d.mat(0x5d5a55, { flatShading: true })); d.scene.add(nucleus);
      const coma = S.glow(0xbfe3ff, 1); nucleus.add(coma);
      const cTag = d.tag(nucleus, "Comet", 0.4, "dark");
      const N = 900, pp = new Float32Array(N * 3), pv = new Float32Array(N * 3), pl = new Float32Array(N); let pk = 0;
      for (let i = 0; i < N; i++) pp[i * 3 + 1] = -999;
      const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pp, 3));
      d.scene.add(new T.Points(pg, new T.PointsMaterial({ color: 0x9fd2ff, size: 0.12, transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false })));
      function pos(m) { let Ec = m; for (let k = 0; k < 8; k++) Ec = m + E * Math.sin(Ec); return new T.Vector3(A * (Math.cos(Ec) - E), 0, B * Math.sin(Ec)); }
      const done = once(api, "Near the Sun the comet's ice turns to gas and the tail grows long. The tail always points away from the Sun!");
      let acc = 0;
      d.frame = (dt, t) => {
        if (play && !d.reduced) M = (M + dt * 0.32) % 6.283;
        const p = pos(M), r = p.length(); nucleus.position.copy(p); nucleus.rotation.y += dt;
        const strength = Math.min(1, 6 / (r * r)); coma.scale.setScalar(0.4 + strength * 2.6);
        acc += dt * (strength * 500); const out = p.clone().normalize();
        while (acc >= 1) { acc -= 1; const i = pk++ % N; pp[i * 3] = p.x; pp[i * 3 + 1] = (Math.random() - 0.5) * 0.08; pp[i * 3 + 2] = p.z; const s = 2.5 + Math.random() * 2.5; pv[i * 3] = out.x * s + (Math.random() - 0.5) * 0.4; pv[i * 3 + 1] = (Math.random() - 0.5) * 0.2; pv[i * 3 + 2] = out.z * s + (Math.random() - 0.5) * 0.4; pl[i] = 0.5 + strength * 1.1; }
        for (let i = 0; i < N; i++) { if (pl[i] <= 0) continue; pl[i] -= dt; for (let a = 0; a < 3; a++) pp[i * 3 + a] += pv[i * 3 + a] * dt; if (pl[i] <= 0) pp[i * 3 + 1] = -999; }
        pg.attributes.position.needsUpdate = true;
        earth.position.set(Math.cos(t * 0.3) * 3, 0, -Math.sin(t * 0.3) * 3);
        if (r < 2.4) { seen.add("near"); cTag.textContent = "Close to the Sun: long tail!"; }
        else if (r > 13) { seen.add("far"); cTag.textContent = "Far away: frozen, no tail"; }
        else cTag.textContent = "Comet";
        if (seen.size === 2) { msg.textContent = "See? The tail grows near the Sun and always points away from it, even when the comet is leaving!"; done(); }
      };
      const pb = btn("grape", "⏸ Pause", () => { play = !play; pb.innerHTML = play ? "⏸ Pause" : "▶️ Play"; });
      const sl = slider("☄️ Or move the comet yourself", 0, 359, 0, "Comet position", (v) => { play = false; pb.innerHTML = "▶️ Play"; M = v * Math.PI / 180; });
      ctl.append(pb, sl.l);
      d.start();
    }),
  });

  // ------------------------------------------------------------- Mars Rover
  add({
    id: "rover", world: "space", icon: "🤖", title: "Mars Rover",
    std: "Space: exploring Mars",
    wonder: "Robots the size of a car are driving around on Mars right now, sending photos back to Earth. Nobody is inside. What are they looking for?",
    predict: { q: "Why is Mars red?", options: ["Its dust has rust in it", "It is very hot", "It is covered in red plants"], answer: 0 },
    explain: "MARS is the fourth planet from the Sun, the RED PLANET. Its dust is full of iron that has rusted, like an old bike left in the rain. Mars is colder than Earth and has very thin air. ROVERS are robot explorers that scientists drive from Earth. They look for signs of WATER, because round pebbles and dried riverbeds show that Mars once had rivers and lakes. Rovers also found ice hidden under the ground. Where there was water, there might once have been tiny living things!",
    home: "Leave a steel wool pad (with a grown-up) in a dish of salty water for a few days. Watch it turn rusty red like Mars dust.",
    facts: ["sp9", "sp35", "sp36"],
    mount: mount3d(function (root, api, S) {
      const SITES = [
        [6, -4, "Red dust", "Rusty iron in the dust is what makes Mars red!"],
        [-7, -6, "Round pebbles", "Smooth round pebbles get rolled in rivers. Mars once had flowing water!"],
        [-5, 6, "Hidden ice", "The rover scraped the ground and found ice underneath!"],
        [7, 7, "Dark volcano rock", "Lava rock: Mars has the biggest volcano in the solar system, Olympus Mons."],
      ];
      const got = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Drive the rover to the glowing spots and take samples."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "A rover on the red surface of Mars", target: [0, 0.5, 0], dist: 10, pitch: 0.5, bg: 0xe2a77f, turn: 0.9, shadow: 8 });
      api.track(d.stop);
      const T = d.T; d.sun.color.setHex(0xffe2c4); d.hemi.color.setHex(0xffd9bf); d.hemi.groundColor.setHex(0x7a3a1e);
      const h = (x, z) => Math.sin(x * 0.35) * 0.5 + Math.cos(z * 0.3 + 1) * 0.5 + Math.sin((x + z) * 0.8) * 0.12 + (Math.hypot(x + 12, z - 12) < 6 ? (6 - Math.hypot(x + 12, z - 12)) * 0.6 : 0);
      const geo = new T.PlaneGeometry(36, 36, 90, 90); geo.rotateX(-Math.PI / 2);
      const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, h(P.getX(i), P.getZ(i)));
      geo.computeVertexNormals();
      const ground = new T.Mesh(geo, d.mat(0xc1623f, { roughness: 1, flatShading: true })); ground.receiveShadow = true; d.scene.add(ground);
      const rr = S.rng(11);
      for (let i = 0; i < 40; i++) { const x = (rr() - 0.5) * 32, z = (rr() - 0.5) * 32; if (Math.hypot(x, z) < 3) continue; const s = 0.1 + rr() * 0.4; d.put(null, d.mesh(S.lumpy(s, i + 1, 0.5), 0x8a3f24, { flatShading: true }), x, h(x, z) + s * 0.4, z); }
      const markers = SITES.map(([x, z, nm]) => { const m = new T.Mesh(new T.TorusGeometry(0.9, 0.08, 8, 32), new T.MeshBasicMaterial({ color: 0x7fe3ff })); m.rotation.x = -Math.PI / 2; m.position.set(x, h(x, z) + 0.08, z); d.scene.add(m); const t = d.tag(m, "🔬 " + nm, 0.5); return { m, t }; });
      const rv = d.group();
      d.put(rv, d.box(1.3, 0.35, 0.9, 0xe8e2d4), 0, 0.65, 0); d.put(rv, d.box(1.5, 0.05, 1.1, 0x1d2a5a, { metalness: 0.4, roughness: 0.3 }), -0.1, 0.86, 0);
      d.put(rv, d.cyl(0.04, 0.04, 0.8, 0xbfbfbf), 0.45, 1.2, 0.25); d.put(rv, d.box(0.25, 0.18, 0.18, 0xe8e2d4), 0.45, 1.65, 0.25);
      const eye = d.put(rv, d.sph(0.05, 0x2a7de1, { emissive: 0x2a7de1 }), 0.58, 1.66, 0.25);
      const wheels = [];
      for (const x of [-0.5, 0, 0.5]) for (const z of [-0.55, 0.55]) { const w = d.cyl(0.2, 0.2, 0.16, 0x3b3f4a, null, 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); rv.add(w); wheels.push(w); }
      const arm = d.group(rv); arm.position.set(0.7, 0.6, -0.2); const drill = d.put(arm, d.cyl(0.04, 0.01, 0.5, 0x9aa0aa), 0.15, -0.2, 0); drill.rotation.z = 0.5;
      let px = 0, pz = 0, yaw = 0, drilling = 0; const keys = { f: 0, b: 0, l: 0, r: 0 };
      const done = once(api, "Rust makes Mars red, and pebbles and ice show Mars once had water. Rovers are our robot scientists on Mars!");
      function near() { return SITES.findIndex(([x, z], i) => !got.has(i) && Math.hypot(px - x, pz - z) < 1.6); }
      d.frame = (dt, t) => {
        const sp = (keys.f - keys.b) * 2.6; yaw += (keys.l - keys.r) * 1.7 * dt;
        px = Math.max(-16, Math.min(16, px + Math.cos(yaw) * sp * dt)); pz = Math.max(-16, Math.min(16, pz - Math.sin(yaw) * sp * dt));
        rv.position.set(px, h(px, pz), pz); rv.rotation.y = yaw;
        const ahead = h(px + Math.cos(yaw) * 0.6, pz - Math.sin(yaw) * 0.6), behind = h(px - Math.cos(yaw) * 0.6, pz + Math.sin(yaw) * 0.6); rv.rotation.z = Math.atan2(ahead - behind, 1.2);
        wheels.forEach((w) => (w.rotation.y += sp * dt * 3));
        markers.forEach((m, i) => { m.m.visible = !got.has(i); m.t.hidden = got.has(i); m.m.scale.setScalar(1 + Math.sin(t * 3) * 0.08); });
        if (drilling > 0) { drilling -= dt; drill.position.y = -0.2 - Math.abs(Math.sin(t * 20)) * 0.1; }
        eye.material.emissiveIntensity = 0.5 + Math.sin(t * 4) * 0.5;
        const n = near(); dBtn.disabled = n < 0; dBtn.classList.toggle("glow", n >= 0);
        d.look([px, h(px, pz) + 0.5, pz], 0);
      };
      const pad = el("div", { cls: "pad" });
      [["l", "⬅️", "Turn left"], ["f", "⬆️", "Drive forward"], ["r", "➡️", "Turn right"], ["b", "⬇️", "Back up"]].forEach(([k, ic, lab]) => {
        const b = el("button", { cls: "btn sky pad-" + k, type: "button", "aria-label": lab }, ic);
        const on = (e) => { e.preventDefault(); keys[k] = 1; }, off = () => { keys[k] = 0; };
        b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, off));
        pad.append(b);
      });
      const onKey = (e, v) => { const m = { ArrowUp: "f", ArrowDown: "b", ArrowLeft: "l", ArrowRight: "r" }[e.key]; if (m && st.isConnected) { keys[m] = v; e.preventDefault(); } };
      const kd = (e) => onKey(e, 1), ku = (e) => onKey(e, 0);
      window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); api.track(() => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); });
      const dBtn = btn("tang", "🔬 Take a sample", () => {
        const n = near(); if (n < 0) return; got.add(n); drilling = 1; api.sfx("good");
        msg.textContent = `${SITES[n][2]}: ${SITES[n][3]} (${got.size} of 4)`;
        if (got.size >= 3) done();
      });
      ctl.append(pad, dBtn, el("p", { cls: "lab-hint" }, "Hold the arrows to drive. Keyboard arrows work too."));
      d.start();
    }),
  });

  // ------------------------------------------------------------- Orbit Launcher
  add({
    id: "orbit", world: "space", icon: "🛰️", title: "Orbit Launcher",
    std: "NGSS 5-PS2-1 · gravity and orbits",
    wonder: "The Space Station is a giant lab full of astronauts, flying high above Earth. Gravity pulls on everything near Earth. So why doesn't the Space Station fall down?",
    predict: { q: "What keeps a satellite up in orbit?", options: ["It moves sideways so fast it keeps falling around Earth", "There is no gravity in space", "Its engines push it up all the time"], answer: 0 },
    explain: "Throw a ball sideways and gravity curves it down to the ground. Throw it faster and it lands farther away. Now imagine a super-strong cannon on a giant mountain: fire fast enough and the ground curves away beneath the ball as fast as it falls. It never lands! That's an ORBIT: falling around Earth forever. The Space Station and SATELLITES are falling all the time, but moving sideways about 8 kilometers every second. Go even faster and you escape Earth's gravity and fly off into space.",
    home: "Swing a ball in a sock around you on its tail. Your pull is like gravity. What happens if you let go?",
    facts: ["sp28", "fo2", "sp37"],
    mount: mount3d(function (root, api, S) {
      const V = [["Slow", 1.6], ["Faster", 2.7], ["Orbit speed", 3.34], ["Too fast!", 5.0]];
      let vi = 2, ball = null, orbited = false; const tried = new Set();
      const ctl = el("div", { cls: "lab-ctl" }), st = scene(root, ctl, hint("Pick a speed and fire the cannon from the mountain top."));
      const msg = st.querySelector(".msg");
      const d = S.stage(st.querySelector(".gl-box"), { label: "Earth with a tall mountain and a cannon", target: [0, 0.4, 0], dist: 15, pitch: 0.05, bg: 0x060a1a, hemi: 0.4, sunI: 2.2, turn: 0.4 });
      api.track(d.stop);
      const T = d.T;
      farSky(d, S, 800);
      const earth = new T.Mesh(new T.SphereGeometry(3, 64, 32), new T.MeshStandardMaterial({ map: S.earthTexture(), roughness: 0.85 })); earth.rotation.x = 0.4; d.scene.add(earth);
      const atm = S.glow(0x6fb6ff, 9); atm.material.opacity = 0.5; d.scene.add(atm);
      const mtn = d.put(null, d.cone(0.35, 0.7, 0x8c8a84, { flatShading: true }, 6), 0, 3.25, 0);
      d.put(null, d.cone(0.12, 0.2, 0xffffff, null, 6), 0, 3.52, 0);
      const cannon = d.put(null, d.cyl(0.05, 0.06, 0.3, 0x3b3f4a), 0.08, 3.62, 0); cannon.rotation.z = -Math.PI / 2;
      const R0 = 3.62, GM = 3.34 * 3.34 * R0;
      const dots = new T.InstancedMesh(new T.SphereGeometry(0.035, 6, 4), new T.MeshBasicMaterial({ color: 0xffd34d }), 600); dots.count = 0; d.scene.add(dots);
      const o = new T.Object3D(); let trailT = 0;
      const done = once(api, "Fast enough sideways, and the ball falls around Earth forever. That's an orbit, just like the Space Station!");
      function fire() {
        if (ball) { d.scene.remove(ball.m); }
        const m = d.sph(0.09, 0xe2392d); d.scene.add(m);
        ball = { m, x: 0.15, y: R0, vx: V[vi][1], vy: 0, ang: 0, last: Math.PI / 2, landed: false };
        dots.count = 0; tried.add(vi); api.sfx("thud"); msg.textContent = "Boom!";
      }
      d.frame = (dt) => {
        void mtn;
        if (!ball || ball.landed) return;
        const steps = 8, h = Math.min(dt, 0.05) / steps;
        for (let s = 0; s < steps; s++) {
          const r = Math.hypot(ball.x, ball.y), a = -GM / (r * r * r);
          ball.vx += a * ball.x * h; ball.vy += a * ball.y * h; ball.x += ball.vx * h; ball.y += ball.vy * h;
          const ang = Math.atan2(ball.y, ball.x); let da = ball.last - ang; if (da < -Math.PI) da += 6.283; if (da > Math.PI) da -= 6.283; ball.ang += da; ball.last = ang;
          if (r < 3.05) { ball.landed = true; api.sfx("thud"); msg.textContent = vi === 0 ? "It curved down and landed close by. Gravity pulled it down." : "It went much farther, but gravity still pulled it down to the ground."; break; }
          if (r > 16) { ball.landed = true; msg.textContent = "Whoosh! So fast it escaped Earth's gravity and flew off into space."; break; }
        }
        ball.m.position.set(ball.x, ball.y, 0);
        trailT += dt; if (trailT > 0.05 && dots.count < 600) { trailT = 0; o.position.set(ball.x, ball.y, 0); o.updateMatrix(); dots.setMatrixAt(dots.count, o.matrix); dots.count++; dots.instanceMatrix.needsUpdate = true; }
        if (vi === 2 && ball.ang > 6.283 && !ball.orbit) { ball.orbit = true; orbited = true; msg.textContent = "It came all the way around! It's in orbit, falling around Earth forever."; api.sfx("win"); if (tried.size >= 2) done(); else api.coach("Now try a slower speed to compare."); }
        if (ball.landed && orbited && tried.size >= 2) done();
        earth.rotation.y += dt * 0.05;
      };
      const wrap = chips(V.map((v) => v[0]), vi, (i) => { vi = i; mark(wrap, i); }, { label: "speed" });
      ctl.append(el("b", {}, "Cannon speed"), wrap, btn("tang", "💥 Fire!", fire));
      d.start();
    }),
  });

  // ------------------------------------------------------------- Telescope Lookout
  add({
    id: "telescope", world: "space", icon: "🔭", title: "Telescope Lookout",
    std: "Space: tools that help us see",
    wonder: "Over 400 years ago, Galileo pointed a small telescope at the sky and saw things no person had ever seen. What could he spot that our eyes alone can't?",
    predict: { q: "What does a telescope do?", options: ["Makes faraway things look bigger and brighter", "Makes things closer to us", "Lets us hear space"], answer: 0 },
    explain: "A TELESCOPE gathers lots of light with big lenses or mirrors and makes faraway things look bigger and brighter. With one, the Moon shows CRATERS and dark flat plains of old lava. Jupiter shows four moons in a line, first seen by GALILEO in 1610. Saturn shows its rings. A faint smudge turns out to be a GALAXY, a giant city of billions of stars like our own Milky Way. But even a big telescope shows a star as just a dot, because stars are so far away.",
    home: "Look at the Moon with binoculars resting on a fence or a car roof. Can you find a crater?",
    facts: ["sp22", "th15", "sp24", "sp10"],
    mount: mount3d(function (root, api, S) {
      const ctl = el("div", { cls: "lab-ctl" });
      const st = scene(root, ctl, hint("Pick something in the sky, then look through the telescope."));
      const msg = st.querySelector(".msg"), box = st.querySelector(".gl-box");
      const eyepiece = el("div", { cls: "eyepiece" }); box.append(eyepiece);
      const d = S.stage(box, { label: "A backyard telescope under the night sky", target: [0, 3, -6], dist: 11, pitch: 0.12, bg: 0x070b1f, hemi: 0.35, sunI: 0.4, turn: 0.5 });
      api.track(d.stop);
      const T = d.T;
      farSky(d, S, 1200);
      d.ground(30, 20, 0x1c2a1f);
      const scope = d.group(); scope.position.set(0, 0, 2);
      [-1, 0, 1].forEach((k) => { const l = d.put(scope, d.cyl(0.04, 0.04, 1.6, 0x2b2f38), k * 0.3, 0.75, k === 0 ? -0.3 : 0.2); l.rotation.z = k * 0.2; });
      const head = d.group(scope); head.position.y = 1.55; head.rotation.order = "YXZ";
      const tube = d.put(head, d.cyl(0.18, 0.22, 1.8, 0xf4f1ea), 0, 0, 0); tube.rotation.x = Math.PI / 2;
      d.put(head, d.cyl(0.2, 0.2, 0.06, 0x2b3a8f), 0, 0, -0.9).rotation.x = Math.PI / 2;
      const O = [];
      const sky = (x, y, z) => new T.Vector3(x, y, z);
      const moon = new T.Mesh(new T.SphereGeometry(1.2, 48, 24), new T.MeshStandardMaterial({ map: S.moonTexture(), roughness: 0.95, emissive: 0x333333 })); moon.position.copy(sky(-9, 8, -24)); d.scene.add(moon);
      O.push(["The Moon", moon, 4.5, "Craters everywhere, and dark flat plains where lava once spread out."]);
      const jup = d.group(); jup.position.copy(sky(3, 11, -30));
      jup.add(new T.Mesh(new T.SphereGeometry(0.5, 32, 16), new T.MeshStandardMaterial({ color: 0xd9a877, emissive: 0x4a3018 })));
      [-1.6, -1.0, 0.9, 1.9].forEach((x) => { const m = new T.Mesh(new T.SphereGeometry(0.06, 10, 6), new T.MeshBasicMaterial({ color: 0xffffff })); m.position.x = x; jup.add(m); });
      d.scene.add(jup); O.push(["Jupiter", jup, 3.4, "Jupiter and four little moons in a row. Galileo spotted them in 1610!"]);
      const sat = d.group(); sat.position.copy(sky(10, 7, -26));
      sat.add(new T.Mesh(new T.SphereGeometry(0.4, 32, 16), new T.MeshStandardMaterial({ color: 0xe8d39a, emissive: 0x4a3f20 })));
      const ring = new T.Mesh(new T.TorusGeometry(0.72, 0.16, 2, 64), new T.MeshStandardMaterial({ color: 0xd9c690, emissive: 0x3a3220 })); ring.scale.z = 0.05; ring.rotation.x = Math.PI / 2 - 0.45; sat.add(ring);
      d.scene.add(sat); O.push(["Saturn", sat, 2.6, "Saturn's rings! They're billions of chunks of ice, some as small as sand."]);
      const gal = d.group(); gal.position.copy(sky(-2, 15, -34));
      { const n = 1400, p = new Float32Array(n * 3), r = S.rng(4); for (let i = 0; i < n; i++) { const arm = i % 2, t = r() * 3.5, a = t * 2.2 + arm * Math.PI + (r() - 0.5) * 0.5, rad = 0.15 + t * 0.45; p[i * 3] = Math.cos(a) * rad; p[i * 3 + 1] = (r() - 0.5) * 0.06; p[i * 3 + 2] = Math.sin(a) * rad; }
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); const pts = new T.Points(g, new T.PointsMaterial({ color: 0xcfd6ff, size: 0.04, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false })); gal.add(pts); gal.add(S.glow(0xfff0d0, 1.2)); gal.rotation.set(0.9, 0, 0.4); }
      d.scene.add(gal); O.push(["A galaxy", gal, 4.2, "The Andromeda Galaxy: billions of stars, so far away its light set off before there were people!"]);
      const star = new T.Mesh(new T.SphereGeometry(0.08, 10, 6), new T.MeshBasicMaterial({ color: 0xbcd6ff })); star.position.copy(sky(14, 13, -30)); star.add(S.glow(0xbcd6ff, 1.2)); d.scene.add(star);
      O.push(["A bright star", star, 6, "Still just a dot! Stars are so far away that even big telescopes can't make them look bigger."]);
      const tags = O.map(([nm, obj]) => d.tag(obj, nm, 1.4));
      let pick = -1, zoom = false; const seen = new Set(); const tgt = new T.Vector3(0, 3, -6), want = new T.Vector3(0, 3, -6); let dist = 11, dWant = 11;
      const done = once(api, "Telescopes gather light so we can see craters, moons, rings and whole galaxies!");
      function choose(i) {
        pick = i; mark(wrap, i); zoom = false; eyepiece.classList.remove("on"); dWant = 11; want.set(0, 3, -6); api.sfx("pop");
        msg.textContent = `Telescope pointed at ${O[i][0].toLowerCase()}. Now look through it!`; lookB.disabled = false;
      }
      d.frame = (dt) => {
        const base = new T.Vector3(0, 1.55, 2);
        if (pick >= 0) { const dir = O[pick][1].position.clone().sub(base); head.rotation.y += (Math.atan2(-dir.x, -dir.z) - head.rotation.y) * Math.min(1, dt * 4); head.rotation.x += (Math.atan2(dir.y, Math.hypot(dir.x, dir.z)) - head.rotation.x) * Math.min(1, dt * 4); }
        tgt.lerp(want, Math.min(1, dt * 3)); dist += (dWant - dist) * Math.min(1, dt * 3);
        tags.forEach((t) => (t.hidden = zoom));
        moon.rotation.y += dt * 0.02; gal.rotation.y += dt * 0.05;
        d.look(tgt.toArray(), dist);
      };
      const wrap = chips(O.map((o) => o[0]), null, choose, { label: "sky objects" });
      const lookB = btn("grape", "🔭 Look through the telescope", () => {
        if (pick < 0) return;
        zoom = !zoom;
        if (zoom) { want.copy(O[pick][1].position); dWant = O[pick][2]; eyepiece.classList.add("on"); msg.textContent = O[pick][3]; seen.add(pick); api.sfx("whoosh"); lookB.innerHTML = "👀 Back to the yard"; if (seen.size >= 4) done(); }
        else { want.set(0, 3, -6); dWant = 11; eyepiece.classList.remove("on"); lookB.innerHTML = "🔭 Look through the telescope"; }
      });
      lookB.disabled = true;
      d.onTap(() => O.map((o) => o[1]), (hit) => { const r = d.owner(hit, O.map((o) => o[1])); if (r) choose(O.findIndex((o) => o[1] === r)); });
      ctl.append(wrap, lookB);
      d.start();
    }),
  });
})();
