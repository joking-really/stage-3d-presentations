# Full-screen Stage and the Studio collection

The player scales type uniformly and fills the browser with a responsive slide and WebGL canvas. An off-axis camera places the subject in the remaining space beside the copy. Narrow screens put artwork above the text. Fullscreen is available with **F** in supported browsers. The player fills its own viewport, so a host page must also give an embedded deck the space it needs. Rebuild old exports to apply this change.

## Find a style

The [gallery](../examples/Stage-3D-Gallery.html) has 124 playable styles. Press **G** and search for a style name or object. Press **L** to switch to a static illustration. The gallery command requires `--reference-only` and is for browsing presets. For a smaller gallery add `--collection classic` or `--collection studio` when building.

The 24 original scenes are joined by 100 new Studio presets. Each has a distinct subject and a unique pairing of one of 20 spatial arrangements with one of five finishes. The presets share rendering code. See [direction and model search](../skills/stage-3d-presentations/references/studio.md) for commands, licenses and a worked brief.

## Asset coverage

| Source | Assets | How to use them |
| --- | ---: | --- |
| Kenney | 4,812 GLBs | All bundled offline, including the 100 Studio defaults. |
| LDraw | 5,781 construction components | Bundled mesh data with per-part attribution. |
| Objaverse | 6,015 models | Fetch individually after checking each license. |
| Poly Haven | 522 models | Open the source entry and prepare the model or a local render. |
| Poly Haven | 879 materials | Apply a selected material while authoring a custom scene. |
| Poly Haven | 1,088 HDRIs | Use as lighting for a separate render or a custom environment. |

The authoring catalog contains 19,097 records, including 10,593 offline 3D subjects. The builder reads local files and embeds selected assets and textures. Playback works offline. The 163 [reference examples](../skills/stage-3d-presentations/references/techniques.md) are links for developers and are excluded from the count of playable styles.

## Verify a change

Run `python3 tests/smoke.py` and, with Playwright and Chromium available, `node tests/viewport.cjs`. The browser test visits eight viewport sizes, checks copy and controls in the lightweight gallery, samples WebGL cues, and exercises index search. Use `node tests/viewport.cjs /path/to/deck.html` for another Stage export. The optional `CHROMIUM_PATH` selects a local Chromium executable. Use the [development guide](development.md) to regenerate stills. The poster helper crops the illustration from the full canvas.

Model integrity uses SHA-256 digests for the [pinned model tree](https://github.com/shorepine/kenney/tree/3694c6879e487c108f55677be7dd2ca75b07cc3b/3d). The Poly Haven index records identifiers, types and categories from its [public metadata API](https://polyhaven.com/our-api). Model loading does not certify the visual fit of every model and preset pairing. Review each final deck on its target display.
