# HANDOFF: read this first (new chat)

**Current work list: docs/FIXES.md (phases A-I). A-C done, D written (unrun). Next: E.**
Current build: r18 (25 Dec 2026). **For the tour, museum, tree and finale, docs/TOUR_PLAN.pdf wins over this file.**
TOUR_PLAN phases 1-3 were built (sections 8-10); FIXES supersedes its order. **This file is the source of truth.** Where MASTER.md, PLAYBOOK.md or ART_LIST.md disagree, this wins.
Read this, then open ONLY the files your task touches (section 5). Do not read the whole project.

## 1. What it is
"The Dot on the i": a phone-first web gift from the user (Aditya) to Alice. A paper toy-theatre scrapbook that becomes a
train ride through a paper town and ends on her tree. Three.js + canvas 2D, Vite, no backend.
Rules of the gift: warm and close in the book, then cold and vast on the ride. Never mentions last year. Asks nothing of her.
The town tour stays a SURPRISE: the book only ever says "go after your tree".
The Christmas Eve deadline has passed; the in-story date is still 24 Dec 2026.

## 1b. The standard: what his old site did (match the craft, never copy the look)
Old site ("for-alice": React Three Fiber lily made of "I love you" sentences). Studied from its source on 25 Dec 2026, not run.
Flow: one pulsing light ("touch the light") -> soft letter pages -> little quiz, bunny and puppy to catch -> hold a seed
(heartbeat quickens, song swells) -> lily assembles for 30 s -> typed words -> camera tour of the petals -> pull-back,
everything ignites, glitter -> she taps -> flower comes apart into butterflies -> re-forms -> lines, heart, poem, her keepsake.

**Why it felt romantic and majestic (apply each one here):**
1. ONE OBJECT, ONE MEANING. Everything is the lily, and the lily is made of his words. Here it is the tree: every ride moment feeds it.
2. ASSEMBLY IS THE SPECTACLE. Thousands of pieces fly curved paths, unfold on hinges and settle: stem, leaves, outer then
   inner petals. One 30 s timeline drives object AND camera (growthTimeline.js). Nothing pops.
3. ONE FLOWING CAMERA. A single Catmull-Rom spline, quintic ease, curved midpoints swinging outward, carries momentum from
   the free orbit. Hard cuts and flashes were tried and he had them removed.
4. REST, THEN REVEAL. Glide 3.5 s, hold 2.5 s; the words glow and their meaning appears at 80% of the travel.
   Personal and memory stops are guaranteed, spaced out, and longer memories rest longer.
5. ESCALATION LADDER. Quiet stops -> wide pull-back + one line -> quickening hops that stay lit -> spin while all ignites
   -> stillness and "tap" -> the burst -> return to whole -> quiet words. Each peak is bigger, with a breath before it.
6. THE TRANSFORMATION. Disintegrate into butterflies, each on its own path; some circle, some leave the screen, three big
   ones swoop at the camera; then all fly home. Surprise, scale and then restoration.
7. LIGHT IS THE EMOTION. Near-black stage, soft bloom, halos that STAY lit, reflective floor, glitter that builds from a
   few slow sparks to a storm, vignette, gentle sway: the final scene is never still.
8. SOUND AND TOUCH TOGETHER. Heartbeat + vibration (Android only), typing ticks, song swells with her hold, lighting
   timed to the song, her voice note over the ducked song at the end.
9. SHE DOES IT, BUT NEVER GETS STUCK. Touch, hold, tap; everything auto-advances. Afterwards she can orbit, zoom and
   tap any line. The ending saves a picture or GIF and offers a replay.
10. CLEANLINESS. One line of words at a time, typed or faded in; small UI; every word and timing in content.js.

**Them (tone for any new words; he rewrites finals himself):** Alice, also Alsu, jaanu, jaan, baby, "my lil Alice".
Playful, teasing English-Hinglish ("Sup baby", "kuchu", "hmph", "hihi"), tender underneath. His habits: worries at once
("Kyaaaa huaaaa?"), tells her to sleep on time, gets lost in her eyes, wants to spoil her, "you are my whole world".
Hers: telling him to sleep on time, sitting on his lap. Lilies are what she loves. The old site used Kashmiri lines and
"you're my paradise", with a promise he will be there however far (the lantern). The old memories (first kiss, waffles, Lodhi
Garden) are stale: he said NEVER use them here.

**Do NOT carry over (section 2 rejections still win):** pink/violet, galaxy sky, quiz, long-press, Cormorant/Jost,
sentence art, the lily or butterflies as such. Carry the principle into paper.
**Ideas for that, not yet approved by him:** tree assembles from flying die-cuts and gold leaf; lit things stay lit; at the
peak the tree bursts into paper birds that sweep the camera, circle the town and return as its candles; one paper lily
hidden on the tree as a quiet nod.

## 2. How to work with him
- Persona: creative director + Three.js engineer + UX designer (PLAYBOOK.md section 2).
- He gives fixes in PHASES (docs/FIXES.md). Do the phase asked, completely.
- Short replies, economical code and tool use: session limits worry him. Do not build `dist/` until he asks.
- End a reply with: what changed, what is untested, what you need from him.
- Look: Victorian die-cut paper, stop-motion feel, layered parallax with shadows. Palette ink, midnight, parchment,
  vermilion, gold. Rejected: pink/violet, galaxy sky, white-dot snow (ride), flat vector shapes, boxes/cones/balls as objects,
  mirrored lettering. UnifrakturMaguntia was rejected (A looked like U, S like G): headings are Germania One.

## 3. Storyline as built

### Book (pages in order; `?page=N`)
The thread: the town's tree is gone, she takes the job, each page gets one thing ready.

| N | Page | What she does | Why it exists | Done when | File |
|---|------|---------------|---------------|-----------|------|
| 0 | Cover | pulls the ribbon tail down | opens the gift | pulled (3 short tries also work) | cover.js |
| 1 | The Alice Gazette | reads "THE TREE IS GONE", signs | gives her the job and lists it | signed | gazette.js |
| 2 | The Workshop | decorates the tree, sends it | makes the town's tree | 5+ pieces and sent | tree.js |
| 3 | Tie a Wish | picks or types a wish | travels with the tree, returns in finale | wish chosen | wish.js |
| 4 | See It Off | wipes frosted window, lorry leaves | proof the tree left | glass cleared | window.js |
| 5 | Find the Match | opens 6 doors | the tree left unlit; 4th door opened is always the match | match found | doors.js |
| 6 | Wrap Up Warm | dresses both paper dolls | she is going out after it | both dressed | dolls.js |
| 7 | Cocoa for the Road | stirs, drops 3 marshmallows | last thing to pack | 3 marshmallows | cocoa.js |
| 8 | Ticket | catches robin, punches, pulls whistle | departure; destination "a surprise" | whistle pulled | ticket.js |

- Errand strip (pages 2-7): tree, wish, send-off, match, wrap up, cocoa. Handover slip on pages 3-7 says what is next.
- A page is locked until done, unlocks anyway after 75 s (main.js).
- Robin peeks on pages 1, 4, 5; on 8 he steals the ticket (4 taps, or returns it after 14-20 s).

### Leap, ride, stops (the surprise)
**The rest of section 3 describes r13. Where it differs, section 8 and TOUR_PLAN.pdf are right.**
Whistle -> camera starts straight above, the town stands up like a pop-up, camera drops to eye level at the station.
The rail is HIS HANDWRITING of "Alice" (path.js). Camera on rails. A man with a lantern walks ahead.
Hold = faster. Tap the top of the screen = whistle. About 2 minutes (estimate, never timed).
Stops (tap door for an ornament keepsake; auto after 14 s; rides on after 9 s or a tap):
1. Post Office (at .27) "There is a letter here with your name on it." -> "Keep it. I meant every word."
2. Chocolate House (.53) "One cup, already paid for." -> "Drink it warm."
3. Snow-Globe Maker (.78) "He keeps small days in glass." -> "This one is ours."
End: "The line ends here." -> tap to put out the lamps (starts the song).

### Finale (seconds on war-is-over.mp3; `?finale=T`)
| T | What happens |
|---|--------------|
| 0-8 | lamps out one by one |
| 8-40 | gold dust builds HER tree (her ornaments + 3 keepsakes) |
| 40-64 | town windows light in sectors, camera orbits |
| 64-80 | close pass of the three shops |
| 80-118 | climbing spiral; pop-up cards from 84: palm photo, her wish, "the cocoa is still warm" |
| 118-160 | rise until the lights write "Alice"; her tree is inside the heart over the i |
| 134 | "tap to strike your match" (auto at 140): tree and heart blaze |
| 160-188 | back down; both dolls by the tree; Gazette with his last words |
| 188-194 | town folds flat |
| 194+ | lit tree stays; tap saves/shares a postcard |

## 4. Open items
Placeholder wording (all written by Claude, he has not rewritten it): everything new in content.js, including
`FINALE.last` (his last words, signed "Aditya") and the shop lines in ride/shops.js.
The Post Office promises a letter that does not exist yet.
Not built: shop interiors (hook `interior` in shops.js; prompts for int_*.png, sheet_people, sheet_keepsakes are
"Batch D" in the earlier prompt list, art never sent). No photos of the two of them yet (`PHOTOS`, public/photos).
Never tested: real phone, iPhone audio, frame rate, song timing by ear, postcard share, typing an own wish,
the wish card in the finale, one full run cover-to-end. Testing was headless 390x844 stills only.
No replay/reset control: clear localStorage to start fresh.

## 5. Change map: "he asks for X -> open Y"
| Ask | File |
|-----|------|
| any book wording | src/content.js (ride words: RIDE, FINALE at the bottom) |
| shop names, lines, positions, keepsakes | src/ride/shops.js |
| page order, locking, errand strip, handover slips, page turn, desk, camera | src/main.js (handover text: FLOW in content.js) |
| one book page | src/pages/<name>.js |
| instruction slip above the book (each page's `cue` getter feeds it) | src/slip.js |
| robin | src/pages/robin.js |
| page-turn geometry | src/book.js |
| fonts, colours, paper texture, sounds, blur | src/kit.js (font imports in main.js) |
| town layout, houses, trees, lamps, rail, horizon, roofs, finale tree model | src/ride/world.js |
| leap, ride speed, camera, stops, lantern man, finale timeline, pop-ups, postcard, overlay text style | src/ride/ride.js |
| shape of the rail / the name in lights | src/ride/path.js (STROKE rail, LIGHTS sky, DOT heart) |

## 6. Code notes
- Book: each page is a 1024x1536 canvas. A page object = {dirty, draw(g), tick(), down(x,y)->bool, move, up, done, locked}.
  Set `dirty` to redraw. main.js wraps draw() for pages 2-7 to add the strip and slip.
- Adding/removing a page: update `pages`, `tasks`, the i<1||i>7 range, robin `on(i)` indexes, FLOW.errands/next, BACKS.
- Ride: main.js dynamic-imports ride/ride.js on whistle; it takes over the render loop and pointer handlers.
  One scene. No live shadows (phones freeze): cards carry baked shadow, cut edge and window glow. Distance culling.
  path.js coordinates are pixels of the cropped handwriting photo; W2() maps them to the ground.
- art(name) loads public/art/<name>.webp; missing art falls back to drawings.
- localStorage keys: tree (v, items{k,u,v}, sent, lamps, snow, hue; k=12 is the star), outfits {her,him}, wish.
- window.js still exposes recall() on main.js's `win`, now unused.

## 7. Art, tools, run
- art_raw/ source (magenta #FF00FF = cut-out) -> `python3 tools/cut.py` -> public/art. `sheet_x.png` splits into x_1..n.
  cut.py redoes everything in art_raw, so for new art move the old files aside first.
  Dolls use tools/cut_outfits.py (needs opencv). The zip leaves out most ride source art; the cut webp files are kept.
- Image prompts that worked: "Victorian 1890s chromolithograph die-cut paper toy-theatre scrap ... thick white die-cut
  border, no cast shadow, no text, no pink, flat pure magenta #FF00FF background"; sheets: pieces well apart.
- public/art/palm.webp is his photo of "Alice" on torn paper in his palm. cab.webp is unused (blocked the view).
- Run: `npm i && npm run dev` (serves on the network for phone testing). Build: `npm run build` (netlify.toml present).
  An old dist/ may exist locally: stale, ignore it.
- Dev URLs: ?page=N, ?ride=0..1, ?finale=seconds, add &fast when screenshotting with slow headless GL.

## 8. Tour rebuild progress (Phase 1)
Done (r14): rail = RAIL in ride/path.js (his stroke, loop tips opened; min radius 7; lights still use STROKE), 4 bridges, ride starts at
START=56; every card checked against the whole line (window.__clear in dev; `node tools/check_route.mjs`); station arch over the line;
shops placed clear; his doll waits with a lantern at each platform (never walks), her doll at station and stops; keepsake ornaments removed.
"My doll should appear" was read as HIS doll; both are in. The plan read it as hers.
Done (r14b): ride/song.js (Web Audio clock, stops loop 4 bars), needle tap starts the song, train paced to reach the end by the
peak, tree starts itself at SONG.peak (content.js, set by ear), finale re-timed by CUES with one continuous camera, shop close
pass removed. Full unattended headless run reached the end; song audible there. Dev: ?tour, ?ride=0..1, ?finale=seconds after peak.
Done (r14c): a tap at a shop door glides the camera up to it and back (no interiors yet). Phase 1 is complete except the
museum stand-in, left for Phase 3 on purpose (needs his photos + gramophone art); until then "tap to start the music".
Next: Phase 2 (tree 3x taller and fuller, ornaments, name reveal at an angle with visible town). Art: fir_branch_snow
(already in public/art), tex_bark.
Untested: real phone, frame rate (rail now 1255 units, about 1500 cards, only nearby drawn), a full run.

## 9. Phase 2 progress (25 Dec)
Done: tree x1.75 (1200 boughs + snowy outer layer, tiers unfurl with overshoot, trunk never ahead of boughs); houses fold
away under and in front of it; horizon ring hidden when high; name read at ~55 deg; ending camera wider.
docs/TOUR_PLAN.pdf has a new last page (approved addendum, 8 points).
Checked: 390x844 headless stills of tree, name and ending; no page errors.
Next: dolls bigger/higher (Gazette covers their legs); town under the name is plain dark; ornaments remade (still white-edged);
candles, the breath before the peak, paper robins, paper lily.
Untested: motion (growth, fold, camera moves), laptop view, real phone, frame rate (1500 boughs now).
Batch 1 art wired (25 Dec): public/art has new ornaments (10 shapes over 12 slots, white edge gone), tex_bark, snow bough,
topper, candles_, flames_, robin_, goldleaf_, lily. Raw sources are with Aditya, not in art_raw.
Phase 2 now also has: lone candle before the tree, flickering candles, robins burst (T 163-179) and return as candlelight,
paper lily, bigger dolls, dimmer night sheet so the town shows under the name.
Checked (390x844 stills): robins, candles, dolls, town under name. NOT seen: the lone candle moment (check first).
Not done: tap a light to revisit (needs the places). Next: Phase 3 (museum), needs art batch 2 and photos.

## 10. Task log (one line each)
- Phase 1 spine, song clock, route, dolls: done (museum was a stand-in).
- Phase 2 tree, new art, candles, robins, lily, name at a slant: done; lone candle not yet seen; tap-to-revisit waits for places.
- Phase 3: 3D lathe gramophone + pop-up photo hall (src/ride/museum.js), 12 photos in public/photos (PHOTOS; 1st also shows behind
  the book's frosted window). Seen as a still only. Left: photo tap-to-enlarge, one line per photo, wish/lorry/cocoa cases, wider frames fit for ovals.
- Batch 4 art cut into public/art (int_*, people_, elf_, child_, snowman_, skater_), NOT used yet, not checked. Raw art stays with Aditya.
- Direction from him: build props and shop rooms in real 3D (must not look cheap); cut-outs for people/children.
- Next: Phase 5 shop rooms in 3D, then Phase 4 town, Phase 6 life. Batch 3 art not made (town can be 3D instead). Real-phone test pending.
- 25 Dec: his review split into FIXES phases A-I (docs only, no code change). A item 2 (both sides on phone) awaits his yes.
- 25 Dec r15, FIXES A done: instructions moved off the pages to a die-cut slip above the book (src/slip.js; page `cue` getter returns
  text or [text, small text]); phone shows the whole spread on a page turn, then leans into the live page (fit() in main.js);
  photo removed from the frosted window. Checked headless 390x844 and 1440x900, no page errors. Untested: real phone, the slip's
  motion, touch accuracy while the camera is still leaning. Next: B.
- 25 Dec r16, FIXES B edits (syntax-checked ONLY; npm install failed, never built or seen): song plays twice, tree at 273.3 s
  (no stop loops); CUES stretched to 149 s; synth jingles during leap/station; train paced 3.5-14 u/s; his doll at random
  spots, never at shops; 3D brass lantern (hand position unverified); camera jumps at cue 8 and 118 joined.
  Open in B: pop-in of cards/glows when the finale starts or descends (with D); needle still at the station, so jingles are
  short until C moves the museum mid-route. Next: verify B on a phone, then C.
- 25 Dec r17, FIXES C written (syntax-checked ONLY, never built or seen): museum.js is a wine-red ribbon hall along the line at
  36% of the route; gramophone corner in the dark, needle (auto 9 s) starts the song; slow glide, one wall then the other; tap
  holds at a photo (8 s max); frames moulded to each photo; captions in content.js CAPTIONS (placeholders). Station needle and
  folding walls removed; cards within 4.5 of the hall are removed (leaves a strip seen from above; fill in D). art frames_*
  and tex_museum_wall now unused. Next: run B+C, fix what shows, then D.
- 25 Dec r18, FIXES D written (syntax-checked ONLY, never built or seen): new src/ride/town.js = 3D folded-paper houses
  (tiled instances) and firs out to about 250 units, infill houses that rise in high views, gold ribbon on the rail lit behind
  the train, town wave from the tree at cue 40-152. 760 fir cards and flat roof quads removed; cards fold instead of vanishing;
  horizon ring sinks instead of blinking off. Name: his handwriting lights stay over the ribbon (rail alone reads wrong at the c).
  Per Aditya, B and C count as done (they were also never built). Next: run it on a phone, fix, then E.
