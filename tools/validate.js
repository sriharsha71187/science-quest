#!/usr/bin/env node
/* Science Quest content validator. Run from the repo root: node tools/validate.js
 * Loads the real app files in Node and blocks a deploy that would break a
 * question, a lab, or orphan saved progress (a fact id that disappears).
 */
"use strict";
global.window = {};
global.localStorage = { getItem: () => null, setItem: () => {} };
global.performance = { now: () => 0 };
const fs = require("fs"), path = require("path");
const js = path.join(__dirname, "..", "js");
for (const f of ["data.js", "store.js", "sq3d.js", "labs-core.js", "labs-life.js", "labs-earth.js", "labs-matter.js", "labs-energy.js", "labs-3d.js", "labs3d-earth.js", "labs3d-energy.js", "labs3d-life.js", "labs3d-matter.js", "labs-more.js", "labs-space.js", "labs-wild.js", "labs-make.js", "modules.js"])
  eval(fs.readFileSync(path.join(js, f), "utf8"));
const D = window.SQ_DATA, LABS = window.LABS, GUIDE = window.MODULE_GUIDE, SHELVES = window.SHELVES;
const errors = [];
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const worlds = new Set(D.WORLDS.map((w) => w.id)), ids = new Set();
for (const t of D.TOPICS) {
  if (!worlds.has(t.world)) errors.push("topic in unknown world: " + t.id);
  for (const f of t.facts) {
    const [id, tier, q, a, d, x] = f;
    if (f.length !== 6) errors.push("fact needs 6 fields: " + id);
    if (ids.has(id)) errors.push("duplicate fact id: " + id);
    ids.add(id);
    if (!(tier >= 1 && tier <= 4)) errors.push("bad tier: " + id);
    if (!q || q.length < 8) errors.push("short question: " + id);
    if (!Array.isArray(d) || d.length !== 3) errors.push("needs 3 wrong choices: " + id);
    else {
      if (d.some((y) => norm(y) === norm(a))) errors.push("wrong choice equals answer: " + id);
      if (new Set(d.map(norm)).size !== 3) errors.push("duplicate wrong choices: " + id);
    }
    if (!x || x.length < 15) errors.push("missing explanation: " + id);
  }
}
// saved progress is keyed on fact ids: never drop one
const snapFile = path.join(__dirname, "fact-ids.json");
const snap = fs.existsSync(snapFile) ? JSON.parse(fs.readFileSync(snapFile, "utf8")) : [];
for (const id of snap) if (!ids.has(id)) errors.push("fact id removed (would orphan progress): " + id);
if (process.argv.includes("--write-ids")) fs.writeFileSync(snapFile, JSON.stringify([...ids].sort(), null, 0) + "\n");

const labIds = new Set();
for (const L of LABS) {
  if (labIds.has(L.id)) errors.push("duplicate lab id: " + L.id);
  labIds.add(L.id);
  for (const k of ["title", "icon", "wonder", "explain", "home"]) if (!L[k]) errors.push(`lab ${L.id} missing ${k}`);
  if (!worlds.has(L.world)) errors.push(`lab ${L.id} in unknown world`);
  if (!L.predict || !Array.isArray(L.predict.options) || !(L.predict.answer >= 0 && L.predict.answer < L.predict.options.length)) errors.push(`lab ${L.id} predict is broken`);
  if (typeof L.mount !== "function") errors.push(`lab ${L.id} has no mount()`);
  for (const id of L.facts || []) if (!ids.has(id)) errors.push(`lab ${L.id} points at unknown fact ${id}`);
}
// every lab is a lesson: on exactly one shelf, with a teaching guide
const shelved = SHELVES.flatMap((s) => s.labs);
for (const L of LABS) {
  if (shelved.filter((x) => x === L.id).length !== 1) errors.push(`lab ${L.id} must be on exactly one shelf`);
  const g = GUIDE[L.id];
  if (!g) { errors.push(`lab ${L.id} has no MODULE_GUIDE entry`); continue; }
  if (!g.look || !g.big || !(g.min > 0)) errors.push(`guide ${L.id} needs look, big and min`);
  if (!Array.isArray(g.words) || !g.words.length || g.words.some((w) => w.length !== 2)) errors.push(`guide ${L.id} needs key words [word, meaning]`);
  if (!L.facts || L.facts.length < 2) errors.push(`lab ${L.id} needs at least 2 think-about-it questions`);
}
for (const id of shelved) if (!LABS.some((l) => l.id === id)) errors.push(`shelf lists unknown lab ${id}`);
const tiers = [1, 2, 3, 4].map((t) => Object.values(window.Store.FACT).filter((f) => f.tier === t).length);
if (errors.length) { console.error(errors.join("\n")); console.error(`\n${errors.length} problem(s).`); process.exit(1); }
console.log(`OK: ${ids.size} questions (grade 1-4: ${tiers.join(" / ")}), ${LABS.length} lessons on ${SHELVES.length} shelves.`);
