/* Science Quest — Living Things and My Body labs. */
(function () {
  const { add, el, chips, anim } = window.Lab;

  // ---------------------------------------------------------------- Sprout Lab
  add({
    id: "sprout", world: "life", icon: "🌱", title: "Sprout Lab",
    std: "NGSS 2-LS2-1",
    wonder: "A plant left in a dark closet looked strange after a week. What do plants really need to grow?",
    predict: { q: "Which bean plant will grow best?", options: ["Sun and water", "Water, but in a dark closet", "Sun, but no water"], answer: 0 },
    explain: "Plants need both light and water. In the dark, a plant grows tall, thin and pale yellow as it stretches to find light, then it gets weak. Without water, it wilts and dries up. A fair test changes just ONE thing at a time, so you know what made the difference.",
    home: "Grow two bean seeds in wet paper towels inside clear cups. Put one in a sunny window and one in a dark cupboard. Check them every day for a week.",
    facts: ["pl2", "pl11", "pl14", "th4"],
    mount(root, api) {
      const pots = [{ sun: true, water: true }, { sun: false, water: true }, { sun: true, water: false }];
      let day = 0, growing = false, runs = 0;
      const stage = el("div", { cls: "lab-stage" });
      const ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function plant(p, d) {
        const t = d / 7;
        if (d === 0) return `<ellipse cx="0" cy="-2" rx="7" ry="5" fill="#8a5a2b"/>`;
        let h, col, lean = 0, leaves = 2, droop = 0;
        if (p.sun && p.water) { h = 20 + 90 * t; col = "#2f9a46"; leaves = 2 + Math.floor(t * 4); }
        else if (!p.sun && p.water) { h = 25 + 115 * t; col = t > 0.6 ? "#d9cf6a" : "#9ccf5a"; leaves = 1 + Math.floor(t * 2); }
        else if (p.sun && !p.water) { h = 18 + 12 * Math.min(t, 0.3); col = t > 0.4 ? "#a07a3a" : "#7fb04a"; droop = Math.min(1, t * 1.6); leaves = 2; }
        else { h = t > 0.2 ? 10 : 0; col = "#9a8060"; droop = 1; leaves = h ? 1 : 0; }
        let s = `<path d="M0 0 C ${lean} ${-h * 0.4}, ${droop * 14} ${-h * 0.8}, ${droop * 22} ${-h + droop * h * 0.4}" stroke="${col}" stroke-width="${p.sun && p.water ? 5 : 3}" fill="none" stroke-linecap="round"/>`;
        for (let i = 0; i < leaves; i++) {
          const y = -h * (0.35 + 0.6 * (i / Math.max(1, leaves))), side = i % 2 ? 1 : -1, sz = p.sun && p.water ? 13 : 8;
          s += `<ellipse cx="${side * sz * 0.9 + droop * 10}" cy="${y + droop * 10}" rx="${sz}" ry="${sz * 0.45}" fill="${col}" transform="rotate(${side * (-25 + droop * 60)} ${side * sz * 0.9 + droop * 10} ${y + droop * 10})"/>`;
        }
        return s;
      }
      function draw() {
        stage.innerHTML = `<svg viewBox="0 0 360 230" class="lab-svg" role="img" aria-label="Three pots on day ${day}">
          <rect x="0" y="0" width="360" height="230" rx="18" fill="#e9f6ff"/>
          ${pots.map((p, i) => {
            const x = 60 + i * 120;
            return `<g transform="translate(${x} 0)">
              <rect x="-52" y="32" width="104" height="144" rx="12" fill="${p.sun ? "#fff6c9" : "#2b3550"}" opacity="${p.sun ? 1 : 0.92}"/>
              ${p.sun ? `<circle cx="34" cy="52" r="13" fill="#ffc928" stroke="#c98a00" stroke-width="2"/>` : `<text x="26" y="58" font-size="18">🌑</text>`}
              ${p.water ? `<text x="-46" y="58" font-size="18">💧</text>` : `<text x="-46" y="58" font-size="18" opacity=".5">🚫</text>`}
              <g transform="translate(0 170)">${plant(p, day)}</g>
              <path d="M-30 170 h60 l-8 40 h-44 z" fill="#c8643b" stroke="#13213a" stroke-width="2.5" stroke-linejoin="round"/>
              <rect x="-34" y="164" width="68" height="10" rx="3" fill="#a84f2b" stroke="#13213a" stroke-width="2.5"/>
              <text x="0" y="226" text-anchor="middle" class="svg-label">Pot ${"ABC"[i]}</text>
            </g>`;
          }).join("")}
          <text x="180" y="24" text-anchor="middle" class="svg-label">Day ${day}</text>
        </svg>`;
        ctl.innerHTML = "";
        pots.forEach((p, i) => {
          const row = el("div", { cls: "lab-row" });
          row.append(el("b", {}, "Pot " + "ABC"[i]));
          row.append(chips(["☀️ Sun", "🌑 Dark"], p.sun ? 0 : 1, (k) => { if (growing) return; p.sun = k === 0; day = 0; draw(); }, { label: "light for pot " + "ABC"[i] }));
          row.append(chips(["💧 Water", "🚫 No water"], p.water ? 0 : 1, (k) => { if (growing) return; p.water = k === 0; day = 0; draw(); }, { label: "water for pot " + "ABC"[i] }));
          ctl.append(row);
        });
        const go = el("button", { cls: "btn go", type: "button" }, day ? "↺ Plant again" : "▶ Grow for 7 days");
        go.addEventListener("click", grow);
        ctl.append(go);
      }
      function grow() {
        if (growing) return;
        if (day) { day = 0; draw(); return; }
        growing = true; let t = 0;
        anim(api, (dt) => {
          t += dt; const d = Math.min(7, Math.floor(t * 2.2));
          if (d !== day) { day = d; draw(); api.sfx("tick"); }
          if (day >= 7) {
            growing = false; runs++; draw();
            const kinds = new Set(pots.map((p) => (p.sun ? "s" : "d") + (p.water ? "w" : "n")));
            if (kinds.size >= 2) api.found();
            api.coach(kinds.size === 1 ? "All three pots got the same thing. Try changing one pot!"
              : "Look closely: which pot is tall AND green? Which is pale, and which is droopy?");
            return false;
          }
        });
      }
      draw();
    },
  });

  // ---------------------------------------------------------- Food Chain lab
  add({
    id: "foodchain", world: "life", icon: "🐍", title: "Food Chain Builder",
    std: "NSF syllabus: food chains and webs",
    wonder: "Every living thing needs energy. A hawk never eats grass, so how does the Sun's energy get all the way to a hawk?",
    predict: { q: "If all the frogs in a meadow disappeared, what would happen to the grasshoppers?", options: ["There would be more grasshoppers", "There would be fewer grasshoppers", "Nothing would change"], answer: 0 },
    explain: "Energy flows from the Sun to plants, then to the animals that eat them, and on up the chain. Every link matters. Take away the frogs and the grasshoppers have no one eating them, so there are more of them. Then they eat more grass, and the snakes go hungry. That's why protecting even small animals keeps a habitat healthy.",
    home: "Go outside and find a food chain: a bird eating a worm, a bee visiting a flower, a squirrel with a nut. Draw it with arrows.",
    facts: ["hb7", "hb8", "hb10", "hb18"],
    mount(root, api) {
      const CHAIN = [["☀️", "Sun"], ["🌾", "Grass"], ["🦗", "Grasshopper"], ["🐸", "Frog"], ["🐍", "Snake"], ["🦅", "Hawk"]];
      let built = [], frogs = true, pool = shuffleNot(CHAIN.map((_, i) => i));
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function shuffleNot(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
      function draw() {
        const done = built.length === CHAIN.length;
        stage.innerHTML = `<div class="chain" aria-live="polite">${CHAIN.map((c, i) => {
          const have = i < built.length;
          return (i ? `<span class="chain-arrow" aria-hidden="true">→</span>` : "") +
            `<span class="chain-slot${have ? " full" : ""}${!frogs && i === 3 && have ? " gone" : ""}">${have ? `<span class="chain-emo">${CHAIN[built[i]][0]}</span><small>${CHAIN[built[i]][1]}</small>` : "?"}</span>`;
        }).join("")}</div>
        ${done ? populations() : `<p class="lab-hint">Tap the cards in order: who gets eaten first? Start with where the energy comes from.</p>`}`;
        ctl.innerHTML = "";
        if (!done) {
          const row = el("div", { cls: "cards" });
          pool.filter((i) => !built.includes(i)).forEach((i) => {
            const b = el("button", { cls: "card-btn", type: "button" }, `<span class="chain-emo">${CHAIN[i][0]}</span>${CHAIN[i][1]}`);
            b.addEventListener("click", () => {
              if (i === built.length) { built.push(i); api.sfx("good"); if (built.length === CHAIN.length) api.coach("You built the chain! The arrows show where energy goes. Now try taking the frogs away."); }
              else { api.sfx("bad"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400); api.coach(i === 0 || built.length === 0 ? "Energy starts with the Sun!" : `Who eats the ${CHAIN[built[built.length - 1]][1].toLowerCase()}?`); }
              draw();
            });
            row.append(b);
          });
          ctl.append(row);
        } else {
          const b = el("button", { cls: "btn " + (frogs ? "berry" : "go"), type: "button" }, frogs ? "🐸 Take away the frogs" : "🐸 Bring the frogs back");
          b.addEventListener("click", () => {
            frogs = !frogs; draw();
            if (!frogs) { api.found(); api.coach("Watch the bars! Grasshoppers boom, grass shrinks, and snakes go hungry."); }
          });
          ctl.append(b);
        }
      }
      function populations() {
        const v = frogs ? { Grass: 80, Grasshopper: 50, Frog: 30, Snake: 18, Hawk: 8 } : { Grass: 30, Grasshopper: 92, Frog: 0, Snake: 6, Hawk: 5 };
        const emo = { Grass: "🌾", Grasshopper: "🦗", Frog: "🐸", Snake: "🐍", Hawk: "🦅" };
        return `<div class="bars" role="img" aria-label="How many of each">${Object.keys(v).map((k) =>
          `<div class="bar-row"><span>${emo[k]} ${k}</span><span class="bar"><i style="width:${v[k]}%;background:${k === "Frog" ? "#2fb24c" : "#2f86e6"}"></i></span></div>`).join("")}</div>`;
      }
      draw();
    },
  });

  // ------------------------------------------------------------- Beak Buffet
  add({
    id: "beaks", world: "life", icon: "🐦", title: "Beak Buffet",
    std: "NSF syllabus: adaptations (beaks)",
    wonder: "A hummingbird and a hawk are both birds, but their beaks look nothing alike. Why?",
    predict: { q: "Why do different birds have different beaks?", options: ["Each beak fits the food that bird eats", "Beaks change color with the seasons", "Older birds have bigger beaks"], answer: 0 },
    explain: "A beak is a tool, and each bird's beak is an adaptation that fits its food. Seed eaters have short, strong beaks to crack shells. Hummingbirds have long, thin beaks to reach nectar. Pelicans have pouches to scoop fish, and woodpeckers have chisels to drill for bugs.",
    home: "Try eating cereal with tweezers, a spoon and a clothespin. Which tool works best for which food?",
    facts: ["hb12", "hb13", "hb14", "pl19"],
    mount(root, api) {
      const BEAKS = [["🥜", "Nutcracker beak", "seeds"], ["🥤", "Long thin straw beak", "nectar"], ["🪣", "Scoop pouch beak", "fish"], ["🔨", "Chisel beak", "bugs"]];
      const FOODS = [["🌻", "Sunflower seeds", "seeds", "A finch cracks the shell. Crunch!"], ["🌺", "Nectar deep in a flower", "nectar", "A hummingbird sips the nectar. Slurp!"], ["🐟", "Fish in a lake", "fish", "A pelican scoops up the fish. Gulp!"], ["🪵", "Bugs inside a tree", "bugs", "A woodpecker drills for bugs. Tap tap tap!"]];
      let beak = null; const solved = new Set();
      const stage = el("div", { cls: "lab-stage" }), ctl = el("div", { cls: "lab-ctl" });
      root.append(stage, ctl);
      function draw(msg) {
        stage.innerHTML = `<p class="lab-hint">${msg || "Pick a beak, then tap the food it can eat."}</p>
          <div class="cards foods">${FOODS.map((f, i) => `<button class="card-btn food${solved.has(i) ? " won" : ""}" data-i="${i}" type="button"><span class="chain-emo">${f[0]}</span>${f[1]}${solved.has(i) ? " ✓" : ""}</button>`).join("")}</div>`;
        stage.querySelectorAll(".food").forEach((b) => b.addEventListener("click", () => {
          const i = +b.dataset.i;
          if (beak == null) { api.coach("First pick a beak below!"); return; }
          if (BEAKS[beak][2] === FOODS[i][2]) {
            solved.add(i); api.sfx("good"); draw(FOODS[i][3]);
            if (solved.size === FOODS.length) { api.found(); api.coach("Every beak found its food. Each one is an adaptation!"); }
          } else { api.sfx("bad"); draw(`The ${BEAKS[beak][1].toLowerCase()} can't get that food. Try another!`); }
        }));
        ctl.innerHTML = "";
        ctl.append(chips(BEAKS.map((b) => b[0] + " " + b[1]), beak, (k) => { beak = k; draw(); }, { label: "beaks" }));
      }
      draw();
    },
  });

  // ------------------------------------------------------------ Heartbeat lab
  add({
    id: "heart", world: "body", icon: "💓", title: "Heartbeat Lab",
    std: "NSF syllabus: heart, lungs, heart rate, exercise",
    wonder: "After you run a race, you can feel your heart thumping in your chest. Why does it do that?",
    predict: { q: "What happens to your heart when you exercise?", options: ["It beats faster", "It beats slower", "It stops to rest"], answer: 0 },
    explain: "Working muscles need more oxygen. Your lungs breathe faster to take in air, and your heart beats faster to pump oxygen-rich blood to your muscles. When you rest, your heart slows back down. Exercise makes your heart muscle stronger.",
    home: "Put two fingers on the side of your neck and count beats for 15 seconds, then multiply by 4. Do 20 jumping jacks and count again!",
    facts: ["bo1", "bo2", "bo13", "bo23"],
    mount(root, api) {
      let bpm = 85, effort = 0, peaked = false, t = 0, beatT = 0;
      const hist = [];
      const stage = el("div", { cls: "lab-stage heart-stage" }), ctl = el("div", { cls: "lab-ctl" });
      stage.innerHTML = `<div class="heart-wrap"><svg viewBox="0 0 100 90" class="heart-svg" aria-hidden="true"><path d="M50 84 C 10 56, 2 34, 14 18 C 26 4, 44 8, 50 22 C 56 8, 74 4, 86 18 C 98 34, 90 56, 50 84 Z" fill="#e2468a" stroke="#13213a" stroke-width="4"/><ellipse cx="30" cy="28" rx="8" ry="5" fill="#fff" opacity=".5"/></svg>
        <div class="bpm"><b>85</b><small>beats per minute</small></div><div class="runner" aria-hidden="true">🧍</div></div>
        <canvas class="graph" width="600" height="140" aria-label="heart rate graph"></canvas>`;
      root.append(stage, ctl);
      const heart = stage.querySelector(".heart-svg"), num = stage.querySelector(".bpm b"), runner = stage.querySelector(".runner");
      const cv = stage.querySelector("canvas"), g = cv.getContext("2d");
      const jump = el("button", { cls: "btn go big-tap", type: "button" }, "🤸 Tap fast to do jumping jacks!");
      jump.addEventListener("click", () => { effort = Math.min(1, effort + 0.09); runner.textContent = runner.textContent === "🤸" ? "🧍" : "🤸"; });
      ctl.append(jump, el("p", { cls: "lab-hint" }, "Then stop and rest. Watch the number and the line."));
      anim(api, (dt) => {
        t += dt; effort = Math.max(0, effort - dt * 0.12);
        const target = 85 + effort * 90;
        bpm += (target - bpm) * Math.min(1, dt * 0.6);
        num.textContent = Math.round(bpm);
        beatT += dt;
        if (beatT > 60 / bpm) { beatT = 0; heart.classList.remove("beat"); void heart.getBoundingClientRect(); heart.classList.add("beat"); }
        if (effort < 0.05 && runner.textContent !== "🧍") runner.textContent = "🧍";
        if (bpm > 140) peaked = true;
        if (peaked && bpm < 110 && !this_found) { this_found = true; api.found(); api.coach("You saw it race up and slow back down. Your heart works harder when your muscles do!"); }
        if (Math.floor(t * 4) !== hist.length) { hist.push(bpm); if (hist.length > 120) hist.shift(); drawGraph(); }
      });
      let this_found = false;
      function drawGraph() {
        const W = cv.width, H = cv.height;
        g.clearRect(0, 0, W, H);
        g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
        g.strokeStyle = "#d9e9f5"; g.lineWidth = 1;
        for (const v of [80, 120, 160]) { const y = H - (v - 60) / 130 * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.fillStyle = "#6f84a5"; g.font = "16px Andika, sans-serif"; g.fillText(v, 4, y - 3); }
        g.strokeStyle = "#e2468a"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath();
        hist.forEach((v, i) => { const x = W - (hist.length - 1 - i) * (W / 120), y = H - (v - 60) / 130 * H; i ? g.lineTo(x, y) : g.moveTo(x, y); });
        g.stroke();
      }
    },
  });
})();
