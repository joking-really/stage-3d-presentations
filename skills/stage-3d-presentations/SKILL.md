---
name: stage-3d-presentations
description: Design, build, revise and QA speaker-controlled 3D animated HTML decks. Use for single-file offline presentations, cinematic product reveals, data stories, classroom simulations, pitch decks, interactive choices, timed audience questions, adaptive music, voiceover, captions, speaker scripts and adapting an existing HTML presentation. Select from 24 original WebGL styles or extend the scene code.
---

# Stage 3D Presentations

Deliver a working talk. Treat every visual as part of the speaker's explanation. Use a browser with JavaScript and WebGL 2 for full motion. Build with Python 3.9+ and its standard library. The HTML works from disk without a server or runtime downloads.

## Start with the brief

1. Identify the audience, the decision they must make, the speaking time, language, brand, projector and mandatory facts. Use available context before asking questions. If a reference deck exists, open it, run it, inspect controls and record the cues the user wants preserved. Keep the original and create a new version unless asked to replace it.
2. Write a small evidence ledger. Mark each claim as supplied, verified, simulated or unresolved. Keep quoted prices, units, counts, deadlines, names, commitments and eligibility intact. Separate reach from outcomes, proposed trials from measured savings and invitations from guarantees. Label fictional clients and arithmetic assumptions on screen. Use sources in notes. Never copy credentials, chat history, private data or unrelated assets into deliverables.
3. Decide what the audience should predict before the reveal. Use an opening question, credible evidence, a concrete obstacle, a demonstration, a decision and one next action. Vary the structure with the task. See [Directing a talk](references/direction.md) for pacing, simulations, continuity, imagery and delegation.

## Choose a direction

Resolve all paths from the directory containing this file. In the shell examples, replace the sample filenames with actual paths. Keep generated decks outside this directory.

```sh
python3 scripts/stage.py recommend "Engineering team, show monthly throughput trends and justify another shift"
python3 scripts/stage.py catalog
python3 scripts/stage.py gallery -o styles.html
```

Use the ranking as a shortlist. Inspect the top candidates' fit and exclusions in [product](assets/scenes/product.json), [story](assets/scenes/story.json) or [systems](assets/scenes/systems.json). Read only relevant records. The selector uses keywords and structured fields, so translate non-English topic keywords for matching while keeping the deck in its requested language. Select a primary direction and report the reason in one sentence. Honour an explicit style. For mixed evidence, pin a separate style to the affected cue. Keep a common palette and visual motif. Avoid unrelated style changes just to exhibit the catalog.

## Direct a narrated talk

Use [cinematic direction](references/cinematic.md) and adapt the [180-second storyboard](assets/examples/human-advantage.json) for talks that move between a timed film and a live speaker. Put the spoken script in time-coded captions. Keep stage directions in notes. Record or generate original speech and music with available tools when requested. Verify pronunciation and timing by listening. Attach local tracks in the [audio contract](references/format.md#narrated-playback). The builder embeds and mixes supplied recordings. It does not synthesize audio.

Keep the discovery question fully readable and the timer free of narration. Let the audience answer, give a stronger example and use the physical model to explain why the difference matters. Test Space takeover mid-countdown, pause, replay and the final hold. Confirm Live keeps the buyer's line and leaves the speaker room. Report missing media honestly.

## Build the deck

1. Read [the JSON contract](references/format.md). Start from [a branching pitch](assets/examples/pitch.json) or [a measured comparison](assets/examples/report.json). Write audience-ready copy, make every cue title specific, and put spoken words and stage directions in notes. Never deliver the generic sample as the user's answer.
2. For new subject matter, adapt the actual geometry, camera and object behaviour in a project-local copy. Follow [the scene API](references/scene-api.md). A stock object that contradicts the topic is a failed design. Keep generated photographs as stills on an intentional surface. Model objects, depth, perspective, occlusion and movement with geometry. Use a real rendering workflow when photorealism is essential. The bundled examples are stylised.
3. Run the builder. Use `python` or `py -3` on systems where that launches Python 3.9+.

```sh
python3 scripts/stage.py check brief.json
python3 scripts/stage.py build brief.json -o talk.html
```

Choose manual control by default. A complete linear sequence of 180 seconds can also contain alternative branches. Measure each reachable path separately. Include concluding information on every path. Give the speaker recovery controls and one useful demonstration, such as how reducing class size can change a procurement decision.

## Verify before delivery

- Open the final HTML offline and review actual renders on a projector-sized viewport. Check the first frame, every settled cue, transitions in both directions, long titles, number labels, small screens and the final action. Use `?proof=1&cue=3` for a stable third cue, and `?lite=1` for fallback. Repeat the live test without query parameters. See [Rehearsal and QA](references/qa.md).
- Test Space, arrows, scroll, index, timing, notes, choices, calculations and reset after a wrong turn. Confirm links, replay every branch, and inspect console errors. If you cannot run a browser, say so.
- Deliver one descriptive HTML file unless the user asks for source or other formats. Mention controls, assumptions and verification limits. Keep internal production files separate.
