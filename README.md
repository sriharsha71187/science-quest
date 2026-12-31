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
shelf. Every lesson's experiment is a 3D model he can turn by dragging: a lit
spinning Earth, the Moon with a live view from Earth, a glass box of
particles, a water cycle diorama, a hill in a rainstorm, a drop tower, a ramp
and car, a circuit with flowing electricity, magnets, a flashlight and
shadow, vibrating strings, a seesaw, growing plants, an energy pyramid, bird
beaks, a beating heart, a stove and pan, and a material test stand.

Seven lessons were built in 3D from the start (`js/labs-more.js`): a life
cycle turntable, a fossil dig through rock layers, a tilted Earth orbiting the
Sun, the eight planets, a water tank for sink-or-float, a laser-and-mirror
puzzle with a prism, and a tug of war. Twenty-five more followed in `js/labs-space.js` (ten space and astronomy labs), `js/labs-wild.js` (living things, earth and weather) and `js/labs-make.js` (matter, forces and energy). Without WebGL the older labs fall back
to their original 2D version; the new ones show a short note instead.

three.js is vendored as `js/vendor/three.min.js`, trimmed to the classes
listed in `tools/three-entry.js`. Rebuild it with `tools/build-three.sh`.

## Lessons

50 lessons on five shelves:

- **Living Things:** Sprout Lab, Life Cycle Wheel, Bee Buddy, Food Chain Builder, Habitat Match, Hide and Seek, Beak Buffet, Heartbeat Lab, Bone Builder
- **Earth & Weather:** Water Cycle Machine, Stop the Mudslide, Fossil Dig, Volcano Lab, Shake Table, Weather Station
- **Space & Stars:** Day & Night Spinner, Moon Phase Finder, Season Maker, Eclipse Lineup, Planet Parade, How Big Is the Sun?, Moon Jump, Crater Maker, Mars Rover, Comet Chaser, Star Connect, Telescope Lookout, Rocket Launch, Orbit Launcher
- **Stuff & Changes:** Heat It Up, Cool It Down; Particle Party; Sugar Race; Mix & Separate; Sink or Float; Umbrella Engineer; Build It Again; Recycle Sorter
- **Pushes, Pulls & Energy:** Drop Tower, Ramp Race, Seesaw Balancer, Magnet Mystery, Tug of War, Bumper Carts, Pulley Power, Light It Up, Wind Power, Shadow Theater, Light Bender, Sound Strings, Wave Pool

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
- `js/sq3d.js`: the 3D helpers (`Sq3D.stage()` builds a lab diorama,
  `Sq3D.upgrade(id, mount3d)` swaps in a 3D lab and keeps the 2D one as
  `mount2d`). `js/hero3d.js` is the home island. The 3D labs live in
  `js/labs-3d.js`, `js/labs3d-*.js`, `js/labs-more.js`, `js/labs-space.js`, `js/labs-wild.js` and `js/labs-make.js`.
- `js/data.js`: the question bank used in "Think" steps, as
  `[id, grade, question, answer, [3 wrong choices], explanation]`.

Run `node tools/validate.js` before pushing (CI runs it too).

## License

MIT
