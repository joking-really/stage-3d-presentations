# Direct a Studio scene

Choose a style by its purpose, then fit the subject to it. Run `python3 scripts/stage.py catalog` and search the output. Read the matching line in [studio.json](../assets/scenes/studio.json) for its model, opening question, movement and palette. Use the question as a starting point and rewrite it for the audience. Keep one coherent finish across a sequence unless the story changes.

The 100 MIT-licensed Studio presets combine 20 spatial arrangements with 5 finishes. Each has a distinct bundled Kenney subject. Use a turntable for a product reveal, a grid for a footprint, a scanner for inspection, a conveyor for a handoff, a compass for orientation, a network for relationships or a balance for a trade-off. Use `data-columns` and `trend-ribbon` for measured comparisons. The scale and moving marks on Studio props are illustrative.

- **Studio** retains the model's colours and textures under studio lighting.
- **Porcelain** simplifies the silhouette with a matte material and italic type.
- **Blueprint** pairs a technical grid with outlined geometry and monospace type.
- **Signal** uses emissive edging, a dot field and a display headline.
- **Bronze** uses a polished metal finish and concentric contours.

## Choose a model

Search locally. A result marked `bundled` is ready offline. For a result marked `fetch`, run the explicit download once with the cache directory named `models` next to the brief. Run these commands from the skill folder and replace the example project path.

```sh
python3 scripts/models.py search satellite --kind model
python3 scripts/models.py search gear --source LDraw
python3 scripts/models.py search sculpture --source Objaverse
python3 scripts/stage.py check /project/talk.json --selection /project/choice.json /project/options.jsonl
python3 scripts/stage.py build /project/talk.json --selection /project/choice.json /project/options.jsonl -o /project/talk.html
```

Use an exact, case-sensitive catalog key without the extension. Omit `asset` for the preset's built-in subject.

```json
{"title":"Relay test","slides":[
  {"title":"Where does the signal go?","style":"signal-window","asset":"space/satelliteDish_large","alt":"A dish antenna points towards the relay."},
  {"title":"Which relay can take over?","style":"relay-network"}
]}
```

Build and check never fetch media. The helper checks the Kenney files against their pinned digests. All 4,812 Kenney objects are bundled. Only selected models and their maps are embedded. A corrupt cached file fails validation. Move it aside before fetching a clean copy. Avoid putting the whole catalog into a talk. The loader uses the default pose of the model and animates the set. Inspect proportions, orientation, faces, lighting and the silhouette at several times, especially when replacing the original subject. Use a dedicated scene for moving joints, animated characters or exact engineering diagrams.

## Model sources

Search 5,781 additional [LDraw parts](https://library.ldraw.org/) using `--source LDraw`. Set `asset` to `ldraw/32270` to illustrate a gear. Use a Studio cue with alt text. These construction components are real monochrome meshes. The converter keeps triangular faces, triangulates quads and recursively applies transforms. Colour patterns and edge lines are omitted. Preserve the credit panel under G. The [terms](../assets/mesh/licenses.txt) cover authors, modification history and applicable CC BY versions. In the authoring pack, inspect `primitive(path)[0]` in scripts/models.py for the embedded source metadata. Source URLs use https://library.ldraw.org/library/official/ followed by each original path.

For a wider subject range, search 6,015 additional models using `--source Objaverse`. Check the item page, creator, brand rights and license. Use `python3 scripts/models.py fetch objaverse/ID --cache /project/models` on the chosen entry. Preserve the automatic credit and document further modifications. These are external downloads from [Objaverse Clean GLB](https://huggingface.co/datasets/codepawl/objaverse-clean-glb) using the standard engine variant. Validate the rendered result. The index retains each license and author, and the individual models may be CC BY 4.0 or CC0. Objaverse 1.0 is by the Allen Institute for AI, Deitke et al. (2022), [ODC-By 1.0](https://opendatacommons.org/licenses/by/1-0/).

## Sources and scope

- Search 4,812 CC0 Kenney models in 49 kits from [the pinned mirror](https://github.com/shorepine/kenney/tree/3694c6879e487c108f55677be7dd2ca75b07cc3b/3d). See [Kenney's license information](https://kenney.nl/support). The 100 Studio default subjects are part of this total.
- Search 2,489 [Poly Haven](https://polyhaven.com/) CC0 assets by keyword or kind. These are source links for 522 models, 879 materials and 1,088 HDRIs. Use the source page to acquire the required resolution. Prepare a local render in a 3D tool and use a WebP backdrop, or implement the required lighting or material in a custom scene. The fetch command accepts indexed model IDs only. Review [asset licensing](https://polyhaven.com/license) and [API terms](https://polyhaven.com/our-api).
- For other effects, consult the [Three.js technique index](techniques.md). These references require implementation. Keep third-party media rights separate from code licenses.

For more source material, see [Quaternius packs](packs.md). Check the format and license before conversion.
