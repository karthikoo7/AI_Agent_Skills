---
name: handbook
description: Build a beginner-friendly, evidence-cited handbook for the current codebase (or a named folder) as a single HTML artifact with diagrams, a hand-traced worked example, how to run it, and ranked room for improvement. Use when the user runs /handbook or asks for an onboarding guide, field guide, or "help me take over this codebase".
argument-hint: "[optional: subfolder, feature, or audience to focus on]"
disable-model-invocation: true
---

# /handbook: a codebase field guide for a newcomer

Produce one page that lets someone who has never seen this codebase take it over. It explains the purpose, the architecture, one real example followed end to end, how to run the code, and what is unfinished. **Every statement must be traceable to something in the repository.**

`$ARGUMENTS`, if given, narrows the scope: a subfolder, a feature, or a stated audience. With no arguments, cover the whole repository in the current working directory.


## Ground rules (non-negotiable)

1. **Evidence or nothing.** Each factual claim cites `path/to/file.ext:line` or a line range, relative to the repo root. If you cannot point at a line, a commit, or a command output, do not state it.
2. **Tag every claim's provenance** with one of these labels:
   - `read`: confirmed by reading the code.
   - `ran`: confirmed by executing something in this session. Quote the command.
   - `traced by hand`: you followed the code mentally but did not run it.
   - `idea`: your own suggestion, not in the repo.

   Never present a hand trace as a run result.
3. **Read-only.** Do not modify the repo, install packages into it, commit, or push. Running existing tests or scripts is fine and preferred when the environment allows it. If it doesn't, say so on the page.
4. **Write for a beginner.** Define every term before you use it. Prefer short sentences, concrete examples and plain words. Avoid internal jargon unless it is in the glossary.
5. **Say what you did not read.** The last section lists what was read in depth, what was skimmed or skipped, and what was not executed.

## Process

### 1. Orient (quick, before deep reading)
- Run `git log --oneline -15`, `git status`, and check the current branch and version file. Then list the top-level directories.
- Read the README, but treat it as a claim to verify, not as truth. Drifted docs are a finding.
- Identify the entry points (main, CLI, routes, handlers, jobs), the dependency manifest, the config loading, and the test and CI layout.
- If `build-log/BUILD-LOG.md` or a CLAUDE.md exists in the project, read it.

### 2. Gather evidence
For a large repo, fan out read-only `Explore` agents in parallel, one per area: entry and flow, core engine or domain logic, data model and storage, ops/config/CI, and tests. Ask each one for **file:line citations with short quotes**, not summaries. For a small repo, read it directly. Either way, capture:
- **Why:** the purpose, in the code's own words (a service name, docstrings, comments).
- **Context:** who calls the system, what it calls, and where data comes from and goes.
- **Layers:** folders and their responsibility, plus the one file to open first in each.
- **One request or run, start to finish:** the ordered steps, each with a citation, including the failure path.
- **The 3 to 5 core ideas** a newcomer must grasp, for example a data transformation, a rule format, a decision procedure, or a dependency mechanism. For each idea, collect a real snippet and the exact rules, edge cases and how failures are mapped.
- **Storage:** tables or files, columns, and who writes what.
- **Ops:** startup, health probes, metrics, logging, config overrides, deployment, and security posture as written.
- **Safety nets:** each test file, what it protects against, and its data source.
- **Loose ends:** TODOs, dead code (defined but never called), stale docs and comments, version or metadata drift, missing CI stages, features that are present but never wired up.
- **Git history** for the dates and commits behind any surprising behaviour.

### 3. Pick and trace a worked example
- Prefer an input the repo already contains: a test fixture, a synthetic case, or a sample file. Name it and cite where it is defined.
- Follow it through the current code step by step: input, transformation, decisions, output, storage. Show intermediate artefacts (a table of the input, what gets added, each decision and why, the output JSON shape, the stored rows).
- **Compare your trace with the repo's own expected results**, if a test asserts them. A mismatch is the most valuable finding. Use git history to explain it, mark it `traced by hand`, and list it first under "Confirm first".
- If you can execute it, do so and replace `traced by hand` with `ran`.

### 4. Write the page
Copy `template.html` (next to this file) into the scratchpad directory and fill it in. Keep its tokens, light and dark themes, sticky contents rail, plates for diagrams, provenance tags and component classes. Before writing, load the `artifact-design` skill and follow its page contract (title, allowed libraries, diagrams, theming, phone width).

Default section order. Rename sections to fit the system, and drop any that do not apply rather than padding them:

| Part | Sections |
|---|---|
| Orientation | 01 What it is and why it exists Â· 02 Words you need first (8â€“12 term cards) Â· 03 Where it sits (context diagram) Â· 04 The code, layer by layer (diagram + folder table) Â· 05 One request, start to finish (sequence diagram + numbered steps + failure callout) |
| Core ideas | 06â€“09: one section per core idea, each with a diagram or annotated snippet and a rules table |
| See it work | 10 Worked example (traced) Â· 11 Run it yourself (commands from the repo's own docstrings, scripts and manifests, plus prerequisites people miss) |
| Around the engine | 12 Where results are stored (ER or data diagram) Â· 13 Running in production Â· 14 Safety nets (tests table) |
| Taking over | 15 Room for improvement Â· 16 A first-week reading plan Â· 17 What this guide is based on |

Requirements for the content:
- **The hero** has an eyebrow line (repo Â· version Â· branch), a one-sentence lede, a facts strip of 3 to 5 counted numbers (each one counted, never estimated), and the provenance-tag legend.
- **Diagrams:** aim for at least 6 Mermaid diagrams, chosen from context flowchart, layer flowchart, sequence diagram, data or graph shape, logic or decision tree, dependency graph and ER diagram. Each one sits in a `.plate` and has a `figcaption` citing its source lines. Quote edge labels that contain special characters.
- **Annotated code:** at least one real snippet from the repo, trimmed and marked with numbered callouts.
- **An interactive widget**, only when a core idea is a state machine or rule propagation that is easier to feel than to read. Port the exact logic from the code and cite the function it mirrors. Default its inputs to the worked example.
- **Room for improvement** is grouped as Confirm first, Unfinished or dead paths, Quality, Housekeeping, and Paths not yet explored (`idea`). Rank items within each group. Every item ends with an `Evidence:` line of citations.
- **The reading plan** is five days, one area per day, in dependency order. Tell the reader which docs to skip if they are stale.

### 5. Verify before publishing
- Re-open every cited file and line range and confirm the claim and the line numbers still match. Fix or delete anything that does not. For a long page, hand this check to an agent with the list of claims and citations.
- Recount every number in the facts strip.
- Check that each `traced by hand` item really is labelled as such.
- Make sure the page contains no secrets, credentials, internal hostnames or personal data copied from config files.

### 6. Publish and report
- Publish with the Artifact tool, icon `book`, with a one-sentence description. The artifact is private by default. To revise it, republish the same file path.
- Reply to the user with:
  - the link;
  - a few lines on what the guide covers;
  - the top "Confirm first" finding;
  - a plain statement of what was and was not executed.

  Offer revisions. Do not paste the page into chat.
