---
name: pharmacist-picasso
description: Turn a technical plan, architecture decision or explainer into a polished single-file HTML page with tabs (plain-language overview + technical deep dive), hand-drawn SVG diagrams and a committed visual identity, then publish it as a Claude artifact. Use when the user asks for an artifact, explainer page, visual write-up or "something I can share with seniors" that should look designed rather than like a doc.
---

# Pharmacist Picasso

Works for any subject (infra, product, finance, data, games, healthcare). The name comes from the first page it made, which looked like a medicine box: firm colour blocks, one idea, every fact findable, nothing decorative that doesn't carry meaning. That discipline carries over; the colours and metaphor are re-chosen per subject. Two audiences in one page: tab 1 for someone learning the idea, tab 2 for the engineer who will build it.

## Before writing

1. Settle the content first, in chat if needed. The page presents decisions; it does not make them.
2. Name the audience (e.g. "me and a senior dev") and state it in one line in your reply, never in the page.
3. Collect every fact, number, file reference, decision and open item. Mark what is verified and what is not.
4. If the artifacts tool is available, call its `guide` (intent, then the `pages` and `design` topics) once per session and follow its rules; they override anything here.

## The plan (a six-line comment at the top of `<style>`)

```
VOICE   work explainer for colleagues: dense, calm, exact
IDEA    the real-world object the page behaves like (medicine label, transit map, lab report)
PICTURE the one large custom SVG on each tab's first screen
COLOUR  ground, ink, one dominant field, one support, one alarm colour
TYPE    a display face at 800 + its text weight + a mono for code
LAYOUT  first screen split, then full-width bands; stack below 600px
```

**The look is chosen per subject, every time.** The medicine label is just the name, not the style. Pick IDEA, COLOUR and TYPE from the subject's own world in this order:

1. The user's brand, design system or stated mood.
2. The subject's own colours and lettering: a shipping plan borrows a cargo manifest (container orange, stencil type), a finance review a central-bank bulletin (deep teal, serif display), a game design doc a cartridge label, a data pipeline a transit map (line colours per stage).
3. Only if the subject has no look of its own (generic tech, business, office work), use one of these presets:

| Preset | Ground / fields | Type |
| --- | --- | --- |
| Pharmacy label | white, emerald `#00a86b` block, pale pink `#ffd6e0` warnings, black ink | Schibsted Grotesk 800 + 400 |
| Central bank bulletin | white, ink `#14161a`, deep teal `#0b5d63`, rule grey | Libre Caslon Text + Inter |
| Transit authority | deep green `#00463c` first screen, lime-white `#e6f5c8`, coral `#ff6f59` for trouble | Inter Tight 700 + Inter |
| Product changelog | white, signal green `#00a862` band, mist `#eafaf2` | Space Grotesk 500 + Inter |

Whatever is chosen: one dominant colour, one support, one alarm colour for failures, flat fields reaching the edges, a mono face for code, dark theme via `light-dark()`. Healthcare subjects should not default to pharmacy green unless it fits; pick what the reader's world looks like.

## Page structure

**Tab bar:** sticky, two `role="tab"` links routed by `#hash` (`#overview`, `#technical`); section anchors in each tab use a prefix (`ov-`, `tc-`) so deep links open the right tab.

**Tab 1, overview (plain words):**
- Hero: headline that states the finding, a 2–3 sentence lead, a status pill (e.g. "Planned, not built"), and a large metaphor SVG on the right.
- A full-bleed colour band with the 3 core ideas as big numbered columns.
- "Today" section: HTML meter bars for the current-state numbers + a pink box of problems.
- Borrowed vs changed (two boxes), when reusing another system's design.
- A mechanism diagram showing the key idea working (e.g. rows returned vs hidden).
- Walk-throughs as cards with numbered step rails; failing or blocked steps get a red marker.
- Milestones as a 3-column colour ramp (strong → light), each with "Then: …" outcome.
- Q&A as `<details>`, the first one open.

**Tab 2, technical:**
- Hero: technical headline + a flow diagram (callers → resolution → enforcement layers).
- Design rules + scope; current state as a table with `file:line` references; data model tables; code and SQL in `<pre>`; roles/tables in `.stack` tables; per-actor boxes; milestones with done criteria; tests; risks table; numbered decisions with a recommendation chip each; a pink "not yet verified" box.

## Craft rules

- Headings state their point ("The database lock hides other rows, even when code forgets"), never a topic label.
- Diagrams are hand-written SVG with `viewBox`, `width:100%`: few boxes, one accent box, arrows ending on edges, every label inside its box (count characters: ~7px per char at 13px). Use CSS variables for every fill so dark mode works.
- Bars and meters are HTML rows with `%` widths, not chart libraries.
- No emoji, no tracked capitals eyebrows, no 01/02/03, no accent bars on cards, no slogans, no gradients for decoration.
- Synthetic names in examples. Never real patient data or secrets.
- Must work at 400px: `minmax(0,1fr)` grids, `.scroll` wrappers on tables and code, stack under 900/600px.
- Keep one fact in one place; do not restate numbers between tabs unless the audience differs.
- About 400–550 lines. Spend lines on content, not effects. One motion at most, off under reduced motion.

## Publish

1. Write to the session scratchpad (`.../mt-artifact/index.html` style path), not the repo.
2. Publish with the artifacts tool's publish-from-files call (title 2–4 words, an icon word). Include `<meta name="claude:search">` after `<title>`.
3. Reply: audience line, the link, one line per tab on what it holds, and what was not verified or not visually checked.
