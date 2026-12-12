/* Science Quest — module guide.
 * Turns each hands-on simulation (js/labs-*.js) into a short lesson:
 *   hook → predict → explore → big idea + key words → think about it → try at home
 * This file holds the teaching layer for each one: the shelf it sits on,
 * what to look for while exploring, the one-sentence big idea and the key
 * words (each with a kid-level meaning he can tap to hear).
 */
window.SHELVES = [
  { id: "living", name: "Living Things", icon: "🌱", tint: "#e3f4e1", ink: "#2d6a2a", labs: ["sprout", "lifecycle", "foodchain", "beaks", "heart"] },
  { id: "earth", name: "Earth & Sky", icon: "🌎", tint: "#fde9d6", ink: "#8a4a12", labs: ["watercycle", "erosion", "fossils", "daynight", "moon", "seasons", "planets"] },
  { id: "matter", name: "Stuff & Changes", icon: "🧊", tint: "#dcf1f4", ink: "#0d5f6b", labs: ["heat", "particles", "float", "umbrella"] },
  { id: "forces", name: "Pushes, Pulls & Energy", icon: "⚡", tint: "#ece6fb", ink: "#4f2f9e", labs: ["drop", "ramp", "lever", "magnet", "tug", "circuit", "shadow", "mirrors", "sound"] },
];

window.MODULE_GUIDE = {
  sprout: {
    tease: "What do plants really need to grow?",
    min: 6, look: "Give the three pots different amounts of sun and water, then grow them for a week.",
    big: "Plants need both light and water to grow strong.",
    words: [["germinate", "When a seed starts to grow and pokes out a tiny root."], ["fair test", "An experiment where you change only one thing, so you know what made the difference."], ["photosynthesis", "How a plant makes its own food from sunlight, water and air."]],
  },
  foodchain: {
    tease: "How does the Sun's energy reach a hawk?",
    min: 6, look: "Build the chain from the Sun to the hawk, then see what happens without frogs.",
    big: "Energy passes from the Sun to plants to animals, so every living thing in a chain depends on the others.",
    words: [["producer", "A living thing, like a plant, that makes its own food from sunlight."], ["consumer", "An animal that gets energy by eating plants or other animals."], ["predator", "An animal that hunts other animals for food."], ["prey", "An animal that gets hunted."]],
  },
  beaks: {
    tease: "Why don't all birds have the same beak?",
    min: 5, look: "Match each bird's beak to the food it can eat.",
    big: "A bird's beak is shaped like a tool for the food it eats.",
    words: [["adaptation", "A body part or behavior that helps a living thing survive where it lives."], ["nectar", "Sweet juice inside flowers."]],
  },
  heart: {
    tease: "Why does your heart thump after a race?",
    min: 5, look: "Tap fast to exercise, then stop and rest. Watch the number and the line.",
    big: "Your heart beats faster when you exercise to send more oxygen to your muscles.",
    words: [["heart rate", "How many times your heart beats in one minute."], ["oxygen", "A gas in the air that every part of your body needs."], ["pulse", "The beat you can feel in your neck or wrist as your heart pumps."]],
  },
  watercycle: {
    tease: "Where does rain come from?",
    min: 7, look: "Turn up the Sun, fill a cloud, then blow it over the mountain. Light up all four steps.",
    big: "Earth's water goes around and around: it evaporates, makes clouds, falls as rain and flows back to the sea.",
    words: [["evaporate", "When liquid water turns into an invisible gas called water vapor."], ["condense", "When water vapor cools and turns back into tiny drops."], ["precipitation", "Water falling from clouds: rain, snow, sleet or hail."]],
  },
  erosion: {
    tease: "How do you stop a hill from washing away?",
    min: 6, look: "Make a rainstorm on a bare hill, then on a hill with plants or a wall. Compare.",
    big: "Wind and water wear land away, and plant roots help hold soil in place.",
    words: [["erosion", "When water or wind carries soil and rock to a new place."], ["weathering", "When rock slowly breaks into smaller pieces."], ["sediment", "Bits of sand, mud and rock that water carries and drops."]],
  },
  daynight: {
    tease: "Is the Sun really moving across the sky?",
    min: 5, look: "Spin the Earth all the way around and watch your sky change.",
    big: "Day and night happen because Earth spins, not because the Sun moves.",
    words: [["rotation", "Spinning around like a top. Earth rotates once every 24 hours."], ["axis", "The invisible line Earth spins around, from the North Pole to the South Pole."]],
  },
  moon: {
    tease: "Why does the Moon change shape?",
    min: 5, look: "Move the Moon around Earth. Find the new moon, the full moon and the ones in between.",
    big: "The Moon looks different because we see different amounts of its sunny side as it circles Earth.",
    words: [["phase", "The shape of the lit part of the Moon that we see."], ["orbit", "The path one object takes around another, like the Moon around Earth."], ["crescent", "A thin, curved sliver of the Moon."]],
  },
  heat: {
    tease: "Can you ever un-cook an egg?",
    min: 6, look: "Heat each thing up, then cool it down. Does it go back to how it was?",
    big: "Some changes can be undone, like melting ice, and some can't, like cooking an egg.",
    words: [["melt", "When a solid turns into a liquid because it got warmer."], ["freeze", "When a liquid turns into a solid because it got colder."], ["reversible", "A change you can undo."]],
  },
  particles: {
    tease: "Why is ice hard but water splashy?",
    min: 5, look: "Slide from cold to hot and watch the tiny particles.",
    big: "Everything is made of tiny particles, and heat makes them move faster.",
    words: [["solid", "Stuff that keeps its own shape, like ice or a rock."], ["liquid", "Stuff that flows and takes the shape of its container, like water."], ["gas", "Stuff that spreads out to fill any space, like air or steam."]],
  },
  umbrella: {
    tease: "Which material makes the best umbrella?",
    min: 7, look: "Test each material three ways and fill in the table.",
    big: "Engineers test materials to choose the one with the right properties for the job.",
    words: [["property", "Something you can observe about a material, like hard, bendy or waterproof."], ["absorb", "To soak up a liquid, like a sponge."], ["engineer", "Someone who designs things to solve problems."]],
  },
  drop: {
    tease: "Do heavy things fall faster?",
    min: 6, look: "Drop two things together. Try the heavy and light balls, then the feather, with and without air.",
    big: "Gravity pulls heavy and light things down at the same speed. Air is what slows down light, fluffy things.",
    words: [["gravity", "The pull that makes things fall toward the ground."], ["air resistance", "Air pushing back on something as it moves."], ["force", "A push or a pull."]],
  },
  ramp: {
    tease: "How do you make a car roll farther?",
    min: 7, look: "Roll the car, then change ONE thing and roll again. Fill in the table.",
    big: "A higher start gives more energy, and rough surfaces slow things down with friction.",
    words: [["friction", "A force that slows things down when surfaces rub together."], ["energy", "What it takes to make something move or change."], ["inclined plane", "A ramp, one of the six simple machines."]],
  },
  lever: {
    tease: "Can a kid balance a grown-up on a seesaw?",
    min: 5, look: "Move the rocks until the seesaw balances.",
    big: "A heavy thing close to the middle can balance a light thing far away.",
    words: [["lever", "A bar that turns on a point to help lift things. A seesaw is a lever."], ["fulcrum", "The point a lever turns on."]],
  },
  magnet: {
    tease: "Why do magnets stick to some things?",
    min: 5, look: "Test every object with the magnet, then flip the second magnet.",
    big: "Magnets pull on things made with iron, and opposite poles attract while matching poles push apart.",
    words: [["attract", "To pull toward."], ["repel", "To push away."], ["pole", "The ends of a magnet, called north and south."]],
  },
  circuit: {
    tease: "What makes a light bulb light up?",
    min: 6, look: "Put each object in the gap. Which ones light the bulb?",
    big: "Electricity only flows around a complete loop, through materials called conductors.",
    words: [["circuit", "A complete loop that electricity can flow around."], ["conductor", "A material that lets electricity flow through it, like metal."], ["insulator", "A material that blocks electricity, like rubber or plastic."]],
  },
  shadow: {
    tease: "Why do shadows grow and shrink?",
    min: 5, look: "Slide the object near the light and near the wall. Then try each material.",
    big: "A shadow forms where something blocks light, and its size depends on how close it is to the light.",
    words: [["opaque", "Blocks all light. You can't see through it."], ["translucent", "Lets some light through, but things look blurry."], ["transparent", "Lets light straight through. You can see clearly."]],
  },
  sound: {
    tease: "How does a guitar make high and low notes?",
    min: 5, look: "Pluck all three strings. Then try plucking hard.",
    big: "Sounds are made by vibrations: faster vibrations make higher sounds.",
    words: [["vibrate", "To shake back and forth very quickly."], ["pitch", "How high or low a sound is."], ["volume", "How loud or soft a sound is."]],
  },
  lifecycle: {
    tease: "Where does a caterpillar go when it disappears?",
    min: 5, look: "Spin the wheel through all four stages for a butterfly, a frog and a bean.",
    big: "Living things go through a life cycle: they are born, grow, become adults and make new young.",
    words: [["life cycle", "The stages a living thing goes through, from birth to making babies of its own."], ["larva", "The young stage of an insect, like a caterpillar."], ["pupa", "The resting stage where a caterpillar changes inside a chrysalis."], ["metamorphosis", "A big change in body shape as an animal grows up."]],
  },
  fossils: {
    tease: "How do we know dinosaurs ever lived?",
    min: 5, look: "Dig down through the rock layers and tap every fossil you uncover.",
    big: "Fossils are clues from long ago, and the deeper the rock layer, the older the fossils in it.",
    words: [["fossil", "The remains or print of a living thing from long, long ago, turned to stone."], ["layer", "A flat band of rock or mud that settled on top of older ones."], ["extinct", "When a kind of living thing has died out forever."]],
  },
  seasons: {
    tease: "Why is summer hot if Earth is not closer to the Sun?",
    min: 5, look: "Slide through the months and watch how high the Sun climbs and how long the day lasts.",
    big: "Seasons happen because Earth is tilted, so each half takes turns leaning toward the Sun.",
    words: [["tilt", "Leaning to one side instead of standing straight up."], ["axis", "The pretend line Earth spins around, from the North Pole to the South Pole."], ["orbit", "The path Earth takes around the Sun, once each year."]],
  },
  planets: {
    tease: "Which planet is biggest, and which is hottest?",
    min: 5, look: "Visit at least five planets by tapping them or using the planet buttons.",
    big: "Eight planets orbit the Sun, and the closer a planet is, the faster it goes around.",
    words: [["solar system", "The Sun and everything that travels around it."], ["planet", "A big round world that orbits a star."], ["star", "A giant ball of hot glowing gas, like our Sun."]],
  },
  float: {
    tease: "Why does a huge ship float but a tiny pebble sinks?",
    min: 5, look: "Drop at least five things in the tank. Find some that float and some that sink.",
    big: "Whether something floats depends on what it is made of and its shape, not only on how big it is.",
    words: [["float", "To stay on top of the water."], ["sink", "To drop down to the bottom of the water."], ["shape", "The form of an object; a flat boat shape helps foil float."]],
  },
  mirrors: {
    tease: "Can you steer a beam of light around a wall?",
    min: 6, look: "Turn the mirrors until the light beam reaches the treasure. Then try the prism.",
    big: "Light travels in straight lines, and mirrors bounce it to new directions.",
    words: [["reflect", "When light bounces off a surface, like a mirror."], ["beam", "A narrow line of light."], ["prism", "A clear block that splits white light into a rainbow."]],
  },
  tug: {
    tease: "Why does nobody move when both teams pull hard?",
    min: 4, look: "Make the teams equal and pull. Then make one team bigger and pull again.",
    big: "Balanced forces keep things still; unbalanced forces make things move toward the stronger push or pull.",
    words: [["force", "A push or a pull."], ["balanced", "When forces are equal, so nothing changes."], ["unbalanced", "When one force is stronger, so things start to move."]],
  },
};
