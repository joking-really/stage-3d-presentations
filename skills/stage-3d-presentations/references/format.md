# Deck JSON contract

Save plain UTF-8 JSON. Put all media beside the brief or below that folder. Keep inputs local. The HTML includes the brief data, speaker notes and original embedded images, even when off-screen. Redact private content and remove sensitive image metadata before sharing.

## Deck

- Require a short string `title` and an array `slides` with 1–100 cues.
- Add optional short `brand` for the header, `brief`, `goal`, `audience` for ranking, and `lang` as a language tag. These are plain strings.
- Set `style` to a catalog ID or `auto`. The builder recommends a deck-wide style, with special handling for data, image, timer and choice cues. A slide's explicit ID wins. A per-slide `auto` selects using that cue's content.
- Set `palette` on the deck or a cue to five six-digit hex strings in order of background, foreground, accent, secondary text and metal. Foreground and secondary text need 4.5 to 1 contrast, large accents 3 to 1. A cue override wins.
- The `--style ID` command option replaces the main style only. Use `--force` to replace an existing generated output deliberately.

- Optional `--posters DIR` on build and gallery embeds a matching set of transparent WebP canvas stills named `01.webp`, `02.webp` and so on. Regenerate the full set after any edits. Never use stills from a different deck.

## Cue

Use `title` as the claim. Wrap a short phrase in single asterisks for emphasis. All other fields below are optional. HTML markup is displayed as text.

| Field | Value |
| --- | --- |
| id | Unique ASCII identifier, defaults to cue-1, cue-2 and so on |
| body, kicker | Supporting sentence and short eyebrow |
| notes, source | Spoken script and source or uncertainty, visible with P or N |
| seconds | 1–3600, defaults to 12 |
| metric | Short string for the kinetic type model |
| layout | right or left places the object there. poster enlarges it. center places it below the title |
| variant | With floor-cutaway, set lab to model a teaching room with 16 computer stations. Omit for the apartment |
| image, alt | PNG, JPEG or WebP path under the brief directory and an accompanying description. Use gallery-walk |
| lang | Language tag for this cue |
| next | Destination cue ID for advancing. Without a destination the sequence continues in file order |

Add at most one of the following to a cue.

- `values` and `labels` are parallel arrays of 1–8 finite numbers and short strings. Choose data-columns or trend-ribbon. Put the unit suffix in `unit`. The HTML also shows exact values. Sort time series chronologically before building. Split large datasets explicitly and explain any aggregation.
- `timer` is a positive number of seconds up to the cue duration. Allow time for silence. R restarts it.
- `choices` contains 2–4 objects with `label` and `to`, a destination ID. Space and autoplay follow `next` or the first choice. Previous retraces visited cues. End at a shared closing cue and avoid automatic cycles.
- `model` contains `input` and `output` labels, finite numeric `min`, `max`, `step`, `start`, `base` and `rate`. The displayed output equals base plus rate times input. Use appropriate units. Verify floor, ceiling and rounding. Stick to small, easy-to-read values.
- `link` is an object with `label` and an absolute HTTPS `url`. Links need internet access. Embed an offline short address as visible copy when useful.

## Limits

Use short headers, 6–9 words per title, up to 2–3 lines of body text and one interaction per cue. Split before shrinking. In scripts with connected letters, animate whole words and verify glyph coverage on the presentation machine. Use `G` to inspect every cue and `H` for help.
