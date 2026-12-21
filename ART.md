# Art direction

Inked graphic-novel noir in low November sunlight: heavy black outlines, warm amber light, cool shadows, Dallas 1963. The base is the illustrations in `~/Projekt/jfkassassination/client/public/images`. Every sheet in `public/art` is 3 × 2 square tiles of 400 px, with saturation lowered to 78 %.

| Sheet | Tiles (left→right, top row first) | Source |
| --- | --- | --- |
| `cast.png` | Oswald, the Badge Man, the Mob, the CIA track, the Castro track, friendly fire | characters/oswald, clues/clue_bowers_two_men, characters/carlos_marcello, characters/guy_banister, **art-src/s4.png**, characters/roy_kellerman |
| `weapons.png` | Carcano, Mauser, AR-15, gun case, umbrella, Fireball pistol | **art-src/w0–w5.png** |
| `rooms.png` | Sniper's nest, stockade fence, Dal-Tex, Triple Underpass, storm drain, railroad yard | clues/clue_baker_evidence, locations/grassy_knoll, dal_tex_building, triple_underpass, **art-src/r4.png**, railroad_tower |
| `city.png` / `city.mp4` | Downtown Dallas from a rooftop at midday | **art-src/city.png** |
| `people/<id>.jpg` | All 43 people, 400 px, framed around the face (Vision face detection) | characters/<id>; tomlinson from **art-src/tomlinson.png** (the original showed a woman) |
| `places/<id>.jpg` | All 29 places, 400 px | locations/<id> |
| `clues/<id>.jpg` | All 104 clue pictures, 400 px, centre-cropped | clues/<id> |
| `dallas.jpg` | Noir map of Dallas, 1800 px | OpenStreetMap through `scripts/dallas-map.mjs` |

`scripts/crop-art.mjs` makes people, places and clues. The weapons, the Castro tile, the storm drain, Tomlinson and the city were made with `scripts/imagegen.mjs` (OpenRouter, Gemini) with a clue or place picture as style reference. The shared style prompt:

> Match the reference image's art style exactly: inked graphic-novel noir illustration, heavy black linework, warm amber low November sunlight with long cool shadows, Dallas, Texas, 1963. Square composition. One single object centered … No text, no people, no hands, no blood.

`city.mp4` is a 24 s loop at 1280 × 720 made with ffmpeg from `art/city.png`: a slow push-in. The board's sunlit dust is the `#rain` layer in style.css.

`art/title.svg` and `icon.svg` show a rosebud, for the red roses Jacqueline Kennedy was handed at Love Field. The title is rendered to `title.png` with `rsvg-convert -w 1600`. The Skyline icon layer and the Top Shelf images in the tvOS project are made from the same city picture and title.

## The plaza model

`buildHotel` in `public/scene.js` builds Dealey Plaza in daylight. The name is kept from The Last Alibi because build-tv.js uses it. Each place also has a close-up miniature in `public/sites-plaza.js`, `sites-dallas.js`, `sites-oakcliff.js` or `sites-far.js`, on a 16 × 10 plinth, built with the helpers in `public/sites.js`.

Run `npm run build` and `npm run build:tv` after changing a model. `hotel-lighting.js` bakes the sun, shadows and ground patterns into a 4096 × 4096 texture for the Apple TV.
