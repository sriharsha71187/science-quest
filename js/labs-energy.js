/* Science Quest — Forces & Energy labs. */
(function () {
  const { add, el, chips, anim } = window.Lab;

  // -------------------------------------------------------------- Drop Tower
  add({
    id: "drop", world: "energy", icon: "🎳", title: "Drop Tower",
    std: "NSF syllabus: gravity, motion · 5-PS2-1 (stretch)",
    wonder: "A long time ago, people believed heavy things always fall faster than light things. Were they right?",
    predict: { q: "You drop a bowling ball and a tennis ball at the same time. Which lands first?", options: ["They land at about the same time", "The bowling ball", "The tennis ball"], answer: 0 },
    explain: "Gravity pulls everything down at the same rate, heavy or light. A bowling ball and a tennis ball land together! A feather falls slowly only because AIR pushes up on it. That push is called air resistance. On the Moon, with no air, astronaut David Scott dropped a hammer and a feather in 1971, and they hit the ground at the same moment.",
    home: "Hold a book and a flat sheet of paper at the same height and drop them. Then crumple the paper into a ball and try again. What changed?",
    facts: ["fo2", "fo3", "fo1", "fo16"],
    mount(root, api) {
      const OBJ = [["🎳", "Bowling ball", 0.01], ["🎾", "Tennis ball", 0.02], ["🪶", "Feather", 2.2], ["📄", "Flat paper", 1.3], ["🧻", "Crumpled paper", 0.12]];
      let A = 0, B = 1, air = true, falling = false, runs = new Set();
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      stage.innerHTML = `<svg viewBox="0 0 300 300" class="lab-svg drop" role="img" aria-label="Two objects falling side by side">
        <rect width="300" height="300" rx="18" class="drop-bg"/><rect x="0" y="270" width="300" height="30" fill="#6cc24a"/>
        <rect x="20" y="40" width="260" height="8" fill="#8a5a2b" stroke="#13213a" stroke-width="2"/>
        <text class="oa" x="90" y="38" font-size="36" text-anchor="middle"></text><text class="ob" x="210" y="38" font-size="36" text-anchor="middle"></text>
        <text class="air-note" x="150" y="80" text-anchor="middle" class="svg-small"></text></svg>
        <p class="lab-hint result" aria-live="polite"></p>`;
      root.append(stage, ctl);
      const oa = stage.querySelector(".oa"), ob = stage.querySelector(".ob"), bg = stage.querySelector(".drop-bg"), res = stage.querySelector(".result"), note = stage.querySelector(".air-note");
      function reset() { oa.setAttribute("y", 38); ob.setAttribute("y", 38); oa.textContent = OBJ[A][0]; ob.textContent = OBJ[B][0]; bg.setAttribute("fill", air ? "#d6efff" : "#1b2647"); note.textContent = air ? "" : "No air (like on the Moon)"; note.setAttribute("fill", "#fff"); }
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
          for (const s of st) {
            if (s.done) continue;
            const drag = air ? s.k * s.v : 0;
            s.v += (400 - drag * 1.0) * dt; s.y += s.v * dt;
            if (s.y >= 268) { s.y = 268; s.done = t; }
          }
          oa.setAttribute("y", st[0].y); ob.setAttribute("y", st[1].y);
          if (st[0].done && st[1].done) {
            falling = false; api.sfx("thud");
            const d = st[0].done - st[1].done, same = Math.abs(d) < 0.08;
            res.textContent = same ? "They landed at the same time!" : `The ${d < 0 ? OBJ[A][1].toLowerCase() : OBJ[B][1].toLowerCase()} landed first.`;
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
      reset(); ui();
    },
  });

  // --------------------------------------------------------------- Ramp Race
  add({
    id: "ramp", world: "energy", icon: "🏎️", title: "Ramp Race",
    std: "NSF syllabus: motion, inclined plane, friction · 3-PS2-1",
    wonder: "Why do sledders climb to the very top of the hill, and why do they go farther on ice than on grass?",
    predict: { q: "A toy car rolls down a higher ramp. What happens?", options: ["It rolls farther", "It rolls a shorter way", "It goes the same distance"], answer: 0 },
    explain: "A car at the top of a high ramp has more stored (potential) energy. As it rolls down, that turns into motion (kinetic) energy, so it goes faster and farther. FRICTION is a force that slows things when surfaces rub. Ice is smooth, with little friction. Carpet is rough, with lots. To compare fairly, scientists change only ONE thing at a time.",
    home: "Prop a book up on one end, then two, then three, to make a ramp. Roll a toy car down each time and measure how far it goes with a ruler or by counting floor tiles.",
    facts: ["fo6", "fo4", "fo5", "fo7", "th4"],
    mount(root, api) {
      const H = [["Low", 0.35], ["Medium", 0.65], ["High", 1]], S = [["🧊 Ice", 0.25], ["🪵 Wood", 0.6], ["🟫 Carpet", 1.3]];
      let h = 1, s = 1, rolling = false; const trials = [];
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function scene(x, y, ang) {
        const top = 200 - H[h][1] * 130;
        return `<svg viewBox="0 0 420 240" class="lab-svg" role="img" aria-label="Ramp">
          <rect width="420" height="240" rx="18" fill="#fff6d8"/>
          <path d="M10 200 L10 ${top} L120 200 Z" fill="#c8a06a" stroke="#13213a" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="120" y="200" width="290" height="12" fill="${["#bfe6ff", "#d9a94f", "#a0703c"][s]}" stroke="#13213a" stroke-width="2"/>
          ${Array.from({ length: 10 }, (_, i) => `<line x1="${120 + i * 30}" y1="212" x2="${120 + i * 30}" y2="220" stroke="#13213a" stroke-width="2"/><text x="${120 + i * 30}" y="234" class="svg-small" text-anchor="middle">${i}</text>`).join("")}
          ${trials.slice(-3).map((t) => `<line x1="${120 + t.d * 30}" y1="186" x2="${120 + t.d * 30}" y2="200" stroke="#e2468a" stroke-width="3"/>`).join("")}
          <text x="${x}" y="${y}" font-size="30" text-anchor="middle" transform="rotate(${ang} ${x} ${y - 8}) scale(-1 1) translate(${-2 * x} 0)">🏎️</text>
        </svg>
        <table class="data"><thead><tr><th>Try</th><th>Ramp</th><th>Surface</th><th>Distance</th></tr></thead><tbody>
        ${trials.map((t, i) => `<tr><td>${i + 1}</td><td>${H[t.h][0]}</td><td>${S[t.s][0]}</td><td>${t.d.toFixed(1)} steps</td></tr>`).join("") || `<tr><td colspan="4">Roll the car to fill the table.</td></tr>`}</tbody></table>`;
      }
      function startPos() { const top = 200 - H[h][1] * 130; return [24, top + 8 - 4]; }
      function draw() { const [x, y] = startPos(); stage.innerHTML = scene(x, y, Math.atan2(H[h][1] * 130, 110) * 180 / Math.PI); }
      function ui() {
        ctl.innerHTML = "";
        ctl.append(el("b", {}, "Ramp height"), chips(H.map((x) => x[0]), h, (k) => { if (!rolling) { h = k; draw(); ui(); } }, { label: "ramp height" }));
        ctl.append(el("b", {}, "Floor"), chips(S.map((x) => x[0]), s, (k) => { if (!rolling) { s = k; draw(); ui(); } }, { label: "floor" }));
        const go = el("button", { cls: "btn go", type: "button" }, "🏁 Let it roll!"); go.addEventListener("click", roll); ctl.append(go);
      }
      function roll() {
        if (rolling) return; rolling = true; api.sfx("whoosh");
        const top = 200 - H[h][1] * 130, ang = Math.atan2(H[h][1] * 130, 110);
        const v0 = Math.sqrt(H[h][1]) * 230; // speed at the bottom
        const dist = Math.min(9.6, (H[h][1] * 4.2) / S[s][1]);
        let phase = 0, p = 0, x = 0;
        anim(api, (dt) => {
          if (phase === 0) {
            p = Math.min(1, p + dt * 1.6); const px = 24 + p * 96, py = top - 4 + p * (200 - top);
            stage.innerHTML = scene(px, py + 4, ang * 180 / Math.PI);
            if (p >= 1) phase = 1;
          } else {
            const remaining = dist - x; const sp = Math.max(0.4, remaining) * (v0 / 230) * 2.4;
            x = Math.min(dist, x + sp * dt);
            stage.innerHTML = scene(120 + x * 30, 198, 0);
            if (x >= dist - 0.001) {
              rolling = false; trials.push({ h, s, d: dist }); draw2();
              const n = trials.length, a = trials[n - 2], b = trials[n - 1];
              const fair = a && ((a.h === b.h) !== (a.s === b.s));
              if (a && a.h === b.h && a.s === b.s) api.coach("Same ramp, same floor, same result. Change ONE thing!");
              else if (fair) { api.coach(`Fair test! You changed only the ${a.h !== b.h ? "ramp height" : "floor"}. Look how the distance changed.`); if (n >= 3 || trials.some((t, i) => i && t.h !== trials[i - 1].h && t.s === trials[i - 1].s)) api.found(); }
              else if (a) api.coach("You changed two things at once, so we can't tell which one made the difference. Try changing just one.");
              return false;
            }
          }
        });
        function draw2() { stage.innerHTML = scene(120 + dist * 30, 198, 0); }
      }
      draw(); ui();
    },
  });

  // ---------------------------------------------------------- Circuit Tester
  add({
    id: "circuit", world: "energy", icon: "💡", title: "Light It Up",
    std: "NSF syllabus: circuit, battery, switch, conductors, insulators · 4-PS3-2",
    wonder: "Electric wires are made of metal on the inside but covered in plastic on the outside. Why both?",
    predict: { q: "You put an object in the gap of a circuit. Which will make the bulb light?", options: ["A metal paper clip", "A rubber eraser", "A wooden craft stick"], answer: 0 },
    explain: "Electricity flows from the battery, around a complete loop, and back. If there's a gap, it stops. CONDUCTORS like metals let electricity flow, so they close the gap and the bulb lights. INSULATORS like rubber, plastic and wood block it. Wires have metal inside to carry electricity and plastic outside to keep it from reaching your fingers. A switch just opens or closes the gap!",
    home: "Look at a lamp cord, a flashlight and a toy's battery door. Find the metal parts that carry electricity and the plastic parts that protect you. Never open an outlet or a plugged-in device.",
    facts: ["el5", "el6", "el7", "el8"],
    mount(root, api) {
      const OBJ = [["📎", "Paper clip", true], ["🪙", "Coin", true], ["🥄", "Metal spoon", true], ["✏️", "Pencil lead", true], ["🧽", "Rubber eraser", false], ["🪵", "Craft stick", false], ["🔘", "Plastic button", false], ["🧶", "Yarn", false]];
      let pick = null, sw = true; const done = {};
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function draw() {
        const o = pick != null ? OBJ[pick] : null, on = sw && o && o[2];
        stage.innerHTML = `<svg viewBox="0 0 400 220" class="lab-svg" role="img" aria-label="Circuit with a battery, switch, bulb and a gap. The bulb is ${on ? "on" : "off"}.">
          <rect width="400" height="220" rx="18" fill="${on ? "#fff6c9" : "#eef6fc"}"/>
          <path d="M70 160 L70 60 L170 60" stroke="${on ? "#e0a800" : "#6f84a5"}" stroke-width="6" fill="none" stroke-linejoin="round"/>
          <path d="M230 60 L330 60 L330 160 L250 160" stroke="${on ? "#e0a800" : "#6f84a5"}" stroke-width="6" fill="none" stroke-linejoin="round"/>
          <path d="M150 160 L70 160" stroke="${on ? "#e0a800" : "#6f84a5"}" stroke-width="6"/>
          <g transform="translate(200 60)">${on ? `<circle r="38" fill="#ffc928" opacity=".45"/>` : ""}<circle cy="-8" r="22" fill="${on ? "#ffe98a" : "#fff"}" stroke="#13213a" stroke-width="3"/><rect x="-10" y="10" width="20" height="16" fill="#9aa5b5" stroke="#13213a" stroke-width="2.5"/><path d="M-6 -6 l4 8 l4 -8 l4 8" stroke="${on ? "#c98a00" : "#9aa5b5"}" stroke-width="2" fill="none"/></g>
          <g transform="translate(40 110)"><rect x="0" y="0" width="60" height="30" rx="5" fill="#e2468a" stroke="#13213a" stroke-width="3" transform="rotate(90 30 15) translate(-15 -15)"/><text x="30" y="20" text-anchor="middle" class="svg-small" fill="#fff" transform="rotate(90 30 15) translate(-15 -15)">BATTERY</text></g>
          <g transform="translate(330 110)"><circle r="6" fill="#13213a"/><line x1="0" y1="0" x2="${sw ? 0 : 16}" y2="${sw ? 30 : 22}" stroke="#13213a" stroke-width="5" stroke-linecap="round"/><text x="12" y="-8" class="svg-small">switch ${sw ? "on" : "off"}</text></g>
          <rect x="150" y="146" width="100" height="28" rx="8" fill="none" stroke="#13213a" stroke-width="2.5" stroke-dasharray="5 4"/>
          <text x="200" y="${o ? 170 : 166}" text-anchor="middle" font-size="${o ? 26 : 13}" class="svg-small">${o ? o[0] : "gap"}</text>
        </svg>
        <div class="sort"><div><b>Conductors ⚡</b><p>${OBJ.filter((x, i) => done[i] && x[2]).map((x) => x[0]).join(" ") || "…"}</p></div><div><b>Insulators 🚫</b><p>${OBJ.filter((x, i) => done[i] && !x[2]).map((x) => x[0]).join(" ") || "…"}</p></div></div>`;
      }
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
      draw(); ui();
    },
  });

  // ---------------------------------------------------------------- Magnets
  add({
    id: "magnet", world: "energy", icon: "🧲", title: "Magnet Mystery",
    std: "NSF syllabus: magnetism, poles, attract, repel · 3-PS2-3, 3-PS2-4",
    wonder: "A fridge magnet sticks to the fridge door, but not to the wooden table. What makes something magnetic?",
    predict: { q: "Will a magnet pick up a penny?", options: ["No", "Yes, all metals stick to magnets", "Only a shiny new penny"], answer: 0 },
    explain: "Magnets attract things containing iron (like steel), and a few other metals like nickel and cobalt. Most metals, like copper, aluminum and gold, do NOT stick, so pennies, nickels and foil are not magnetic! Every magnet has a north and a south pole. Opposite poles ATTRACT and the same poles REPEL. Magnets even work from a distance, without touching.",
    home: "Take a fridge magnet on a hunt around the kitchen. Make two lists: things it sticks to and things it doesn't. Were any metals on the 'doesn't' list?",
    facts: ["el1", "el2", "el3", "el14"],
    mount(root, api) {
      const OBJ = [["📎", "Paper clip", true], ["🔩", "Iron nail", true], ["✂️", "Steel scissors", true], ["🪙", "Penny", false], ["🥫", "Aluminum foil", false], ["🧽", "Eraser", false], ["🪵", "Wood block", false], ["🚪", "Fridge door", true]];
      const done = {}; let flip = false, poleTried = new Set(), pick = null;
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function draw(msg) {
        const o = pick != null ? OBJ[pick] : null, stick = o && o[2];
        stage.innerHTML = `<div class="mag-row"><div class="magnet ${stick ? "pull" : ""}">🧲</div><div class="mag-obj ${stick ? "stuck" : o ? "nope" : ""}">${o ? o[0] : "?"}</div></div>
          <p class="lab-hint" aria-live="polite">${msg || "Bring the magnet to each object."}</p>
          <div class="sort"><div><b>Sticks 🧲</b><p>${OBJ.filter((x, i) => done[i] && x[2]).map((x) => x[0]).join(" ") || "…"}</p></div><div><b>Doesn't stick</b><p>${OBJ.filter((x, i) => done[i] && !x[2]).map((x) => x[0]).join(" ") || "…"}</p></div></div>
          <div class="poles"><span class="bar-mag"><i class="n">N</i><i class="s">S</i></span><span class="pole-gap ${flip ? "push" : "pull"}">${flip ? "⟵ push ⟶" : "⟶ pull ⟵"}</span><span class="bar-mag ${flip ? "flip" : ""}">${flip ? `<i class="s">S</i><i class="n">N</i>` : `<i class="n">N</i><i class="s">S</i>`}</span></div>`;
      }
      function check() {
        const n = Object.keys(done).length;
        if (n >= 5 && poleTried.size === 2) api.found();
      }
      ctl.append(chips(OBJ.map((o) => o[0] + " " + o[1]), null, (k) => {
        pick = k; done[k] = true; api.sfx(OBJ[k][2] ? "clink" : "bad");
        ctl.querySelectorAll(".chips")[0].querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", !!done[i]));
        draw(OBJ[k][2] ? `Click! The ${OBJ[k][1].toLowerCase()} has iron in it.` : k === 3 || k === 4 ? `Nothing! It's metal, but ${k === 3 ? "pennies are made of copper and zinc" : "aluminum"} isn't magnetic.` : `Nothing happens. ${OBJ[k][1]} isn't magnetic.`);
        check();
      }, { label: "objects" }));
      const fb = el("button", { cls: "btn grape", type: "button" }, "🔄 Flip the second magnet");
      fb.addEventListener("click", () => { flip = !flip; poleTried.add(flip ? "same" : "opp"); api.sfx(flip ? "bad" : "clink"); draw(flip ? "N faces N: the same poles push apart (repel)!" : "N faces S: opposite poles pull together (attract)!"); check(); });
      ctl.append(fb);
      poleTried.add("opp");
      draw();
    },
  });

  // ------------------------------------------------------------- Shadow Lab
  add({
    id: "shadow", world: "energy", icon: "🔦", title: "Shadow Theater",
    std: "NSF syllabus: light, shadow, transparent, translucent, opaque · 1-PS4-3",
    wonder: "Your shadow follows you everywhere. Sometimes it's giant and sometimes tiny. How do shadows work?",
    predict: { q: "If you move a flashlight CLOSER to a toy, its shadow on the wall gets...", options: ["Bigger", "Smaller", "It disappears"], answer: 0 },
    explain: "Light travels in straight lines. When an object blocks it, a SHADOW forms behind it. Closer to the light, the object blocks more of the light's spread, so its shadow grows bigger. OPAQUE things like cardboard block all light and make dark shadows. TRANSLUCENT things like wax paper let some light through: faint shadows. TRANSPARENT things like clear glass let almost all light through: barely any shadow.",
    home: "Make shadow puppets on a wall with a flashlight. Move your hand closer to the light and farther away. Then try a clear plastic cup and a paper cup.",
    facts: ["ls5", "ls6", "ls7", "ls8"],
    mount(root, api) {
      const MAT = [["📦", "Cardboard (opaque)", 0.9], ["📜", "Wax paper (translucent)", 0.45], ["🥛", "Clear glass (transparent)", 0.08]];
      let dist = 0.5, mat = 0; const sizes = new Set(), mats = new Set([0]);
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function draw() {
        const lx = 40, ox = 70 + dist * 190, wx = 380, oh = 40;
        const sh = oh * (wx - lx) / (ox - lx);
        stage.innerHTML = `<svg viewBox="0 0 420 240" class="lab-svg" role="img" aria-label="Flashlight, toy and wall. Shadow height ${Math.round(sh)}">
          <rect width="420" height="240" rx="18" fill="#2b3550"/>
          <path d="M${lx} 120 L${wx} ${120 - 115} L${wx} ${120 + 115} Z" fill="#fff6c9" opacity=".25"/>
          <rect x="${wx}" y="0" width="30" height="240" fill="#fffbe8"/>
          <rect x="${wx}" y="${120 - sh / 2}" width="30" height="${sh}" fill="#4b3f7a" opacity="${MAT[mat][2]}"/>
          <g transform="translate(${lx - 26} 106)"><rect width="30" height="28" rx="5" fill="#e2468a" stroke="#13213a" stroke-width="2.5"/><path d="M30 2 l12 -6 v40 l-12 -6z" fill="#ffc928" stroke="#13213a" stroke-width="2.5"/></g>
          <rect x="${ox - 6}" y="${120 - oh / 2}" width="12" height="${oh}" rx="3" fill="${["#c8a06a", "#f2efe0", "#bfe6ff"][mat]}" stroke="#fff" stroke-width="2" opacity="${0.5 + MAT[mat][2] / 2}"/>
          <text x="${ox}" y="${120 - oh / 2 - 6}" text-anchor="middle" font-size="18">${MAT[mat][0]}</text>
          <text x="${wx + 15}" y="232" text-anchor="middle" class="svg-small" fill="#13213a">wall</text>
        </svg>`;
      }
      const s = el("input", { type: "range", min: "0", max: "100", value: "50", "aria-label": "Move the object between the light and the wall" });
      s.addEventListener("input", () => { dist = s.value / 100; sizes.add(Math.round(dist * 3)); draw(); check(); });
      const lab = el("label", { cls: "slider" }, "<span>🔦 Near the light … Near the wall 🧱</span>"); lab.append(s);
      ctl.append(lab, chips(MAT.map((m) => m[0] + " " + m[1]), mat, (k) => { mat = k; mats.add(k); draw(); check(); api.sfx("tick"); ctl.querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", i === k)); }, { label: "material" }));
      function check() { if (sizes.size >= 3 && mats.size === 3 && !check.done) { check.done = true; api.found(); api.coach("Closer to the light, bigger shadow. And see-through stuff makes lighter shadows!"); } }
      draw();
    },
  });

  // -------------------------------------------------------------- Sound Lab
  add({
    id: "sound", world: "energy", icon: "🎸", title: "Sound Strings",
    std: "NSF syllabus: vibration, pitch, loudness · 1-PS4-1, 4-PS4-1",
    wonder: "A guitar has strings of different lengths and thicknesses. How can the same instrument make high squeaky notes and low growly ones?",
    predict: { q: "A shorter string, plucked the same way, makes a sound that is...", options: ["Higher", "Lower", "Exactly the same"], answer: 0 },
    explain: "Every sound is made by something VIBRATING: shaking back and forth. A short string vibrates faster, which makes a HIGHER pitch. A long string vibrates slower: a LOWER pitch. Plucking harder makes bigger vibrations, which sound LOUDER, but the pitch stays the same. Sound travels to your ears as waves through the air.",
    home: "Stretch rubber bands of different thicknesses around an open box and pluck them. Or fill glasses with different amounts of water and tap them gently with a spoon.",
    facts: ["ls1", "ls2", "ls3", "ls17"],
    mount(root, api) {
      const lens = [1, 0.75, 0.5]; let hard = false; const heard = new Set(); let ac = null;
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      const vib = [0, 0, 0];
      function draw() {
        stage.innerHTML = `<svg viewBox="0 0 400 200" class="lab-svg" role="img" aria-label="Three strings">
          <rect width="400" height="200" rx="18" fill="#fff6d8"/>
          <rect x="16" y="20" width="14" height="160" rx="4" fill="#8a5a2b"/>
          ${lens.map((l, i) => { const y = 50 + i * 50, x2 = 30 + l * 340; return `<rect x="${x2}" y="${y - 12}" width="10" height="24" rx="3" fill="#8a5a2b"/><path class="str" data-i="${i}" d="M30 ${y} Q ${(30 + x2) / 2} ${y} ${x2} ${y}" stroke="#13213a" stroke-width="${3 + i * 0}" fill="none"/>`; }).join("")}
        </svg>`;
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
        vib[i] = hard ? 18 : 7; heard.add(i);
        if (heard.size === 3 && !pluck.done) { pluck.done = true; api.found(); api.coach("Short string, fast vibrations, high pitch. Long string, slow vibrations, low pitch!"); }
      }
      const row = el("div", { cls: "btn-row" });
      ["Long string", "Medium string", "Short string"].forEach((n, i) => { const b = el("button", { cls: "btn grape", type: "button" }, "🎵 " + n); b.addEventListener("click", () => pluck(i)); row.append(b); });
      ctl.append(row, chips(["🤏 Pluck gently", "💥 Pluck hard"], 0, (k) => { hard = k === 1; ctl.querySelectorAll(".chips .chip").forEach((c, j) => c.classList.toggle("on", j === k)); }, { label: "how hard" }), el("p", { cls: "lab-hint" }, "Turn your sound on! Watch how fast each string wiggles."));
      draw();
      const paths = stage.querySelectorAll(".str");
      let t = 0;
      anim(api, (dt) => {
        t += dt;
        paths.forEach((p, i) => {
          const y = 50 + i * 50, x2 = 30 + lens[i] * 340;
          vib[i] *= Math.pow(0.12, dt);
          const off = vib[i] * Math.sin(t * (14 / lens[i]) * 2 * Math.PI / 3);
          p.setAttribute("d", `M30 ${y} Q ${(30 + x2) / 2} ${y + off * 2} ${x2} ${y}`);
        });
      });
    },
  });

  // ----------------------------------------------------------------- Seesaw
  add({
    id: "lever", world: "energy", icon: "⚖️", title: "Seesaw Balancer",
    std: "NSF syllabus: simple machines, lever, work",
    wonder: "A little kid and a grown-up want to play on a seesaw. The grown-up is much heavier. Can they ever balance?",
    predict: { q: "To balance a heavy rock with a light one, where should the heavy rock go?", options: ["Closer to the middle", "At the very end", "It's impossible to balance them"], answer: 0 },
    explain: "A seesaw is a LEVER: a bar that turns on a point called the FULCRUM. What matters is weight AND distance from the fulcrum. A heavy thing close to the middle can balance a light thing far out on the other side. That's how a lever helps you lift heavy things with a small push: put the heavy load near the fulcrum and push far away.",
    home: "Balance a ruler on a pencil. Put 2 coins on one side and 1 coin on the other. Slide them around until the ruler balances. How far out did the single coin need to be?",
    facts: ["fo8", "fo13", "fo12", "fo9"],
    mount(root, api) {
      let L = 2, R = 2; // positions 1..4 from the fulcrum; left weight 2, right weight 1
      const WL = 2, WR = 1;
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function draw() {
        const torque = WR * R - WL * L, ang = Math.max(-14, Math.min(14, torque * 5));
        stage.innerHTML = `<svg viewBox="0 0 400 200" class="lab-svg" role="img" aria-label="${torque === 0 ? "Balanced" : torque > 0 ? "Right side down" : "Left side down"}">
          <rect width="400" height="200" rx="18" fill="#d6efff"/><rect y="170" width="400" height="30" fill="#6cc24a"/>
          <path d="M200 120 L180 170 L220 170 Z" fill="#f08a24" stroke="#13213a" stroke-width="3" stroke-linejoin="round"/>
          <g transform="rotate(${ang} 200 118)">
            <rect x="30" y="110" width="340" height="10" rx="4" fill="#8a5a2b" stroke="#13213a" stroke-width="2.5"/>
            ${[1, 2, 3, 4].map((p) => `<line x1="${200 - p * 40}" y1="120" x2="${200 - p * 40}" y2="126" stroke="#13213a" stroke-width="2"/><line x1="${200 + p * 40}" y1="120" x2="${200 + p * 40}" y2="126" stroke="#13213a" stroke-width="2"/>`).join("")}
            <text x="${200 - L * 40}" y="106" font-size="40" text-anchor="middle">🪨</text><text x="${200 - L * 40}" y="78" text-anchor="middle" class="svg-small">2 kg</text>
            <text x="${200 + R * 40}" y="106" font-size="26" text-anchor="middle">🪨</text><text x="${200 + R * 40}" y="78" text-anchor="middle" class="svg-small">1 kg</text>
          </g>
          <text x="200" y="192" text-anchor="middle" class="svg-small">fulcrum</text>
        </svg><p class="lab-hint" aria-live="polite">${torque === 0 ? "⚖️ Balanced!" : torque > 0 ? "The light rock side is down." : "The heavy rock side is down."}</p>`;
        if (torque === 0) { api.sfx("good"); api.found(); api.coach(`Balanced! The 2 kg rock is ${L} step${L > 1 ? "s" : ""} out and the 1 kg rock is ${R} steps out. Twice the weight, half the distance!`); }
      }
      ctl.append(el("b", {}, "Heavy rock (2 kg): steps from middle"), chips(["1", "2", "3", "4"], L - 1, (k) => { L = k + 1; ctl.querySelectorAll(".chips")[0].querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", i === k)); draw(); }, { label: "heavy rock position" }));
      ctl.append(el("b", {}, "Light rock (1 kg): steps from middle"), chips(["1", "2", "3", "4"], R - 1, (k) => { R = k + 1; ctl.querySelectorAll(".chips")[1].querySelectorAll(".chip").forEach((c, i) => c.classList.toggle("on", i === k)); draw(); }, { label: "light rock position" }));
      draw();
    },
  });
})();
