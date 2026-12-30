# Development

Run the standard-library suite with `python3 tests/smoke.py`. It checks the model registry, style routing, all three demo paths, escaping, validation, builds, overwrite protection and installer destinations. It does not launch third-party coding agents.

## Capture stills for older machines

On a WebGL 2 machine, generate the deck, capture the 3D canvas for each cue, then rebuild with those stills. Playwright and its browser are optional development dependencies. Run these commands in a development checkout. Only open trusted local decks.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
python3 skills/stage-3d-presentations/scripts/stage.py gallery --reference-only -o original.html
node tools/posters.cjs original.html posters
python3 skills/stage-3d-presentations/scripts/stage.py gallery --reference-only --posters posters -o portable.html
```

Choose a new output directory for each capture. For a custom deck, replace both `gallery --reference-only` invocations with `build brief.json --selection choice.json options.jsonl`. Keep the same source, media and style overrides. A different cue order invalidates the stills. Open the result with `?lite=1`. The typography and interaction layer remain live. Verify every cue against its original. The optional CHROMIUM_PATH environment variable selects an existing Chromium executable.

## Change a scene

Use the [scene API](../skills/stage-3d-presentations/references/scene-api.md). Keep artwork, metadata, selector keywords and tests consistent. Rehearse forwards and backwards. Check 16:9 and 4:3 viewports, reduced motion, menus, exact chart labels, model limits, popup notes, offline operation and a real GPU when available. Use a clean browser context with no network access for the offline pass.

## Rebuild the bundled runtime

The checked-in subset works as delivered. To change the exported Three.js classes, edit `tools/bundle.cjs` and run the following from a development checkout. This replaces the local runtime source file.

```sh
npm install --no-save --package-lock=false three@0.171.0 esbuild@0.28.2
node tools/bundle.cjs
python3 tests/smoke.py
```

Keep the license header. Verify the result visually as well as running the smoke suite.

## Narrated playback test

After installing the optional Playwright dependency and Chromium, run `node tests/cinema.cjs`. Allow about 100 seconds. The test opens the shipped narrated HTML offline. It measures the one-minute film, checks audio with a Web Audio analyser and rehearses mid-clock takeover, pausing, replay, menus and lightweight mode. The WebGL pass requires a browser with WebGL 2. Audio levels confirm output, so listen separately for clarity and pronunciation.

The shared player uses a monotonic timeline. It carries frame delays into the next cue, pauses when hidden and cancels stale audio decodes. Voice, music and effects stay separate. Trigger audio from a real gesture. Leave narration disabled for audience silence. Use `?proof` for settled poster capture. Capture each new visual with its own storyboard, then rebuild with `--posters` for detailed lightweight stills.
