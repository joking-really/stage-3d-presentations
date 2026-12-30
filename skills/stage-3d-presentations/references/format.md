# Deck JSON contract

Save plain UTF-8 JSON. Put all media beside the brief or below that folder. Keep inputs local. The HTML includes the brief data, speaker notes and original embedded images, even when off-screen. Redact private content and remove sensitive image metadata before sharing.

## Deck

- Require a short string `title` and an array `slides` matching the agreed length exactly (1–150 cues). Count every slide, including alternate branches.
- Add optional short `brand` for the header, `brief`, `goal`, `audience` for ranking, and `lang` as a language tag. These are plain strings.
- The builder sets `design` from the answer. If supplied, it must match that choice on every cue. The JSON alone does not authorize export. See [selection](selection.md) for A2UI events and exceptions.
- Set `style` to a catalog ID or `auto`. The builder recommends a deck-wide style, with special handling for data, image, timer and choice cues. A slide's explicit ID wins. A per-slide `auto` selects using that cue's content.
- Set `palette` on the deck or a cue to five six-digit hex strings in order of background, foreground, accent, secondary text and metal. Foreground and secondary text need 4.5 to 1 contrast, large accents 3 to 1. A cue override wins.
- Pass the same `--selection` or `--reply` and menu to check and build. A scene style cannot replace the choice. Use `--force` to replace an existing generated output deliberately.

- Optional `--posters DIR` on build and gallery embeds a matching set of transparent WebP canvas stills named `01.webp`, `02.webp` and so on. Regenerate the full set after any edits. Never use stills from a different deck.

## Cue

Use `title` as the claim. Wrap a short phrase in single asterisks for emphasis. All other fields below are optional. HTML markup is displayed as text.

| Field | Value |
| --- | --- |
| id | Unique ASCII identifier, defaults to cue-1, cue-2 and so on |
| body, kicker | Supporting sentence and short eyebrow |
| notes, source | Presenter directions, source or uncertainty, visible with P or N |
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

## Narrated playback

Set `cinema` to true for an explicit first gesture. A soundtrack, captions or a full-bleed photograph also enables this start screen. The first Space begins the opening cue. A starts the timed route. The first Space during that route keeps the current time and returns control to the presenter. The next Space advances. V independently selects Full, Live or Off narration. C toggles captions, K pauses everything and M mutes the mix. Resume after a hidden tab with K.

A cue can look like this inside `slides`.

```json
{
  "id": "buyer",
  "title": "“Can you help us?”",
  "seconds": 7,
  "backdrop": "media/office.webp",
  "alt": "A fictional buyer at a conference table",
  "audio": {"voice":"media/buyer.mp3", "live":true, "music":"media/room.mp3", "loop":true},
  "captions": [[0.2,3.4,"Our help desk is overwhelmed."],[3.5,6.2,"Can you help us?"]],
  "notes": "Wait until the buyer finishes. Ask for one discovery question."
}
```

- Put the exact spoken lines in `captions`. Each entry has start and end seconds relative to this cue and up to 120 characters. Keep intervals ordered, within the cue and free of overlap. Retain speaker directions separately in `notes`. The supplied 180-second storyboard includes a proposed script and timing. Supply actual recordings for narration.
- Use local MP3 or WAV paths under the brief directory for `audio.voice`, `audio.music` and `audio.effects`. Omit unused keys. Keep each file under 24 MB and total audio under 96 MB. Decode on demand and reuse shared clips. Speech plays once in Full. Only speech with `live: true` plays in Live. Off keeps score and effects. The score drops beneath speech, then rises when it finishes. For a seamless music bed use `loop: true`. Quiet it during a manual hold. Avoid looping the exercise or close. Use the [cinematic guide](cinematic.md) for timing and handoffs.
- A `backdrop` replaces the object for that shot. Use a local PNG, JPEG or WebP with `alt`. Keep the subject opposite the text and use a dark palette. Give timed or chart evidence its own cue. Set `style` to `network-atlas` and `variant` to `payment` for a bank-to-finance-to-portal trace.

## Studio objects

Use [Studio direction](studio.md) to override a Studio subject with a case-sensitive `asset` ID plus descriptive `alt`. Keep the numeric `model` field for live calculations. Supply photographic backdrops on a separate cue.
