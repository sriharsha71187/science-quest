/* Science Quest — a library of interactive science lessons.
 * Home is a bookshelf of modules. Each module is a short lesson he moves
 * through at his own pace:
 *   1 Wonder      a puzzle from real life
 *   2 Guess       he predicts before touching anything
 *   3 Explore     the hands-on simulation; Next unlocks once he has evidence
 *   4 Big idea    what scientists know, with tap-to-hear key words
 *   5 Think       two or three questions to reason through (not scored)
 *   6 Try it      a real experiment to do at home
 * No points, streaks or tests.
 */
(function () {
  const V = window.Voice, St = window.Store;
  const LAB = Object.fromEntries(window.LABS.map((l) => [l.id, l]));
  const G = window.MODULE_GUIDE, SHELVES = window.SHELVES;
  const SHELF_OF = {};
  for (const s of SHELVES) for (const id of s.labs) SHELF_OF[id] = s;
  const ORDER = SHELVES.flatMap((s) => s.labs);
  const app = document.getElementById("app");
  let cleanup = [];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const readAloud = () => localStorage.getItem("sq.read") !== "0";
  const say = (t) => { if (readAloud()) V.speak(t); };

  // ---------------------------------------------------------------- sounds
  let ac = null;
  function sfx(kind) {
    if (localStorage.getItem("sq.mute") === "1") return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const t = ac.currentTime;
    const tone = (f, at, dur, type, vol) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t + at);
      g.gain.setValueAtTime(vol || 0.08, t + at); g.gain.exponentialRampToValueAtTime(0.001, t + at + dur);
      o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + dur + 0.02);
    };
    ({
      good: () => { tone(660, 0, 0.12, "triangle"); tone(990, 0.09, 0.18, "triangle"); },
      bad: () => tone(240, 0, 0.2, "sine", 0.06),
      tick: () => tone(1200, 0, 0.03, "square", 0.02),
      clink: () => { tone(1500, 0, 0.08, "triangle"); tone(2000, 0.05, 0.1, "triangle", 0.05); },
      thud: () => tone(90, 0, 0.2, "sine", 0.25),
      whoosh: () => tone(420, 0, 0.35, "sawtooth", 0.02),
      sizzle: () => { for (let i = 0; i < 6; i++) tone(3000 + Math.random() * 2000, i * 0.03, 0.03, "square", 0.012); },
      rain: () => { for (let i = 0; i < 12; i++) tone(2500 + Math.random() * 3000, i * 0.05, 0.02, "square", 0.01); },
      win: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.22, "triangle", 0.08)),
      pop: () => tone(880, 0, 0.05, "sine", 0.07),
    }[kind] || (() => {}))();
  }
  function hear(text, label) {
    const b = el(`<button class="hear" type="button" aria-label="${label || "Read it to me"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="w" d="M16 8.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12"/></svg><span>Listen</span></button>`);
    b.addEventListener("click", () => { V.speak(text); b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 1200); });
    return b;
  }

  // ---------------------------------------------------------------- router
  function go(view, arg) {
    cleanup.forEach((f) => { try { f(); } catch (e) {} }); cleanup = [];
    V.hush();
    document.body.dataset.view = view;
    app.innerHTML = "";
    ({ home, lesson, settings })[view](arg || {});
    window.scrollTo(0, 0);
    const h = app.querySelector("h1");
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  // ---------------------------------------------------------------- home
  function teaser(L) { const parts = L.wonder.split(/(?<=[.?!])\s+/); return parts[parts.length - 1]; }
  function card(id, big) {
    const L = LAB[id], g = G[id], s = SHELF_OF[id], m = St.mod(id);
    const status = m && m.done ? `<span class="status done">✓ Explored</span>` : m ? `<span class="status going">Started</span>` : `<span class="status">${g.min} min</span>`;
    const c = el(`<button type="button" class="mcard${big ? " big" : ""}" style="--tint:${s.tint};--ink:${s.ink}">
      <span class="art" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="emo">${L.icon}</span></span>
      <span class="mtext"><span class="mtitle">${L.title}</span><span class="tease">${esc(big ? L.wonder : g.tease || teaser(L))}</span>${status}</span>${big ? `<span class="go-pill">${m && !m.done ? "Keep going" : "Start"} →</span>` : ""}</button>`);
    c.addEventListener("click", () => go("lesson", { id }));
    tilt(c);
    return c;
  }
  // cards lean toward the pointer, and the picture floats a little in front
  const fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function tilt(c) {
    if (!fine || window.Lab.reduced()) return;
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.setProperty("--ry", (x * 10).toFixed(2) + "deg"); c.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
      c.style.setProperty("--px", (x * 14).toFixed(1) + "px"); c.style.setProperty("--py", (y * 10).toFixed(1) + "px");
      c.style.setProperty("--gx", ((x + 0.5) * 100).toFixed(0) + "%"); c.style.setProperty("--gy", ((y + 0.5) * 100).toFixed(0) + "%");
    });
    c.addEventListener("pointerleave", () => { ["--rx", "--ry", "--px", "--py"].forEach((k) => c.style.removeProperty(k)); });
  }
  function home() {
    const all = St.all(), done = ORDER.filter((id) => all[id] && all[id].done).length;
    const head = el(`<header class="home-head"><div class="brand"><span class="logo" aria-hidden="true">🔬</span><span>Science Quest</span></div>
      <button class="ghost-btn" type="button" aria-label="Settings for grown-ups"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg></button></header>`);
    head.querySelector(".ghost-btn").addEventListener("click", () => go("settings"));
    app.append(head);
    const hero = el(`<section class="hero"><div class="hero-copy"><h1 class="hello">What do you want to explore?</h1>
      <p class="sub">${done ? `You've explored ${done} of ${ORDER.length}. Pick anything that makes you curious!` : "Every lesson is an experiment you run yourself. Pick anything that makes you curious!"}</p>
      <p class="hero-hint">Spin the island, then tap a place to visit it.</p></div><div class="hero-stage"></div></section>`);
    app.append(hero);
    const toShelf = (sid) => {
      const sec = document.getElementById("shelf-" + sid); if (!sec) return;
      sec.scrollIntoView({ behavior: window.Lab.reduced() ? "auto" : "smooth", block: "start" });
      sec.classList.remove("flash"); void sec.offsetWidth; sec.classList.add("flash"); sfx("pop");
    };
    const stageBox = hero.querySelector(".hero-stage");
    let stopIsland = null;
    if (window.Sq3D && window.Sq3D.ok() && window.Hero3D) { try { stopIsland = window.Hero3D.mount(stageBox, SHELVES, toShelf); } catch (e) { console.error(e); stageBox.innerHTML = ""; } }
    if (stopIsland) cleanup.push(stopIsland);
    else {
      hero.classList.add("flat"); hero.querySelector(".hero-hint").textContent = "Tap a shelf to jump to it.";
      SHELVES.forEach((s) => { const b = el(`<button type="button" class="itag flat" style="--tint:${s.tint};--ink:${s.ink}"><span aria-hidden="true">${s.icon}</span> ${s.name}</button>`); b.addEventListener("click", () => toShelf(s.id)); stageBox.append(b); });
    }

    const last = St.last(), lm = last && St.mod(last);
    const keep = lm && !lm.done;
    const featured = keep ? last : ORDER.find((id) => !(all[id] && all[id].done)) || ORDER[new Date().getDate() % ORDER.length];
    const feat = el(`<section class="feature" aria-label="${keep ? "Keep going" : "Try this one"}"><p class="eyebrow">${keep ? "Keep going" : "Try this one"}</p></section>`);
    feat.append(card(featured, true));
    app.append(feat);

    for (const s of SHELVES) {
      const sec = el(`<section class="shelf" id="shelf-${s.id}" style="--tint:${s.tint};--ink:${s.ink}"><h2><span class="shelf-icon" aria-hidden="true">${s.icon}</span>${s.name}</h2><div class="row"></div></section>`);
      s.labs.forEach((id) => sec.querySelector(".row").append(card(id)));
      app.append(sec);
    }
  }

  // ---------------------------------------------------------------- lesson
  const STEPS = ["Wonder", "Guess", "Explore", "Big idea", "Think", "Try it"];
  function lesson(arg) {
    const id = arg.id, L = LAB[id], g = G[id], s = SHELF_OF[id];
    document.body.style.setProperty("--tint", s.tint); document.body.style.setProperty("--ink", s.ink);
    St.open(id);
    let at = 0, guess = null, found = false, thinkDone = 0, simCleanup = [];
    const checks = (L.facts || []).map((f) => St.FACT[f]).filter(Boolean).slice(0, 3);
    const order = St.shuffle(L.predict.options.map((_, i) => i));

    const top = el(`<header class="ltop"><button class="close" type="button" aria-label="Back to all lessons">✕</button>
      <div class="ltitle"><span aria-hidden="true">${L.icon}</span> ${L.title}</div>
      <ol class="segs" aria-label="Lesson steps">${STEPS.map((n) => `<li><i></i><span>${n}</span></li>`).join("")}</ol></header>`);
    top.querySelector(".close").addEventListener("click", () => go("home"));
    const stage = el(`<div class="lstage"></div>`);
    const nav = el(`<nav class="lnav"><div class="lnav-in"><button class="back-btn" type="button">← Back</button><button class="next-btn" type="button">Next →</button></div></nav>`);
    const back = nav.querySelector(".back-btn"), next = nav.querySelector(".next-btn");
    app.append(top, stage, nav);
    back.addEventListener("click", () => show(at - 1));
    next.addEventListener("click", () => { if (at === STEPS.length - 1) { go("home"); return; } show(at + 1); });

    function stopSim() { simCleanup.forEach((f) => { try { f(); } catch (e) {} }); simCleanup = []; }
    cleanup.push(stopSim);
    function canNext() { return [true, guess != null, found, true, thinkDone >= checks.length, true][at]; }
    function refresh() {
      next.disabled = !canNext();
      back.hidden = at === 0;
      next.textContent = at === 0 ? "Let's find out →" : at === 1 && guess == null ? "Pick a guess" : at === 2 ? (found ? "I figured it out →" : "Keep exploring…") : at === 4 && thinkDone < checks.length ? "Answer to go on" : at === STEPS.length - 1 ? "Back to all lessons" : "Next →";
      top.querySelectorAll(".segs li").forEach((li, i) => { li.className = i < at ? "past" : i === at ? "now" : ""; if (i === at) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    }
    function show(n) {
      if (n < 0) return;
      stopSim(); V.hush(); next.classList.remove("glow");
      const dir = n >= at ? "fwd" : "back";
      at = n; St.step(id, n);
      stage.innerHTML = ""; stage.className = "lstage s" + n; stage.dataset.dir = dir;
      void stage.offsetWidth; stage.classList.add("enter");
      [wonder, predict, explore, bigIdea, think, tryIt][n]();
      refresh();
      window.scrollTo({ top: 0 });
      const h = stage.querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }

    function wonder() {
      const w = el(`<section class="wonder"><div class="hero-art" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><span class="emo">${L.icon}</span></div>
        <div><p class="eyebrow">I wonder…</p><h1 class="wonder-q">${esc(L.wonder)}</h1></div></section>`);
      w.querySelector(".wonder-q").after(hear(L.wonder));
      stage.append(w);
      say(L.wonder);
    }
    function predict() {
      const p = el(`<section class="predict"><p class="eyebrow">What do you think?</p><h1>${esc(L.predict.q)}</h1><p class="hint">Scientists make a guess first, then test it. There's no wrong guess!</p><div class="guesses" role="radiogroup" aria-label="Your guess"></div></section>`);
      p.querySelector("h1").after(hear(L.predict.q + " " + order.map((i) => L.predict.options[i]).join(". ")));
      order.forEach((i, k) => {
        const b = el(`<button type="button" class="guess${guess === i ? " on" : ""}" role="radio" aria-checked="${guess === i}"><span class="dot" aria-hidden="true">${"ABC"[k]}</span><span>${esc(L.predict.options[i])}</span></button>`);
        b.addEventListener("click", () => {
          guess = i; sfx("pop");
          p.querySelectorAll(".guess").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
          refresh();
        });
        p.querySelector(".guesses").append(b);
      });
      stage.append(p);
      say(L.predict.q);
    }
    function explore() {
      found = false; refresh();
      const e = el(`<section class="explore"><div class="mission"><span class="m-icon" aria-hidden="true">🧪</span><div class="m-body"><p class="eyebrow">Your mission</p><p class="m-text">${esc(g.look)}</p></div></div>
        <div class="sim"></div><div class="tip" aria-live="polite" hidden><span class="tip-face" aria-hidden="true">💡</span><p></p></div></section>`);
      e.querySelector(".m-body").append(hear(g.look));
      stage.append(e);
      const tip = e.querySelector(".tip");
      const api = {
        found() { if (found) return; found = true; sfx("win"); refresh(); next.classList.add("glow"); },
        coach(t) { tip.hidden = false; tip.querySelector("p").textContent = t; tip.classList.remove("in"); void tip.offsetWidth; tip.classList.add("in"); say(t); },
        sfx, track(fn) { simCleanup.push(fn); },
      };
      try { L.mount(e.querySelector(".sim"), api); } catch (err) { console.error(err); api.found(); }
      say(g.look);
    }
    function bigIdea() {
      const right = guess === L.predict.answer;
      const b = el(`<section class="bigidea">
        <div class="guess-back ${right ? "yes" : "hmm"}"><span class="gb-icon" aria-hidden="true">${right ? "🎯" : "🤯"}</span><p>${right ? `<b>Your guess was right!</b> ${esc(L.predict.options[guess])}.` : `<b>Surprise!</b> You guessed “${esc(L.predict.options[guess])}”. The experiment showed: <b>${esc(L.predict.options[L.predict.answer])}</b>. Changing your mind because of evidence is what real scientists do.`}</p></div>
        <p class="eyebrow">The big idea</p><h1 class="big">${esc(g.big)}</h1>
        <p class="explain">${esc(L.explain).replace(/\b([A-Z]{3,}(?:\s[A-Z]{3,})?)\b/g, (m) => `<strong>${m.toLowerCase()}</strong>`)}</p>
        <h2 class="kw-h">Key words <small>Tap to learn</small></h2><div class="kws"></div></section>`);
      b.querySelector(".big").after(hear(g.big + " " + L.explain));
      g.words.forEach(([w, d]) => {
        const k = el(`<button type="button" class="kw" aria-expanded="false"><span class="kw-w">${w}</span><span class="kw-d">${esc(d)}</span></button>`);
        k.addEventListener("click", () => { const o = !k.classList.contains("open"); k.classList.toggle("open", o); k.setAttribute("aria-expanded", o); if (o) V.speak(w + ". " + d); });
        b.querySelector(".kws").append(k);
      });
      stage.append(b);
      say(g.big);
    }
    function think() {
      thinkDone = 0;
      const t = el(`<section class="think"><p class="eyebrow">Think about it</p><h1>Use what you found out</h1><div class="qs"></div></section>`);
      stage.append(t);
      checks.forEach((f, qi) => {
        const opts = St.shuffle([f.a].concat(f.d));
        const q = el(`<div class="q"${qi ? " hidden" : ""}><p class="q-n">Question ${qi + 1} of ${checks.length}</p><p class="q-text">${esc(f.q)}</p><div class="opts"></div><div class="why" hidden></div></div>`);
        q.querySelector(".q-text").after(hear(f.q + " " + opts.join(". ")));
        let tries = 0;
        opts.forEach((o) => {
          const b = el(`<button type="button" class="opt"><span>${esc(o)}</span></button>`);
          b.addEventListener("click", () => {
            if (q.dataset.done) return;
            const ok = o === f.a; tries++;
            const w = q.querySelector(".why");
            if (!ok && tries < 2) {
              b.classList.add("no"); b.disabled = true; sfx("bad");
              b.insertAdjacentHTML("beforeend", `<span class="mark" aria-hidden="true">✕</span>`);
              w.hidden = false; w.className = "why hmm"; w.innerHTML = `<p>Hmm, not that one. Think about what you saw, and try again!</p>`;
              return;
            }
            q.dataset.done = "1"; sfx(ok ? "good" : "bad");
            q.querySelectorAll(".opt").forEach((x, j) => { x.disabled = true; if (opts[j] === f.a) { x.classList.add("yes"); x.insertAdjacentHTML("beforeend", `<span class="mark" aria-hidden="true">✓</span>`); } });
            w.hidden = false; w.className = "why " + (ok ? "yes" : "show");
            w.innerHTML = `<p><b>${ok ? "Yes!" : "Here's the answer: " + esc(f.a) + "."}</b> ${esc(f.x)}</p>`;
            w.append(hear((ok ? "Yes! " : "The answer is " + f.a + ". ") + f.x));
            say((ok ? "Yes! " : "The answer is " + f.a + ". ") + f.x);
            thinkDone++;
            const nq = t.querySelectorAll(".q")[qi + 1];
            if (nq) { const nb = el(`<button type="button" class="soft-btn">Next question ↓</button>`); nb.addEventListener("click", () => { nb.remove(); nq.hidden = false; nq.scrollIntoView({ behavior: "smooth", block: "start" }); }); w.after(nb); }
            refresh();
          });
          q.querySelector(".opts").append(b);
        });
        t.querySelector(".qs").append(q);
      });
    }
    function tryIt() {
      St.finish(id, guess === L.predict.answer);
      sfx("win");
      const nextId = ORDER[(ORDER.indexOf(id) + 1) % ORDER.length], nl = LAB[nextId], ns = SHELF_OF[nextId];
      const t = el(`<section class="tryit"><div class="badge" aria-hidden="true"><span class="emo">${L.icon}</span><span class="check">✓</span></div>
        <p class="eyebrow">You explored</p><h1>${L.title}</h1><p class="big-recap">${esc(g.big)}</p>
        <div class="home-card"><p class="eyebrow">🏠 Try it for real</p><p>${esc(L.home)}</p></div>
        <button type="button" class="up-next" style="--tint:${ns.tint};--ink:${ns.ink}"><span class="emo" aria-hidden="true">${nl.icon}</span><span class="un-t"><small>Up next</small><b>${nl.title}</b></span><span aria-hidden="true">→</span></button></section>`);
      t.querySelector(".home-card").append(hear(L.home));
      t.querySelector(".up-next").addEventListener("click", () => go("lesson", { id: nextId }));
      stage.append(t);
      say("You explored " + L.title + "! Here's something to try for real. " + L.home);
    }
    show(0);
  }

  // ---------------------------------------------------------------- settings
  function settings() {
    const all = St.all();
    const s = el(`<section class="settings"><header class="ltop simple"><button class="close" type="button" aria-label="Back to all lessons">✕</button><div class="ltitle">For grown-ups</div></header>
      <h1>Settings</h1>
      <div class="panel"><label class="tog"><input type="checkbox" class="read" ${readAloud() ? "checked" : ""}><span>Read lessons aloud automatically</span></label>
      <label class="tog"><input type="checkbox" class="mute" ${localStorage.getItem("sq.mute") === "1" ? "checked" : ""}><span>Mute sound effects</span></label>
      <label class="field"><span>Reading voice</span><select class="voice"><option value="">Best on this device</option>${V.voices().map((v) => `<option ${V.getPref() === v.name ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select></label></div>
      <h2>Lessons</h2><div class="panel"><ul class="done-list">${ORDER.map((id) => { const m = all[id]; return `<li><span>${LAB[id].icon} ${LAB[id].title}</span><span class="st ${m && m.done ? "ok" : ""}">${m && m.done ? (m.guessedRight ? "✓ Explored" : "✓ Explored, guess surprised him") : m ? "Started" : "Not yet"}</span></li>`; }).join("")}</ul></div>
      <p class="fine">Lessons cover grade 1–4 science topics from the Next Generation Science Standards that Washington uses. Progress stays in this browser. No ads, no tracking, no accounts.</p>
      <button type="button" class="soft-btn reset">Start all lessons fresh</button></section>`);
    s.querySelector(".close").addEventListener("click", () => go("home"));
    s.querySelector(".read").addEventListener("change", (e) => localStorage.setItem("sq.read", e.target.checked ? "1" : "0"));
    s.querySelector(".mute").addEventListener("change", (e) => localStorage.setItem("sq.mute", e.target.checked ? "1" : "0"));
    s.querySelector(".voice").addEventListener("change", (e) => { V.setPref(e.target.value); V.speak("Hi! I'll read to you like this."); });
    s.querySelector(".reset").addEventListener("click", () => { if (confirm("Clear which lessons have been explored?")) { localStorage.removeItem("sq.modules.v1"); location.reload(); } });
    app.append(s);
  }

  // ---------------------------------------------------------------- boot
  const hashId = location.hash.slice(1);
  go(LAB[hashId] ? "lesson" : "home", { id: hashId });
  window.SQ = { go };
})();
