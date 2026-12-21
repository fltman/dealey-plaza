# Dealey Plaza

A deduction game for one to six detectives, set in Dallas on Friday, November 22, 1963. It is built on The Last Alibi (`~/Projekt/cluedo`) the same way *Mordet på Sveavägen* (`~/Projekt/mordet-pa-palme-2`) is: the same rules, casebook, evidence wall, TV mode and Apple TV app. The content comes from the earlier game and research in `~/Projekt/jfkassassination`.

![Dealey Plaza](docs/dealey-plaza.jpg)

▶ **[Watch the product video](docs/dealey-plaza-product-video.mp4)** (3:27, English, [subtitles](docs/dealey-plaza-product-video.srt)). Full HD: [Releases](https://github.com/fltman/dealey-plaza/releases/latest).

> The game is a fictional puzzle built on real lines of investigation. Every case draws a hypothesis, not the truth. The Warren Commission concluded in 1964 that Lee Harvey Oswald fired the shots alone; the House committee's 1979 finding of a probable conspiracy rested on acoustic evidence that the National Academy of Sciences rejected in 1982. No living person is named as a shooter. The Kennedy family, Ed Hoffman (who was deaf) and living people tied to speculation do not speak for themselves: the narrator reads their statements from the case file.

## Build from source

Needs Node.js 22.2 or later.

```sh
npm ci
npm run build      # writes the standalone file "Dealey Plaza.html"
npm run build:tv   # bakes the plaza model, light, engine and phone view into tvOS/GameData
npm test
```

Open **Dealey Plaza.html** to play alone, or run `npm start` for several players on port 4173.

## How to play

At 12:30 PM the motorcade turns onto Elm Street and the shots ring out. Find out who fired, with what weapon, and from where.

- **The whole world of the original game**: 29 places, 43 people and 104 historical clues. You start in Dealey Plaza. The seven places in the plaza stand in the model of Dealey Plaza; every place also has a close-up miniature of its own on its own plinth (`public/sites-*.js`), and the table switches model when you go there. Places outside the plaza are also on the **Dallas map**: Parkland, Oak Cliff, Police Headquarters, Love Field, the Trade Mart, and, off the edges, Irving, Fort Worth, New Orleans, Mexico City and Bethesda. New places open when an interview leads there.
- **Search a place** for a private description, once per detective and place.
- **Interview someone** at the place. Pick one of the person's questions. The answer plays in its own voice, shows the clue's picture and text and is shared with everyone at the table. Each question can be asked once per table.
- Every search and interview also gives a **deduction for the case**. The game picks the one of the case's 18 deductions that best matches what that lead is about.
- **Six shooters**: Lee Harvey Oswald, the Badge Man, the Mob, the CIA track, the Castro track and friendly fire.
- **Six weapons**: the Mannlicher-Carcano, the 7.65 Mauser, the AR-15, Mercer's gun case, the umbrella and the Fireball pistol.
- **Six firing points**: the sniper's nest, the stockade fence, the Dal-Tex Building, the Triple Underpass, the storm drain and the railroad yard.
- The clock runs twelve minutes per deduction, from 12:30 PM to 4:06 PM. After that you can still go through the evidence and accuse.
- Cross out impossible answers in the **casebook**. Follow the red threads between the evidence on the **evidence wall**. All 18 deductions together give exactly one solution.
- You have one **accusation**. A wrong one knocks you out. With several players the first correct accusation wins. After each case the game tells how that line of investigation ended in reality.
- **Dispatches**: after the first round a card is drawn with a 20 percent chance per round. It applies to the whole table for one round. The 38 cards steer toward places, groups of people and kinds of evidence, or preview what the next deduction is about.

## Apple TV with QR code · 1–6 players

1. Run `npm run build:tv`. Then open [tvOS/DealeyPlaza.xcodeproj](tvOS/DealeyPlaza.xcodeproj), pick your Apple TV and press ⌘R, or double-click **Install on Apple TV.command**. The app is called *Dealey Plaza* (`se.brattoo.DealeyPlaza`) and installs next to The Last Alibi and Mordet på Sveavägen. It listens on port 4191 (falling back to 4192–4194), so all three can run on the same Apple TV.
2. Phones join the same network and scan the QR code. Pick a name and tap **Join**.
3. Start the investigation with the remote or on the first phone. When your name lights up, search a place, interview someone or accuse. The TV shows the interview with a portrait, and the phones have the same places, people and map.

The project can be recreated from `tvOS/project.yml` with XcodeGen.

**Detective portraits** (optional): before **Join** you can take a selfie. It becomes a painted portrait of a 1963 Dallas detective in the style of GTA V loading-screen art, with a paler, sun-faded palette, through OpenRouter and Gemini. The Mac host reads `OPENROUTER_API_KEY` from the environment. On the Apple TV the key can be set temporarily in a private Xcode scheme. Never put the key in GameData or a shared scheme. You can always play without a portrait.

**From a Mac**: **Play on TV.command** plays through AirPlay. **Play Multiplayer.command** starts a host for several browsers on the same network.

## Sources of the content

- Places, people and clues: `content/jfk_game_data.json` from the original game. The people's questions and answers, bios and the place searches are in `content/world-text.json`. `scripts/build-world.mjs` merges them into `public/world.js` and checks that all 29 places can be reached from Dealey Plaza.
- The case texts, dispatches and epilogues: `public/data.js`, from `~/Projekt/jfkassassination/fakta`.
- Pictures: portraits, places and clue pictures from `jfkassassination/client/public/images`, cropped to `public/art/people|places|clues` by `scripts/crop-art.mjs`. See ART.md.
- The Dallas map: drawn by `scripts/dallas-map.mjs` from OpenStreetMap data (© OpenStreetMap contributors, ODbL), fetched once through Overpass.
- Music: *DEALEY PLAZA — Main Theme* and *INVESTIGATION BOARD — Detective at 3 AM* from `jfkassassination/client/public/music`.
- Voices: ElevenLabs (eleven_v4) through `scripts/voices.mjs`, with 104 lines, the intro and the accusation. The voices come from the account's own library of stock and designed voices; none is a clone of a real person. Every clip is transcribed back with Scribe and compared with the script. Run it like this: `(set -a; source ~/.zprofile; set +a; node scripts/voices.mjs)`. Then run `node scripts/build-world.mjs`, so the length of each line sets how long the TV shows the interview. Door, paper and clock sounds are kept from The Last Alibi.
- 3D check: `node scripts/preview-server.mjs` serves `public/preview.html?place=<id>`; `scripts/preview-shot.sh out.png <id>` takes a headless screenshot of the plaza or a miniature.
