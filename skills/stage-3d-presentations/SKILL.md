---
name: stage-3d-presentations
description: Create or revise full-screen HTML presentations, 3D slide decks, animated talks, scroll worlds, walking tours, zoom art and 2D editorial slides. For a new presentation, ask the user to choose among five visual previews with the proposed slide count, then stop and wait for their reply before authoring.
---

# Stage 3D Presentations

## First response for a new presentation

**Ask for the design and length. End the turn after showing the options.** A request to make a deck, a detailed outline, “3D”, a preferred aesthetic, time pressure or a file attachment is not a choice. Do not generate a deck, draft slides, run a gallery, send an example deck, or write independent HTML while waiting. Never answer your own question.

1. If the subject is missing, ask for it. Otherwise use the current brief, audience and style preferences to rank the options. Use an exact slide count from the request if given. Otherwise propose **8 slides total** including title and closing. If the user provided a fixed outline, propose its length. Catalog sizes are never slide counts.
2. From the folder containing this file, run `python3 scripts/stage.py choose "TOPIC" --taste "PREFERENCES" --slides 8 -o /project/options.html` with the actual topic, preferences, proposed count and a fresh project path. This creates five previews and a matching options.jsonl. Read [selection](references/selection.md) for the handoff.
3. Show the five cards through A2UI when available. Otherwise give the interactive HTML preview and ask a single five-option question in the host UI or chat. Show each option's number, name and one useful difference. Ask **“Which design should I use for the proposed 8 slides? Reply with 1–5, or include a different length, such as ‘2, 6 slides’.”** Substitute the actual count. Make the question visible in the response. If the host asks asynchronously, keep the answer pending. A timeout or default option never counts.
4. **Stop here until the user answers.** Keep the original option order and files. If they request new options, show the new menu and wait again. If they supply only a length, keep the designs and ask which one. Treat ambiguous answers as pending. If they ask for a catalog specifically, see [catalog exports](references/selection.md#catalog-exports).

## After the user answers

Use the active chooser and the actual returned action or chat answer on both check and build. The selected design stays consistent. The agreed number counts every slide, including optional branches. Never pad, truncate, or change the answer to pass validation. Revise the content to fit.

For an edit, reuse the project's previous verified choice and agreed length when available. If missing, offer designs matching the original and propose the current length. Only skip the new question if the user has already given a specific design and count, or explicitly requests that you decide without asking. In those cases use the same chooser to resolve the specified design by ID or the delegated best fit, and state your decision. Never interpret a routine “create” request as delegated choice.

## Plan the talk

Deliver a working talk using Python 3.9+ and a browser with JavaScript. The HTML works offline. WebGL 2 enables full motion.

1. Identify the audience, the decision they must make, the speaking time, language, brand, projector and mandatory facts. Use available context before asking questions. If a reference deck exists, open it, run it, inspect controls and record the cues the user wants preserved. Keep the original and create a new version unless asked to replace it.
2. Write a small evidence ledger. Mark each claim as supplied, verified, simulated or unresolved. Keep quoted prices, units, counts, deadlines, names, commitments and eligibility intact. Separate reach from outcomes, proposed trials from measured savings and invitations from guarantees. Label fictional clients and arithmetic assumptions on screen. Use sources in notes. Never copy credentials, chat history, private data or unrelated assets into deliverables.
3. Decide what the audience should predict before the reveal. Use an opening question, credible evidence, a concrete obstacle, a demonstration, a decision and one next action. Vary the structure with the task. See [Directing a talk](references/direction.md) for pacing, simulations, continuity, imagery and delegation.

## Select an object and check the screen

Use [Studio direction and model search](references/studio.md) for the 100 Studio presets, their bundled subjects and 10,593 bundled models. Search with `python3 scripts/models.py search "wind"`. Prefer the built-in object when it fits. Use Kenney and LDraw offline. For the optional 6,015 Objaverse records, fetch only the selected model and check rights and credit. Treat the additional 2,489 Poly Haven results as external source links. Use [Three.js techniques](references/techniques.md) for custom work. Distinguish reference examples from runnable styles.

Use the adaptive stage as shipped. Keep its canvas and slide edge to edge. Let the camera reframe the artwork and the copy reflow. Check wide, square, portrait and projector views, including after a resize. Keep text and controls inside safe margins. For an older fixed-size deck, rebuild from its source with this player. Prior HTML exports retain their old layout.

## Direct a narrated talk

Use [cinematic direction](references/cinematic.md) and adapt the [180-second storyboard](assets/examples/human-advantage.json) for talks that move between a timed film and a live speaker. Put the spoken script in time-coded captions. Keep stage directions in notes. Record or generate original speech and music with available tools when requested. Verify pronunciation and timing by listening. Attach local tracks in the [audio contract](references/format.md#narrated-playback). The builder embeds and mixes supplied recordings. It does not synthesize audio.

Keep the discovery question fully readable and the timer free of narration. Let the audience answer, give a stronger example and use the physical model to explain why the difference matters. Test Space takeover mid-countdown, pause, replay and the final hold. Confirm Live keeps the buyer's line and leaves the speaker room. Report missing media honestly.

## Build the deck

1. Read [the JSON contract](references/format.md). Start from [a branching pitch](assets/examples/pitch.json) or [a measured comparison](assets/examples/report.json). Set the chosen deck-level design. Remove unrelated per-cue styles inherited from examples. Write audience-ready copy, make every cue title specific, and put spoken words and stage directions in notes. Never deliver the generic sample as the user's answer.
2. For new subject matter, adapt the actual geometry, camera and object behaviour in a project-local copy. Follow [the scene API](references/scene-api.md). A stock object that contradicts the topic is a failed design. Keep generated photographs as stills on an intentional surface. Model objects, depth, perspective, occlusion and movement with geometry. Use a real rendering workflow when photorealism is essential. The bundled examples are stylised.
3. Run the builder. Use `python` or `py -3` on systems where that launches Python 3.9+.

```sh
python3 scripts/stage.py check brief.json --selection choice.json options.jsonl
python3 scripts/stage.py build brief.json --selection choice.json options.jsonl -o talk.html
```

For chat selection replace `--selection choice.json options.jsonl` in both commands with `--reply "$USER_REPLY" options.jsonl` using the actual answer. Choose manual control by default. A complete linear sequence of 180 seconds can also contain alternative branches. Measure each reachable path separately. Include concluding information on every path. Give the speaker recovery controls and one useful demonstration, such as how reducing class size can change a procurement decision.

## Verify before delivery

- Confirm the exported count and design match the user’s answer. Check for accidental sample or catalog material.
- Open the final HTML offline and review actual renders on a projector-sized viewport. Check the first frame, every settled cue, transitions in both directions, long titles, number labels, small screens and the final action. Use `?proof=1&cue=3` for a stable third cue, and `?lite=1` for fallback. Repeat the live test without query parameters. See [Rehearsal and QA](references/qa.md).
- Test Space, arrows, scroll, index, timing, notes, choices, calculations and reset after a wrong turn. Confirm links, replay every branch, and inspect console errors. If you cannot run a browser, say so.
- Deliver one descriptive HTML file unless the user asks for source or other formats. Mention controls, assumptions and verification limits. Keep internal production files separate.
