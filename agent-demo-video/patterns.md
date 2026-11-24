# Reusable scene patterns

Working examples of each pattern are in `templates/examples/auto-approval/` (clip_1 ... clip_5 plus
bench.css). Copy the pattern, then change the content to the new agent. Line counts are approximate.

| Pattern | Use it for | Example | Key code |
|---|---|---|---|
| Page spill | Opening: "the input is a pile of documents" | clip_1 | 18 `.pg` divs, `Scene.anim` with `ease:'spring'` from off-screen to a loose fan; `Scene.count` page counter |
| Light sweep + layout boxes | "the agent reads the page" | clip_1, clip_3 | a gradient `.scan` moved with `Scene.anim` y; boxes revealed with staggered opacity |
| Title with stops | Name + what it does in 3-4 words | clip_2 | serif title, a hairline drawn with `Scene.anim` `w`, stops revealed in sequence |
| Bench (instrument) layout | Show a pipeline working on one case | clip_3, clip_4 | `bench.css`: bar, pipeline list with spinners (`Scene.spin`), dark Fig. 1 viewport, readouts, Fig. 2/3 strip |
| Date tags on pages | Enrichment, metadata found | clip_3 | `.tag` chips revealed with spring, then dimmed |
| Chunks flying into an index | Embedding / indexing | clip_3 | small squares animated from box centres to grid slots; grid cells switched on with `Scene.cls` |
| Evidence field | Retrieval: the question finds its evidence | clip_4 | SVG paths from the question node to candidate chunks, drawn by a custom `Scene.fn` track; best one glows (`.hot`), quote highlighted (`.mk.on`) |
| Quote flight | Evidence moves into the answer | clip_4 | a `.qcard` positioned per frame from the highlighted span to the answer card |
| Answer card + running list | Quote and reasoning for each question | clip_4 | `Scene.set` swaps the card HTML at each answer time; list rows fade in with their chip |
| Explainer overlay | Explain one concept (e.g. a timeline) | clip_4 (ESI-6) | dim the pages, show a dark panel with a plain title, a one-line definition, events on an axis, a plain verdict |
| Queue ending | The human's work after the agent | clip_5 | rows arrive, resolve to approved (fold away) or "for nurse · reason" (stay); header counters scale a sample to measured totals |
| Numbers close | The two numbers that matter | clip_5 end | solid stone overlay, two serif figures counting up with labels, one plain line, source line |

Engine helpers added during this project: `ease:'spring'`, `r` (rotation) and `w` (width %) in
`Scene.anim`, `Scene.fn(f)` for custom per-frame tracks, `Scene.draw(sel, at, dur)` for SVG path drawing,
`clearAt` on `Scene.type`.

Gotchas found the hard way:
- `base.css` already defines `.card` (title card) and `.dots` (window buttons); use other class names in
  scenes or they inherit those styles.
- Several `Scene.set` calls on the same element fight each other; pass all keys in one call.
- Geometry for drawn lines: use `offsetLeft/offsetTop` up to the viewport element (unaffected by the
  camera transform), not `getBoundingClientRect`.
- Elements that fly between panels need a z-index above the later panels.

## Added on the Coverage Rulebook Builder video (`demo-video/rulebook-builder/` in that repo)
| Pattern | Use it for | Key code |
|---|---|---|
| Clause cut | A document split into verified items | page HTML generated from source text + offsets; `Scene.cls` adds `.on` (underline) and `.v` (verified id chip) per item while a light sweeps down |
| Trace to source | An output that cites its input | margin tags at the page edge + SVG paths with `pathLength=1`, drawn by a `Scene.fn` dash-offset track; the cited spans get `.glow` |
| Terminal + document | A CLI with human checkpoints | dark terminal with `Scene.type` commands and real JSON replies; the checkpoint file beside it; a spring "Approved" stamp |
| Four-figure close | Measured results | stone overlay, four serif figures with `Scene.count`, one plain line, a source line naming every file |

Gotchas: `rb.css`-style `*{font-family:...}` overrides inheritance, so spans inside a serif figure need the serif set
explicitly; `.fig4 span` rules also hit the number span (use `>`). Google Fonts can hang the renderer: download
the woff2 files into `fonts/` and link a local `fonts.css`.
