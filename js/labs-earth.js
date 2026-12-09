/* Science Quest — Earth & Weather and Space labs. */
(function () {
  const { add, el, chips, anim } = window.Lab;

  // ------------------------------------------------------------- Water Cycle
  add({
    id: "watercycle", world: "earth", icon: "🌧️", title: "Water Cycle Machine",
    std: "NGSS 2-ESS2-3 · NSF syllabus: water cycle",
    wonder: "It has rained on Earth for billions of years, but the oceans never run dry and the sky never runs out. Where does rain come from?",
    predict: { q: "Where does the water in rain come from?", options: ["Water that evaporated from oceans, lakes and puddles", "Clouds make brand-new water", "It comes from outer space"], answer: 0 },
    explain: "Earth uses the same water over and over. The Sun heats water so it EVAPORATES into invisible water vapor. High up, the vapor cools and CONDENSES into tiny drops that make clouds. When the drops get heavy, they fall as PRECIPITATION: rain or snow. The water COLLECTS in rivers, lakes and oceans, and the cycle starts again. The water you drink might once have been drunk by a dinosaur!",
    home: "On a cold day, breathe on a window or a mirror. The fog is condensation: water vapor from your breath turning back into tiny drops.",
    facts: ["we2", "we3", "we4", "we5"],
    mount(root, api) {
      let heat = 0.2, cloud = 0.1, wind = 0, vapors = [], drops = [], river = 0;
      const seen = { evaporation: false, condensation: false, precipitation: false, collection: false };
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      stage.innerHTML = `<svg viewBox="0 0 400 240" class="lab-svg" role="img" aria-label="Ocean, mountain and sky">
        <defs><linearGradient id="wc-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e9f6ff"/></linearGradient></defs>
        <rect width="400" height="240" rx="18" fill="url(#wc-sky)"/>
        <circle class="wc-sun" cx="46" cy="40" r="22" fill="#ffc928" stroke="#c98a00" stroke-width="3"/>
        <path d="M220 200 L300 70 L330 110 L360 80 L400 150 L400 240 L220 240 Z" fill="#7c8da6" stroke="#13213a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M290 86 L300 70 L312 87 Z M352 92 L360 80 L368 93 Z" fill="#fff"/>
        <path class="wc-river" d="M330 200 C 300 205, 260 215, 210 214" stroke="#3aa0ec" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect x="0" y="196" width="230" height="44" fill="#3aa0ec"/><path d="M0 196 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t30 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>
        <text x="16" y="226" class="svg-label" style="fill:#fff">Ocean</text>
        <g class="wc-vap"></g><g class="wc-cloud"></g><g class="wc-rain"></g>
      </svg>
      <div class="stages">${Object.keys(seen).map((k) => `<span class="stage-pill" data-k="${k}">${k[0].toUpperCase() + k.slice(1)}</span>`).join("")}</div>`;
      root.append(stage, ctl);
      const gV = stage.querySelector(".wc-vap"), gC = stage.querySelector(".wc-cloud"), gR = stage.querySelector(".wc-rain"), sun = stage.querySelector(".wc-sun"), riv = stage.querySelector(".wc-river");
      const heatRow = el("label", { cls: "slider" }, `<span>☀️ Sun's heat</span>`);
      const hs = el("input", { type: "range", min: "0", max: "100", value: "20", "aria-label": "Sun's heat" });
      hs.addEventListener("input", () => { heat = hs.value / 100; });
      heatRow.append(hs);
      const blow = el("button", { cls: "btn sky", type: "button" }, "🌬️ Blow the cloud to the mountain");
      blow.addEventListener("click", () => { wind = 1; });
      ctl.append(heatRow, blow);
      let cx = 110;
      function mark(k) {
        if (seen[k]) return; seen[k] = true; api.sfx("good");
        stage.querySelector(`[data-k="${k}"]`).classList.add("on");
        const tips = { evaporation: "Evaporation! The Sun turns ocean water into invisible water vapor that rises.", condensation: "Condensation! High up it's cold, so the vapor turns into tiny drops: a cloud.", precipitation: "Precipitation! Over the cold mountain the drops get heavy and fall.", collection: "Collection! The rain runs down the river back to the ocean." };
        api.coach(tips[k]);
        if (Object.values(seen).every(Boolean)) setTimeout(() => api.found(), 1800);
      }
      anim(api, (dt) => {
        sun.setAttribute("r", 18 + heat * 10);
        if (Math.random() < heat * dt * 14) vapors.push({ x: 20 + Math.random() * 190, y: 194, a: 1 });
        vapors.forEach((v) => { v.y -= dt * 40; v.x += (cx - v.x) * dt * 0.4; v.a -= dt * 0.25; if (v.y < 70) { v.a = 0; cloud = Math.min(1, cloud + 0.02); } });
        vapors = vapors.filter((v) => v.a > 0);
        if (vapors.length > 3) mark("evaporation");
        if (cloud > 0.35) mark("condensation");
        if (wind) { cx = Math.min(310, cx + dt * 70); if (cx >= 310) wind = 0; }
        const overMountain = cx > 270;
        if (overMountain && cloud > 0.3) {
          if (Math.random() < dt * 30 * cloud) drops.push({ x: cx - 40 + Math.random() * 80, y: 80 });
          cloud = Math.max(0, cloud - dt * 0.05);
          mark("precipitation");
        }
        if (!overMountain && cloud >= 1) api.coach("The cloud is full! Blow it over the cold mountain.");
        drops.forEach((d) => { d.y += dt * 160; if (d.y > 150) { d.dead = true; river = Math.min(1, river + 0.01); } });
        drops = drops.filter((d) => !d.dead);
        if (river > 0.25) mark("collection");
        if (cloud < 0.05 && cx > 270 && !wind) cx = Math.max(110, cx - dt * 30);
        riv.setAttribute("stroke-width", 3 + river * 8);
        gV.innerHTML = vapors.map((v) => `<circle cx="${v.x}" cy="${v.y}" r="3" fill="#fff" opacity="${v.a * 0.8}"/>`).join("");
        const s = 0.5 + cloud * 0.8, grey = Math.round(255 - cloud * 80);
        gC.innerHTML = cloud > 0.05 ? `<g transform="translate(${cx} 58) scale(${s})" opacity="${Math.min(1, cloud * 2)}"><path d="M-50 12 a22 22 0 0 1 14 -30 a28 28 0 0 1 50 -6 a22 22 0 0 1 32 22 a16 16 0 0 1 -6 26 h-80 a16 16 0 0 1 -10 -12z" fill="rgb(${grey},${grey},${grey + 10})" stroke="#13213a" stroke-width="2.5"/></g>` : "";
        gR.innerHTML = drops.map((d) => `<path d="M${d.x} ${d.y} l-2 7 a2.5 2.5 0 0 0 4 0 z" fill="#1d6fc4"/>`).join("");
      });
    },
  });

  // ---------------------------------------------------------------- Erosion
  add({
    id: "erosion", world: "earth", icon: "⛰️", title: "Stop the Mudslide",
    std: "NGSS 2-ESS2-1, 2-ESS1-1, K-2-ETS1-3",
    wonder: "After a big storm, a hill next to a road turned into a river of mud. How can engineers stop rain from washing a hill away?",
    predict: { q: "Which hill will lose the least soil in a rainstorm?", options: ["A bare dirt hill", "A hill covered in plants", "Both lose the same"], answer: 1 },
    explain: "Rain carries soil downhill. That's erosion. Plant roots grip the soil like fingers and leaves soften the raindrops, so a hill with plants loses much less soil. Engineers also build walls and terraces. Erosion is usually slow, taking years, but a big storm can change land in a single day.",
    home: "Make two mounds of dirt in a tray. Press grass clippings or leaves onto one. Sprinkle both with a watering can and see which washes away more.",
    facts: ["la7", "la8", "la9", "la24"],
    mount(root, api) {
      const COVERS = [["🟫", "Bare dirt", 0.85], ["🌿", "Plants and roots", 0.15], ["🧱", "Rock wall", 0.35]];
      let cover = 0, raining = false; const results = {};
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function hill(lost) {
        const top = 70 + lost * 70;
        return `<path d="M20 210 Q 120 ${top} 200 ${top + 10} Q 280 ${top} 380 210 Z" fill="#a0703c" stroke="#13213a" stroke-width="2.5"/>
          <path d="M0 210 h400 v30 h-400z" fill="#8a5a2b"/><ellipse cx="200" cy="214" rx="${20 + lost * 150}" ry="${4 + lost * 12}" fill="#6b4524"/>`;
      }
      function cov(lost) {
        if (cover === 1) return Array.from({ length: 11 }, (_, i) => { const x = 50 + i * 30, y = 210 - Math.sin((x - 20) / 360 * Math.PI) * (130 - lost * 60); return `<text x="${x - 8}" y="${y}" font-size="18">🌿</text>`; }).join("");
        if (cover === 2) return `<rect x="120" y="150" width="14" height="40" fill="#9aa5b5" stroke="#13213a" stroke-width="2"/><rect x="266" y="150" width="14" height="40" fill="#9aa5b5" stroke="#13213a" stroke-width="2"/>`;
        return "";
      }
      function draw(lost, rain) {
        stage.innerHTML = `<svg viewBox="0 0 400 240" class="lab-svg" role="img" aria-label="A hill in the rain">
          <rect width="400" height="240" rx="18" fill="${rain ? "#9fb3c8" : "#d6efff"}"/>
          ${rain ? Array.from({ length: 40 }, () => { const x = Math.random() * 400, y = Math.random() * 180; return `<line x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + 12}" stroke="#1d6fc4" stroke-width="2"/>`; }).join("") : ""}
          ${hill(lost)}${cov(lost)}
        </svg>
        <div class="bars">${COVERS.map((c, i) => results[i] != null ? `<div class="bar-row"><span>${c[0]} ${c[1]}</span><span class="bar"><i style="width:${Math.round(results[i] * 100)}%;background:#a0703c"></i></span><b>${Math.round(results[i] * 100)}% washed away</b></div>` : "").join("")}</div>`;
      }
      function ui() {
        ctl.innerHTML = "";
        ctl.append(chips(COVERS.map((c) => c[0] + " " + c[1]), cover, (k) => { if (raining) return; cover = k; draw(0, false); ui(); }, { label: "hill cover" }));
        const b = el("button", { cls: "btn sky", type: "button" }, "🌧️ Make a rainstorm");
        b.addEventListener("click", storm); ctl.append(b);
      }
      function storm() {
        if (raining) return; raining = true; let t = 0; api.sfx("rain");
        anim(api, (dt) => {
          t += dt; const lost = Math.min(1, t / 3) * COVERS[cover][2];
          draw(lost, true);
          if (t >= 3) {
            raining = false; results[cover] = COVERS[cover][2]; draw(lost, false); ui();
            const n = Object.keys(results).length;
            if (n >= 2) api.found();
            api.coach(n < 2 ? "Now try a different hill cover in the same storm. That's a fair test!" : "Compare the bars. Which cover held the soil best?");
            return false;
          }
        });
      }
      draw(0, false); ui();
    },
  });

  // ------------------------------------------------------------- Day & Night
  add({
    id: "daynight", world: "space", icon: "🌍", title: "Day & Night Spinner",
    std: "NSF syllabus: rotation, sunrise, sunset · 3-ESS / 5-ESS1-2 shadows",
    wonder: "Every morning the Sun pops up in the east, and every evening it sinks in the west. Is the Sun really moving across the sky?",
    predict: { q: "What makes day and night?", options: ["Earth spins around once a day", "The Sun goes around Earth every day", "The Sun switches off at night"], answer: 0 },
    explain: "The Sun stays put. Earth spins like a top, once every 24 hours. That's called ROTATION. When your side of Earth turns toward the Sun, you have day. When it turns away, you have night. The Sun only LOOKS like it moves, the same way trees seem to zoom past when you ride in a car. Shadows are long in the morning and evening and shortest around noon.",
    home: "In a dark room, shine a flashlight (the Sun) at a ball (Earth) with a sticker on it (you). Slowly spin the ball and watch your sticker go from day to night.",
    facts: ["sp2", "sp4", "sp27", "sp25"],
    mount(root, api) {
      let ang = 0, total = 0, dragging = false, lastA = null;
      const stage = el("div", { cls: "lab-stage dn" }), ctl = el("div", { cls: "lab-ctl" });
      stage.innerHTML = `<div class="dn-grid">
        <svg viewBox="0 0 220 220" class="lab-svg dn-earth" role="slider" tabindex="0" aria-label="Spin the Earth" aria-valuemin="0" aria-valuemax="24">
          <circle cx="110" cy="110" r="104" fill="#13213a"/>
          <g class="rays">${[-30, -15, 0, 15, 30].map((y) => `<line x1="0" y1="${110 + y * 2}" x2="40" y2="${110 + y * 2}" stroke="#ffc928" stroke-width="4" stroke-linecap="round"/>`).join("")}</g>
          <g class="spin"><circle cx="110" cy="110" r="62" fill="#3aa0ec" stroke="#fff" stroke-width="3"/>
            <path d="M80 70 q20 -10 30 5 q5 20 -15 25 q-20 -5 -15 -30z M120 120 q20 -5 25 15 q-5 20 -25 15 q-10 -15 0 -30z M75 130 q10 0 12 10 q-5 10 -12 2z" fill="#6cc24a"/>
            <g class="me"><circle cx="110" cy="48" r="9" fill="#ffc928" stroke="#13213a" stroke-width="2.5"/><text x="110" y="35" text-anchor="middle" class="svg-small" fill="#fff">You</text></g></g>
          <path d="M110 48 A62 62 0 0 1 110 172 Z" fill="#000" opacity=".45" pointer-events="none"/>
          <text x="8" y="16" class="svg-small" fill="#ffc928">☀️ Sunlight →</text>
        </svg>
        <div class="dn-sky"><svg viewBox="0 0 220 160" class="lab-svg"><rect class="sky" width="220" height="160" rx="14"/><g class="sunsky"><circle r="14" fill="#ffc928" stroke="#c98a00" stroke-width="2"/></g><text class="stars" x="20" y="30" font-size="14" fill="#fff">✦  ·  ✧   ·   ✦  ·</text><rect y="120" width="220" height="40" fill="#6cc24a"/><g transform="translate(110 120)"><rect x="-3" y="-34" width="6" height="34" fill="#8a5a2b"/><circle cy="-40" r="14" fill="#2f9a46"/></g><path class="shadow" fill="rgb(19 33 58 / .35)"/></svg>
          <p class="dn-time"><b>Noon</b></p></div></div>`;
      root.append(stage, ctl);
      const spin = stage.querySelector(".spin"), svg = stage.querySelector(".dn-earth"), sky = stage.querySelector(".sky"), ss = stage.querySelector(".sunsky"), sh = stage.querySelector(".shadow"), st = stage.querySelector(".stars"), tm = stage.querySelector(".dn-time b");
      function hourOf(a) { return ((a / 360) * 24 + 12) % 24; } // ang 0 = you face the Sun = noon
      function render() {
        spin.setAttribute("transform", `rotate(${ang - 90} 110 110)`);
        // the dot starts on the right side facing... use: ang 0 → noon facing Sun on left
        const h = hourOf(ang), day = h > 6 && h < 18;
        const label = h < 5 || h >= 21 ? "Night 🌙" : h < 7 ? "Sunrise 🌅" : h < 11 ? "Morning" : h < 13 ? "Noon ☀️" : h < 17 ? "Afternoon" : "Sunset 🌇";
        tm.textContent = label;
        svg.setAttribute("aria-valuenow", Math.round(h));
        svg.setAttribute("aria-valuetext", label);
        sky.setAttribute("fill", day ? (h < 8 || h > 16 ? "#ffb36b" : "#8fd0ff") : "#1b2647");
        st.setAttribute("opacity", day ? 0 : 1);
        const sa = ((h - 6) / 12) * Math.PI; // 0 at sunrise, PI at sunset
        const sx = 110 - Math.cos(sa) * 95, sy = 120 - Math.sin(sa) * 100;
        ss.setAttribute("transform", `translate(${sx} ${sy})`); ss.setAttribute("opacity", day ? 1 : 0);
        if (day) { const len = Math.min(100, 34 / Math.max(0.12, Math.tan(Math.max(0.05, Math.sin(sa) * 1.2)))); const dir = sx < 110 ? 1 : -1; sh.setAttribute("d", `M107 120 L113 120 L${110 + dir * len} 126 L${110 + dir * len} 124 Z`); }
        else sh.setAttribute("d", "");
      }
      function turn(d) {
        ang = (ang + d + 360) % 360; total += Math.abs(d); render();
        if (total >= 360 && !turn.done) { turn.done = true; api.found(); api.coach("One full spin is one whole day: 24 hours! The Sun never moved. Earth did."); }
      }
      // the "You" dot starts on the Sun side: rotate so it faces left
      ang = 0; spin.setAttribute("transform", "rotate(-90 110 110)");
      function angleAt(e) { const r = svg.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; }
      svg.addEventListener("pointerdown", (e) => { dragging = true; lastA = angleAt(e); svg.setPointerCapture(e.pointerId); });
      svg.addEventListener("pointermove", (e) => { if (!dragging) return; const a = angleAt(e); let d = a - lastA; if (d > 180) d -= 360; if (d < -180) d += 360; lastA = a; turn(d); });
      svg.addEventListener("pointerup", () => { dragging = false; });
      svg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowUp") { turn(15); e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { turn(-15); e.preventDefault(); } });
      const b = el("button", { cls: "btn go", type: "button" }, "🔄 Spin one hour");
      b.addEventListener("click", () => turn(15));
      ctl.append(b, el("p", { cls: "lab-hint" }, "Drag the Earth around in a circle, or tap Spin. Watch your sky and the tree's shadow."));
      render();
    },
  });

  // ------------------------------------------------------------- Moon Phases
  add({
    id: "moon", world: "space", icon: "🌙", title: "Moon Phase Finder",
    std: "NSF syllabus: phases of the moon",
    wonder: "Some nights the Moon is a round, bright ball. Other nights it's a thin smile, or you can't see it at all. Is something eating the Moon?",
    predict: { q: "Why does the Moon seem to change shape?", options: ["We see different amounts of its sunny side as it goes around Earth", "Earth's shadow covers part of it", "Clouds hide part of it"], answer: 0 },
    explain: "The Sun always lights up half of the Moon. As the Moon travels around Earth, about once a month, we see different amounts of that bright half. When the Moon is between Earth and the Sun, we see the dark side: a NEW moon. When Earth is between, we see the whole bright side: a FULL moon. In between come crescents, quarters and gibbous moons. Earth's shadow only covers the Moon during a lunar eclipse.",
    home: "Look at the Moon every clear night for two weeks and draw its shape. Do you see it growing (waxing) or shrinking (waning)?",
    facts: ["sp14", "sp15", "sp16", "sp18"],
    mount(root, api) {
      let a = 180; const seen = new Set();
      const NAMES = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
      const stage = el("div", { cls: "lab-stage dn" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      stage.innerHTML = `<div class="dn-grid">
        <svg viewBox="0 0 240 240" class="lab-svg orbit" aria-hidden="true">
          <rect width="240" height="240" rx="18" fill="#13213a"/>
          <text x="8" y="20" class="svg-small" fill="#ffc928">☀️ Sunlight →</text>
          <circle cx="120" cy="120" r="80" fill="none" stroke="#3d5070" stroke-dasharray="4 6"/>
          <circle cx="120" cy="120" r="22" fill="#3aa0ec" stroke="#fff" stroke-width="2"/><path d="M120 98 a22 22 0 0 1 0 44z" fill="#000" opacity=".45"/>
          <g class="m"><circle r="13" fill="#d8dde6"/><path d="M0 -13 a13 13 0 0 1 0 26z" fill="#000" opacity=".6"/></g>
        </svg>
        <div class="moon-view"><svg viewBox="0 0 160 160" class="lab-svg"><rect width="160" height="160" rx="14" fill="#1b2647"/><g class="phase" transform="translate(80 80)"></g></svg>
          <p class="dn-time"><b>Full moon</b></p><p class="lab-hint">What you see from Earth</p></div></div>`;
      const m = stage.querySelector(".m"), ph = stage.querySelector(".phase"), nm = stage.querySelector(".dn-time b");
      function phasePath(f) {
        // f = 0 new → 0.5 full → 1 new. Lit fraction drawn as two arcs.
        const r = 50, k = Math.cos(f * 2 * Math.PI); // 1 new, -1 full
        const waxing = f < 0.5;
        const rx = Math.abs(k) * r;
        const sweepOuter = waxing ? 1 : 0;
        const sweepInner = k > 0 ? (waxing ? 0 : 1) : (waxing ? 1 : 0);
        return `<circle r="${r}" fill="#2a3352"/><path d="M0 ${-r} A${r} ${r} 0 0 ${sweepOuter} 0 ${r} A${rx} ${r} 0 0 ${sweepInner} 0 ${-r}Z" fill="#f3f0d8"/>`;
      }
      function render() {
        const rad = a * Math.PI / 180;
        // Sun shines from the left. Moon at angle 180 (left) = between Earth and Sun = new.
        m.setAttribute("transform", `translate(${120 + Math.cos(rad) * 80} ${120 + Math.sin(rad) * 80})`);
        const f = (((a - 180) / 360) % 1 + 1) % 1;
        // moving counter-clockwise on screen (decreasing angle) = moon's real path; map so f grows as it orbits
        const phase = (1 - f) % 1;
        ph.innerHTML = phasePath(phase);
        const idx = Math.round(phase * 8) % 8;
        nm.textContent = NAMES[idx]; seen.add(idx);
        if (seen.has(0) && seen.has(4) && seen.size >= 5 && !render.done) { render.done = true; api.found(); api.coach("You found new, full and the in-between moons. The Moon didn't change. Your view of its sunny side did!"); }
      }
      const s = el("input", { type: "range", min: "0", max: "359", value: "0", "aria-label": "Move the Moon around Earth" });
      s.addEventListener("input", () => { a = (180 - +s.value + 360) % 360; render(); });
      const lab = el("label", { cls: "slider" }, "<span>🌙 Move the Moon around Earth</span>"); lab.append(s);
      ctl.append(lab);
      a = 0; s.value = 180; render();
    },
  });
})();
