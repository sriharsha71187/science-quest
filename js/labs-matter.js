/* Science Quest — Matter labs. */
(function () {
  const { add, el, chips, anim } = window.Lab;

  // ------------------------------------------------------------- Heat It Up
  add({
    id: "heat", world: "matter", icon: "🔥", title: "Heat It Up, Cool It Down",
    std: "NGSS 2-PS1-4",
    wonder: "You can freeze melted ice cream back into a solid. But can you ever turn a fried egg back into a raw, runny egg?",
    predict: { q: "If you cook an egg and then cool it down, will it turn raw again?", options: ["No, cooking changed it for good", "Yes, cooling undoes cooking", "Only if you put it in the freezer"], answer: 0 },
    explain: "Some changes can be undone and some can't. Melting and freezing are REVERSIBLE: ice melts to water and freezes back to ice, chocolate melts and hardens again. Cooking an egg, toasting bread or burning wood are IRREVERSIBLE: heating made brand-new substances, so cooling can't bring back what was there before.",
    home: "With a grown-up, melt a square of chocolate in a sunny spot or a warm bowl, then put it in the fridge. Does it go back to solid? Now look at toast: can you un-toast it?",
    facts: ["ma5", "ma6", "ma7", "ma10"],
    mount(root, api) {
      const ITEMS = [
        { n: "Ice cube", s: ["🧊 Ice (solid)", "💧 Water (liquid)", "♨️ Steam (gas)"], rev: true },
        { n: "Chocolate", s: ["🍫 Chocolate bar", "🫕 Melted chocolate"], rev: true },
        { n: "Crayon", s: ["🖍️ Crayon", "🌈 Melted wax"], rev: true },
        { n: "Egg", s: ["🥚 Raw egg", "🍳 Cooked egg"], rev: false },
        { n: "Bread", s: ["🍞 Bread", "🥪 Toast", "⬛ Burnt toast"], rev: false },
        { n: "Popcorn kernel", s: ["🌽 Kernel", "🍿 Popcorn"], rev: false },
      ];
      let pick = 0, lvl = ITEMS.map(() => 0); const tried = ITEMS.map(() => ({ heat: false, coolBack: false, coolStuck: false }));
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function draw(msg) {
        const it = ITEMS[pick], s = it.s[lvl[pick]];
        const [emo, ...name] = s.split(" ");
        stage.innerHTML = `<div class="pan"><div class="pan-item">${emo}</div><div class="pan-name">${name.join(" ")}</div><div class="therm" aria-hidden="true"><i style="height:${20 + lvl[pick] * 35}%"></i></div></div>
          <p class="lab-hint" aria-live="polite">${msg || "Heat it up, then cool it down. Does it go back?"}</p>
          <div class="sort"><div><b>Can go back ↩️</b><p>${ITEMS.filter((x, i) => x.rev && tried[i].coolBack).map((x) => x.s[0].split(" ")[0]).join(" ") || "…"}</p></div>
          <div><b>Changed for good 🚫</b><p>${ITEMS.filter((x, i) => !x.rev && tried[i].coolStuck).map((x) => x.s[0].split(" ")[0]).join(" ") || "…"}</p></div></div>`;
        ctl.innerHTML = "";
        ctl.append(chips(ITEMS.map((x) => x.s[0].split(" ")[0] + " " + x.n), pick, (k) => { pick = k; draw(); }, { label: "items" }));
        const row = el("div", { cls: "btn-row" });
        const hot = el("button", { cls: "btn tang", type: "button" }, "🔥 Heat");
        const cold = el("button", { cls: "btn sky", type: "button" }, "❄️ Cool");
        hot.addEventListener("click", () => {
          const it = ITEMS[pick];
          if (lvl[pick] < it.s.length - 1) { lvl[pick]++; tried[pick].heat = true; api.sfx("sizzle"); draw(`It became: ${it.s[lvl[pick]].replace(/^\S+ /, "")}.`); }
          else draw("It can't change any more. Try cooling it!");
        });
        cold.addEventListener("click", () => {
          const it = ITEMS[pick];
          if (lvl[pick] === 0) { draw("It's already cool. Heat it first!"); return; }
          if (it.rev) { lvl[pick]--; tried[pick].coolBack = true; api.sfx("good"); draw(`It went back to: ${it.s[lvl[pick]].replace(/^\S+ /, "")}. That change is reversible!`); }
          else { tried[pick].coolStuck = true; api.sfx("bad"); draw(`Brrr... it's cold, but it's still ${it.s[lvl[pick]].replace(/^\S+ /, "").toLowerCase()}. That change can't be undone!`); }
          const back = tried.filter((t) => t.coolBack).length, stuck = tried.filter((t) => t.coolStuck).length;
          if (back >= 1 && stuck >= 1 && back + stuck >= 3) api.found();
        });
        row.append(hot, cold); ctl.append(row);
      }
      draw();
    },
  });

  // --------------------------------------------------------- Particle Party
  add({
    id: "particles", world: "matter", icon: "⚛️", title: "Particle Party",
    std: "NSF syllabus: solid, liquid, gas · 5-PS1-1 (stretch)",
    wonder: "Ice, water and steam are all the same stuff. So why is ice hard, water splashy and steam floaty?",
    predict: { q: "What happens to the tiny particles in ice when you heat it?", options: ["They move faster and spread apart", "They stop moving", "They get bigger"], answer: 0 },
    explain: "Everything is made of particles too tiny to see. In a SOLID they are packed tight and only jiggle in place, so solids keep their shape. Add heat and they move faster and slide past each other: a LIQUID that flows. Add even more heat and they zoom apart in every direction: a GAS that fills any space. The particles never get bigger. They just move more.",
    home: "Drop a little food coloring into a cup of cold water and a cup of warm water. In which cup does the color spread faster? Warm particles move faster!",
    facts: ["ma1", "ma4", "ma23", "ma12"],
    mount(root, api) {
      const N = 36; let temp = 0.1; const seen = new Set();
      const P = Array.from({ length: N }, (_, i) => ({ hx: 110 + (i % 6) * 24, hy: 130 + Math.floor(i / 6) * 18, x: 0, y: 0, vx: 0, vy: 0 }));
      P.forEach((p) => { p.x = p.hx; p.y = p.hy; });
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      stage.innerHTML = `<canvas width="400" height="260" class="lab-canvas" aria-label="particles in a box"></canvas><p class="state-name" aria-live="polite"><b>Solid</b></p>`;
      root.append(stage, ctl);
      const cv = stage.querySelector("canvas"), g = cv.getContext("2d"), nm = stage.querySelector(".state-name b");
      const s = el("input", { type: "range", min: "0", max: "100", value: "10", "aria-label": "Temperature" });
      s.addEventListener("input", () => { temp = s.value / 100; });
      const lab = el("label", { cls: "slider" }, "<span>❄️ Cold … Hot 🔥</span>"); lab.append(s); ctl.append(lab);
      anim(api, (dt) => {
        const state = temp < 0.34 ? "Solid" : temp < 0.67 ? "Liquid" : "Gas";
        if (nm.textContent !== state) nm.textContent = state;
        if (!seen.has(state)) { seen.add(state); if (seen.size > 1) api.sfx("good"); if (seen.size === 3) { api.found(); api.coach("Solid, liquid, gas! Same particles, just moving faster and faster."); } }
        const speed = 20 + temp * 260;
        for (const p of P) {
          if (state === "Solid") {
            p.x += (p.hx - p.x) * dt * 8 + (Math.random() - 0.5) * temp * 30;
            p.y += (p.hy - p.y) * dt * 8 + (Math.random() - 0.5) * temp * 30;
            p.vx = p.vy = 0;
          } else {
            p.vx += (Math.random() - 0.5) * speed * dt * 6; p.vy += (Math.random() - 0.5) * speed * dt * 6;
            if (state === "Liquid") p.vy += 300 * dt; // liquids settle at the bottom
            const v = Math.hypot(p.vx, p.vy), max = speed;
            if (v > max) { p.vx *= max / v; p.vy *= max / v; }
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < 18) { p.x = 18; p.vx = Math.abs(p.vx); } if (p.x > 382) { p.x = 382; p.vx = -Math.abs(p.vx); }
            const top = state === "Liquid" ? 120 : 18;
            if (p.y < top) { p.y = top; p.vy = Math.abs(p.vy); } if (p.y > 242) { p.y = 242; p.vy = -Math.abs(p.vy) * (state === "Liquid" ? 0.3 : 1); }
          }
        }
        g.clearRect(0, 0, 400, 260);
        g.fillStyle = "#eef6fc"; g.fillRect(6, 6, 388, 248);
        g.strokeStyle = "#13213a"; g.lineWidth = 4; g.strokeRect(6, 6, 388, 248);
        const col = state === "Solid" ? "#12a6b8" : state === "Liquid" ? "#2f86e6" : "#8a4fd8";
        for (const p of P) { g.beginPath(); g.arc(p.x, p.y, 8, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = "#13213a"; g.stroke(); }
      });
    },
  });

  // ------------------------------------------------------ Umbrella Engineer
  add({
    id: "umbrella", world: "matter", icon: "☂️", title: "Umbrella Engineer",
    std: "NGSS 2-PS1-1, 2-PS1-2, K-2-ETS1-3",
    wonder: "You need to build an umbrella for a rainy Seattle day. You have paper towels, cotton cloth, foil and plastic. Which one should you use?",
    predict: { q: "Which material will make the best umbrella?", options: ["Plastic", "Paper towel", "Cotton cloth"], answer: 0 },
    explain: "Engineers choose materials by testing their PROPERTIES. An umbrella must be waterproof, bendy so it can fold, and strong so it won't rip. Paper towels and cotton ABSORB water. Foil is waterproof but crinkles and tears. Plastic passes all the tests, which is why real umbrellas use plastic-coated fabric like nylon.",
    home: "Drip water with a spoon onto a paper towel, a plastic bag, foil and an old sock. Which ones soak it up? Which ones make the water bead up and roll off?",
    facts: ["ma15", "ma17", "th19", "th20"],
    mount(root, api) {
      const MATS = [
        { e: "🧻", n: "Paper towel", wet: false, bend: true, strong: false },
        { e: "👕", n: "Cotton cloth", wet: false, bend: true, strong: true },
        { e: "🥫", n: "Foil", wet: true, bend: false, strong: false },
        { e: "🛍️", n: "Plastic", wet: true, bend: true, strong: true },
      ];
      const TESTS = [["💧", "Water test", "wet", "Keeps water out?"], ["🤸", "Bend test", "bend", "Folds without cracking?"], ["💪", "Pull test", "strong", "Strong, won't rip?"]];
      let mat = 0; const res = MATS.map(() => ({}));
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function draw(msg) {
        stage.innerHTML = `<p class="lab-hint" aria-live="polite">${msg || "Pick a material and run each test. Fill in the data table!"}</p>
        <table class="data"><thead><tr><th>Material</th>${TESTS.map((t) => `<th>${t[0]} ${t[3]}</th>`).join("")}</tr></thead><tbody>
        ${MATS.map((m, i) => `<tr class="${i === mat ? "sel" : ""}"><td>${m.e} ${m.n}</td>${TESTS.map((t) => `<td>${res[i][t[2]] == null ? "" : res[i][t[2]] ? "✅ Yes" : "❌ No"}</td>`).join("")}</tr>`).join("")}
        </tbody></table>`;
        ctl.innerHTML = "";
        ctl.append(chips(MATS.map((m) => m.e + " " + m.n), mat, (k) => { mat = k; draw(); }, { label: "materials" }));
        const row = el("div", { cls: "btn-row" });
        TESTS.forEach((t) => {
          const b = el("button", { cls: "btn sky", type: "button" }, t[0] + " " + t[1]);
          b.addEventListener("click", () => {
            const m = MATS[mat], ok = m[t[2]]; res[mat][t[2]] = ok; api.sfx(ok ? "good" : "bad");
            const say = { wet: ok ? "The water beads up and rolls off!" : "Splotch! It soaked up the water.", bend: ok ? "It bends and springs back." : "Crinkle! It creased and won't unfold nicely.", strong: ok ? "Tug! It held strong." : "Rrrip! It tore." };
            const full = res.filter((r) => Object.keys(r).length === 3).length;
            draw(`${m.e} ${m.n}: ${say[t[2]]}`);
            if (full >= 3) { api.found(); api.coach("Look at your data table. Which material got ✅ on every test?"); }
          });
          row.append(b);
        });
        ctl.append(row);
      }
      draw();
    },
  });
})();
