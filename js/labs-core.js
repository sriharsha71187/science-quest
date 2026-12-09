/* Science Quest — lab framework.
 * Every lab follows Predict → Test → Explain:
 *   wonder   a puzzling question (the phenomenon) read aloud to open the lab
 *   predict  he commits to a guess before touching anything, so a surprise
 *            result confronts the misconception instead of sliding past it
 *   mount    the hands-on simulation. It calls api.found() once he has
 *            gathered enough evidence, which unlocks "I found out!"
 *   explain  what scientists know, in kid words, then a try-at-home idea
 *   facts    bank question ids asked right after, to lock the idea in
 *
 * api: found(), coach(text) shows (and reads) a tip in the lab, sfx(name),
 *      track(fn) registers cleanup for timers/animation frames.
 */
window.LABS = [];
window.Lab = (function () {
  function add(def) { window.LABS.push(def); }
  // tiny helpers shared by labs
  const svgNS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, html) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === "on") for (const ev in attrs.on) n.addEventListener(ev, attrs.on[ev]);
      else if (k === "cls") n.className = attrs.cls;
      else n.setAttribute(k, attrs[k]);
    }
    if (html != null) n.innerHTML = html;
    return n;
  }
  function chips(items, cur, onPick, opts) {
    opts = opts || {};
    const wrap = el("div", { cls: "chips" + (opts.cls ? " " + opts.cls : ""), role: "group", "aria-label": opts.label || "choices" });
    items.forEach((it, i) => {
      const b = el("button", { cls: "chip" + ((Array.isArray(cur) ? cur.includes(i) : cur === i) ? " on" : ""), type: "button", "aria-pressed": String(Array.isArray(cur) ? cur.includes(i) : cur === i) }, it);
      b.addEventListener("click", () => onPick(i));
      wrap.appendChild(b);
    });
    return wrap;
  }
  function anim(api, fn) {
    let id = 0, stopped = false, last = performance.now();
    const loop = (t) => { if (stopped) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (fn(dt, t) !== false) id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    const stop = () => { stopped = true; cancelAnimationFrame(id); };
    api.track(stop);
    return stop;
  }
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return { add, el, chips, anim, svgNS, reduced };
})();
