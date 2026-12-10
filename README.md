# 🔬 Science Quest

Interactive science lessons for a curious kid in grades 1–4. Every lesson is
an experiment he runs himself. No ads, no accounts, no tracking, no AI at
runtime, and free to host.

## How a lesson works

| Step | What happens |
|---|---|
| **Wonder** | A real-life puzzle ("Is the Sun really moving across the sky?") |
| **Guess** | He predicts before touching anything. There's no wrong guess. |
| **Explore** | A hands-on simulation with a mission. Next unlocks once he has gathered enough evidence. |
| **Big idea** | His guess compared with what the experiment showed, the one-sentence big idea, a short explanation, and tap-to-hear key words |
| **Think** | Two or three questions to reason through, with an explanation every time. Nothing is scored. |
| **Try it** | A real experiment to do at home, and what to explore next |

Everything can be read aloud (built-in browser speech).

## 3D

The home screen is a small 3D island he can spin, with one landmark per
shelf. Day & Night Spinner, Moon Phase Finder and Particle Party are real 3D
models: a lit, spinning Earth with "you" standing on it; the Moon orbiting
Earth with a live view of it from Earth; and a glass box of particles he can
turn around. Without WebGL these fall back to the original 2D versions.

three.js is vendored as `js/vendor/three.min.js`, trimmed to the classes
listed in `tools/three-entry.js`. Rebuild it with `tools/build-three.sh`.

## Lessons

- **Living Things:** Sprout Lab, Food Chain Builder, Beak Buffet, Heartbeat Lab
- **Earth & Sky:** Water Cycle Machine, Stop the Mudslide, Day & Night Spinner, Moon Phase Finder
- **Stuff & Changes:** Heat It Up, Cool It Down; Particle Party; Umbrella Engineer
- **Pushes, Pulls & Energy:** Drop Tower, Ramp Race, Seesaw Balancer, Magnet Mystery, Light It Up, Shadow Theater, Sound Strings

Topics follow the Next Generation Science Standards (grades 2–4, as used in
Washington State) and common elementary science topics.

## Running it

It's a static site with no build step.

- **Locally:** `python3 -m http.server` and open `http://localhost:8000`.
- **GitHub Pages:** the same setup as GeoBee Quest. Every push to `main` runs
  `.github/workflows/pages.yml`, which checks the code and content and then
  mirrors `main` to the `gh-pages` branch. Pages serves `gh-pages` at
  `https://sriharsha71187.github.io/science-quest/`.
- A lesson can be linked directly: `…/science-quest/#watercycle`.

## Editing

- `js/labs-*.js`: each simulation (`Lab.add({...})`): wonder, guess, the
  `mount()` simulation that calls `api.found()` once there's enough evidence,
  explanation, try-at-home idea, and linked question ids.
- `js/modules.js`: the shelves, and for each lesson the mission, the big idea,
  the key words and the card teaser.
- `js/sq3d.js`, `js/hero3d.js`, `js/labs-3d.js`: the 3D helpers, the home
  island, and the 3D versions of three labs.
- `js/data.js`: the question bank used in "Think" steps, as
  `[id, grade, question, answer, [3 wrong choices], explanation]`.

Run `node tools/validate.js` before pushing (CI runs it too).

## License

MIT
