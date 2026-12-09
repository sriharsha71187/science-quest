/* Science Quest — what the app remembers, in this browser only.
 * Per module: how far he got and whether he finished it. Nothing is scored.
 * Key "sq.modules.v1"; add fields rather than renaming them.
 */
window.Store = (function () {
  const KEY = "sq.modules.v1";
  let S = load();
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { mods: {}, last: null }; } catch (e) { return { mods: {}, last: null }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function mod(id) { return S.mods[id] || null; }
  function open(id) { S.mods[id] = Object.assign({ step: 0, done: false, visits: 0 }, S.mods[id]); S.mods[id].visits++; S.last = id; save(); }
  function step(id, n) { const m = S.mods[id]; if (m && n > m.step) { m.step = n; save(); } }
  function finish(id, guessedRight) { const m = S.mods[id] || {}; m.done = true; m.guessedRight = !!guessedRight; m.doneAt = Date.now(); S.mods[id] = m; save(); }
  const FACT = {};
  for (const t of window.SQ_DATA.TOPICS) for (const [id, tier, q, a, d, x] of t.facts) FACT[id] = { id, tier, q, a, d, x };
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  return { mod, open, step, finish, last: () => S.last, all: () => S.mods, FACT, shuffle };
})();
