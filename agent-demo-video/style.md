# Style: calm, editorial product film

Learned on the Auto-Approval Agent video (Nov 2026). The user approved this direction after several
rounds; the rejected attempts are listed at the end so they are not repeated.

## Principles
- **Show the agent's real job as a picture.** Ask "what does it turn into what?" (pages into quoted
  answers, a queue into a shorter queue). Make that transformation the scene. No chat box unless the
  agent really is a chat agent. Never copy a reference video's layout element by element; borrow only
  its calm (pacing, restraint, slow camera).
- **Professional, not playful.** Editorial serif headlines, quiet sans for everything else, colour only
  where it carries meaning (met / not met). No emoji, no badges-for-decoration, no big coloured squares,
  no black "product boxes", no confetti.
- **Explain what a thing is, not how it is computed.** "Injection timeline: every injection in the chart,
  in date order, with the relief it gave" - not "step 1 extract, step 2 count days".
- **Every answer shows its evidence.** Quote (with page) and a one-sentence reasoning. Show a failing
  case, not only a happy path: viewers trust an agent more when they see it stop and hand over.
- **Real numbers, with a source line.** Prefer measured figures over round illustrative ones. Put a small
  source line on screen ("Benchmark of the latest version on 184 production cases, 6-11 Nov 2026") and
  label anything made up ("case numbers on screen are illustrative").
- **End on the outcome a person cares about** (the nurse's queue keeps only the cases that need
  judgement), then hold the key numbers large and plain.

## Type
- Headlines and big figures: **Newsreader** (Google Fonts; an on-screen editorial serif, the closest free
  match to Anthropic's Tiempos). 40-56 px titles, 100-120 px figures, letter-spacing about -0.01em.
- Everything else: **Inter** 400/500/600. Small caps labels: 11 px, letter-spacing 0.18-0.2em, uppercase.
- Alternative matched pair if the client wants more conservative healthcare type: Source Serif 4 +
  Source Sans 3. Avoid condensed display serifs (Instrument Serif) for anything people must read; they
  read as fashion/luxury.
- One serif and one sans for the whole video. Do not mix serifs across clips.

## Palette (warm stone, Anthropic-like)
- Background stone `#ece9e1`, paper `#f8f6f1`, hairline `#dcd8ce`, ink `#1f1e1b`, soft `#5d5a53`,
  faint `#949086`.
- Meaning colours: met/approved `#3d6b55`, not met / needs review `#9a6a2f` (amber), highlight on a page
  `#f2d36b`, one warm accent for "the agent's pick" `#c66a4e` / `#d98b4c`.
- A dark "instrument" panel (`#141414` with a faint 32 px grid) is fine for the agent's workspace, framed
  by light panels with captions "Fig. 1 ..." - but keep the overall frame light.

## Motion
- One thing moves at a time. Moves 0.6-1.4 s with ease in-out; physical things (pages, tags, cards) land
  on the `spring` ease with a small overshoot and rotation.
- Lines that connect a question to its evidence are drawn with `Scene.draw` / a custom track (stroke
  dash), weak ones fade, the chosen one stays and glows.
- Counters count up while the thing they count happens on screen, never on their own.
- Camera: wide -> close on the thing that changes (1.3-1.7x) -> back out. The engine clamps the camera so
  no empty edge ever shows.
- Hold every result long enough to read it (about 1.5 s per 8 words).

## Rejected in review (do not repeat)
- A riru-style browser window with a chat panel for an agent that has no chat.
- A first-draft cream title card with Archivo condensed type ("font style not good").
- A dot/square "volume" ending with coloured blocks and a black agent box ("too childish").
- An evenly interleaved hairline 60/40 split bar ("robotic, the split looks fake").
- A three-step "how we compute it" timeline (wanted: what the timeline is).

## Learned on the Coverage Rulebook Builder video (Nov 2026)
- **Leadership audience, no vendor names.** The user asked to keep Medicare contractor (MAC) names off screen;
  use the case type, policy ids and programme names (e.g. WISeR) instead, and plan a named cut separately.
- **Generate policy text from the run, never retype it.** Build the page from the fetched source text and
  wrap each clause at its recorded character offsets (assert quote == text[start:end]). A hand-typed style
  frame got a clause id and a sentence wrong.
- **A CLI agent gets a terminal, not a chat box,** with its real JSON output; label shortened commands and
  illustrative reviewer names in the source line.
- **Headlines at the top of a frame get clipped by camera zooms:** fade the headline before the first move,
  or use only a gentle drift (s <= 1.03) on screens with a top headline.

## Learned on the DOS model video (Nov 2026)
- **Default length 30-40 s.** The first 83 s cut was "too slow"; the user wanted about 2x. Speed up with a piecewise
  time map (`window.TMAP=[[sceneStart,sceneEnd,speed],...]` + `engine_fast.js`): about 2-2.4x for motion beats,
  1.1-1.6x where a headline or figure must be read, and drop whole cards rather than rushing them.

## Learned on an agent-workflow video (Nov 2026)
- **A chain of agents gets a zigzag layout, not one long row** (a row makes every card tiny), and **each agent gets its own
  spotlight**: camera moves to the card, the rest dims, a large popup (~64% of width) shows its real work and numbers,
  a success check, then the popup collapses and glowing particles carry the run to the next agent (about 5 s per agent).
- One accent colour per agent, used for its border, icon, progress and success: blue, teal, mint, orange, steel, coral.
- Gotcha: two Scene tracks on one element fight (a reveal + a fade-out left the title invisible); use one Scene.anim with both keys.
