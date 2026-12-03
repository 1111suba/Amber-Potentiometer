# Assets — Amber Potentiometer

- `favicon.svg`: Vector amber-crystal & electric-arc icon linked by `index.html`.

All in-game sprites, cavern backgrounds, stalactites, particles, resin droplets, bonus chronometers, and HUD icons are procedurally rendered on the HTML5 2D `<canvas>`. All sound effects (potentiometer drag ticks, charge lock, spark snaps, resin splats, time bonus chimes, level clears, victory, and game-over audio) are synthesized at runtime using the Web Audio API (`Sound` in `js/script.js`), requiring no external audio downloads.
