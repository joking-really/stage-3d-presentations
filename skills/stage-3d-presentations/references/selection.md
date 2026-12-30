# From brief to selection

## Rank the designs

Run from the skill folder. Replace /project and the sample inputs. Use a short subject in the language of the talk. Translate useful matching terms to English in the taste field and localize any commentary. Add explicit exclusions with --avoid. Convert visual references to traits such as contrast, texture, typography, camera height and depth. Keep the output original. Ask about an ambiguous reference only if it materially changes the work.

```sh
python3 scripts/stage.py choose "The city on foot" --taste "walking cinematic city" --slides 8 -o /project/options.html
```

Ask which of the five to use and include the proposed count in the question. Eight is the proposal when unspecified. A user-provided count overrides it. The title and ending count toward the total. Never derive length from a gallery or the number of models, styles or reference materials. End the turn with the choice pending. Use the original JSONL for the user's response. Opening a new chooser creates a new surface, even for identical inputs.

The local ranker uses the title, subject, palette, family and tags. It favours explicit preferences and increases diversity for a mixed brief. Check the shortlist against the actual content. The formula cannot interpret an image or infer taste without your input. Prefer a more specific brief over letting generic keyword matches dictate the result. For fewer than five eligible results, resolve conflicting constraints with the user. Keep the exact options.jsonl for the active request.

## Show the five and wait

Send each line of options.jsonl as a separate [A2UI](https://a2ui.org/) v0.9.1 server message in order through the host's native transport. The basic catalog uses the v0.9 namespace. Each Card includes a local WebP Image, family, title, rationale and Button. Allow the normal host renderer to construct the UI. Do not paste protocol data into chat. If the renderer cannot display inline images, provide the HTML previews alongside it.

The standalone HTML reads the same five buttons and renders local previews. Choose by click or 1–5. The page dispatches a local a2ui-action event and can save a client event as stage-choice.json. A downloaded page has no connection to the conversation. In chat, accept a reply with the number, exact name or ID as well as the saved file. When available use a single five-option question with the same labels and order. Do not ask for a second confirmation.

## Apply the answer

For a returned client event, save the JSON object as choice.json. The builder checks the surface, source button, rank and design before using it. Never take a client-supplied path or code as an action. For chat, use `--reply "$USER_REPLY" /project/options.jsonl` at both steps. Pass the chosen rank (1–5), displayed name or offered ID. If the user gives a changed length with the design, normalize their answer to the form `2, 6 slides`. A single number only answers the design question. Do not invent a rank or change the proposed length without their reply. The only exceptions are an already specified design and count or explicit delegation. If a user already chose an exact ID, include that ID in --taste and verify it appears. When editing an old project with no saved options, create a fresh menu. Do not reuse answers from other tasks.

```sh
python3 scripts/stage.py check /project/brief.json --selection /project/choice.json /project/options.jsonl
python3 scripts/stage.py build /project/brief.json --selection /project/choice.json /project/options.jsonl -o /project/talk.html
```

A minimal brief for a user who chose Old town walk and three slides follows. Use `--reply "old-town-walk, 3 slides" /project/options.jsonl` only when that was their answer and the menu included it.

```json
{"title":"The city on foot","design":"old-town-walk","slides":[
  {"title":"Start at the station","body":"Follow the bell along the arcade."},
  {"title":"Look up at the arch","body":"The stonework marks the old boundary."},
  {"title":"Find the river","body":"The bridge opens onto the skyline."}
]}
```

The selected design sets layout, palette, typography and scene language. Keep it across the story. For a measured chart, image, Studio asset or special 3D demonstration, use the relevant cue fields. Explicit cue styles replace the illustration for that cue. A deck palette or individual palette can override the default. Review all cue overrides inherited from an old deck. Use `catalog` to look up 124 scene presets, separate from the 120 presentation designs. Some directions use these scenes. Do not add the counts together as unique independent engines.

## Direct movement

Each family has ten variants in [the design registry](../assets/designs.json). The visual motifs are authored starting points. Adapt the narrative, locations and art to the subject. Generated bars, code marks, terrain, routes and statistics are illustrations. Use checked facts and real data cues for claims.

- Spatial canvas connects ideas by position, angle and scale.
- Graphic editorial pairs typography with a 2D graphic.
- Scroll world uses layered terrain or a skyline and wheel movement.
- Explainer introduces steps through panels and diagrams.
- Dimensional studio uses lit WebGL scenes and physical subjects.
- Walking tour moves an eye-level camera through a stylized perspective environment. W and S move between stops. Use actual site assets for an accurate reconstruction.
- Atlas follows schematic routes. Use verified geodata for factual maps.
- Generative art animates type and procedural patterns.
- Scroll editorial moves panels beside anchored text.
- Story world links one illustrated setting to the next.
- Interactive desk presents evidence in a workspace. Add choices, links or simulations for audience decisions.
- Zoom art moves through nested frames. Write the cues from the whole to the detail.

Test partial wheel movement, forward and reverse navigation, reduced motion and touch. Use several cues of the same design to see continuous motion. Static preview images show one moment. A transient gallery cue cannot demonstrate a whole journey.

## Technique sources

The directions are original MIT project implementations. Source IDs record research into published techniques. No third-party deck or framework license is implied by the ID. The bundled engine, fonts and models retain their respective notices.

- S1 [impress.js](https://github.com/impress/impress.js) for spatial sequencing
- S2 [reveal.js](https://github.com/hakimel/reveal.js) for slide hierarchy
- S3 [Scrollama](https://github.com/russellgoldenberg/scrollama) for progress-driven storytelling
- S4 [Slidev](https://github.com/slidevjs/slidev) for technical explanations
- S5 [Three.js](https://threejs.org/examples/) for camera and object studies
- S6 [A-Frame](https://aframe.io/docs/) for camera-height navigation
- S7 [MapLibre](https://maplibre.org/maplibre-gl-js/docs/examples/) for route composition
- S8 [p5.js](https://p5js.org/examples/) for procedural graphics
- S9 [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) for pinned layouts, concept only
- S10 [Theatre.js](https://github.com/theatre-js/theatre) for scene choreography
- S11 [D3](https://github.com/d3/d3) for graphical relationships
- S12 [model-viewer](https://github.com/google/model-viewer) for subject framing


## Catalog exports

Only when the user explicitly requests a gallery or visual index, run `python3 scripts/stage.py gallery --reference-only --collection journeys -o /project/gallery.html`. This exports one sample per design. It is separate from a talk and from the five-option chooser. Never substitute it for either. Use `designs` and `catalog` for text lookup.
