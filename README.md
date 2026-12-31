# Stage 3D Presentations

Turn a brief into a speaker-controlled 3D talk that opens from a single HTML file. Let the room choose what happens next. Take a vote, change a number in front of the audience, then rewind to see why the decision changed.

![Six rendered Stage directions, including a watch, an exploded lens, a satellite, three doors, a chart and a city](docs/scenes.jpg)

Stage includes a portable [agent skill](skills/stage-3d-presentations/SKILL.md), a Python builder, 124 playable Three.js styles, four editable storyboards, a cue-based audio mixer and a live presenter view. Python 3.9+ and its standard library are enough to build. A modern browser with WebGL 2 gives full motion. No server, API key or network connection is required for playback.

[Explore full-screen layouts and Studio](docs/studio.md). The slide and 3D canvas fill the viewport, including ultrawide monitors and portrait screens. Search 10,593 offline 3D assets (4,812 Kenney objects and 5,781 LDraw construction components), 6,015 additional Objaverse downloads and 2,489 Poly Haven source links.

## Choose a design

[The City of the Future · interactive chooser](examples/City-of-the-Future.html) · [Download the HTML](https://github.com/joking-really/stage-3d-presentations/raw/refs/heads/main/examples/City-of-the-Future.html)

Open the downloaded file in a browser to compare five design previews and enter a slide count. The chooser runs locally. Send the selection back to the presenter or agent to build the talk.

Start by asking the user to pick one of five ranked visual options and confirm the length. The suggested length is eight slides unless specified. Wait for the reply before creating the deck. There are 120 authored designs in 12 families covering 2D, WebGL, scrolling landscapes, walking tours, zooming artwork and more. These use shared renderers and some draw on the existing scene presets. See [selection and sources](skills/stage-3d-presentations/references/selection.md).

```sh
python3 skills/stage-3d-presentations/scripts/stage.py choose "A journey through the city" --taste "2d 3d city walking scroll world zoom art cinematic" -o options.html
python3 skills/stage-3d-presentations/scripts/stage.py choose "City growth" --taste "scroll world" --slides 6 -o city.html
```

Use options.jsonl with an A2UI v0.9.1 host or open options.html offline. For the latter, pick a preview and save stage-choice.json next to your brief. Build the selected design with the following command.

```sh
python3 skills/stage-3d-presentations/scripts/stage.py build brief.json --selection stage-choice.json options.jsonl -o talk.html
```

For a chat reply use `--reply "$USER_REPLY" options.jsonl` in place of `--selection stage-choice.json options.jsonl`. A name or number selects the proposed count. A response such as “2, 6 slides” changes the length. Both check and build require a choice. Old menus without a count need to be regenerated. Press W and S to move between stops in walking tours. Use the wheel or arrows for progressive scenes.

## Download a demo

Save the HTML file and open it in Chrome, Edge, Firefox or Safari on a laptop. If GitHub shows source, click **Download raw file**. Keep JavaScript enabled. All three files include stills for devices without WebGL.

- [Twenty Seconds · narrated discovery exercise](examples/Twenty-Seconds.html) · [Download film](https://github.com/joking-really/stage-3d-presentations/raw/refs/heads/main/examples/Twenty-Seconds.html)
- [124-style gallery](examples/Stage-3D-Gallery.html) · [Download gallery](https://github.com/joking-really/stage-3d-presentations/raw/refs/heads/main/examples/Stage-3D-Gallery.html)
- [Three-minute Open Lab simulation](examples/Stage-Open-Lab.html) · [Download simulation](https://github.com/joking-really/stage-3d-presentations/raw/refs/heads/main/examples/Stage-Open-Lab.html)

Press **Space** to advance, **←** to return, **G** for the index or **P** for presenter notes. In Open Lab, press **1**, **2** or **3** at the vote.

## Try the narrated example

A fictional admissions director wants an AI agent. You have twenty seconds to ask a question. Then a receipt turns up. Follow the money from the bank to the fee ledger and see what actually stopped the applicant.

Open **Twenty Seconds** and press **A** to watch the 60-second version. During the countdown press **Space** once to take control. At zero the slide waits for your audience. Press **Space** again for the reveal. Press **V** to switch between full narration, a live presenter mix that keeps the buyer, and voice off. The score drops beneath speech. Use **C** for captions.

The [editable example](examples/twenty-seconds/talk.json) includes its own local speech, music, effects and fictional director image. For a longer session, start with [The Human Advantage](skills/stage-3d-presentations/assets/examples/human-advantage.json), a 13-cue, three-minute script with timed captions and speaker notes. It has no recorded tracks attached. Adapt the words and supply your own recordings. See the [directing guide](skills/stage-3d-presentations/references/cinematic.md) and [audio fields](skills/stage-3d-presentations/references/format.md#narrated-playback).

To work from either sample, offer a menu with its original length, then save its returned choice. Run the matching build after selection.

```sh
python3 skills/stage-3d-presentations/scripts/stage.py choose "Twenty Seconds" --slides 5 -o exercise-options.html
python3 skills/stage-3d-presentations/scripts/stage.py build examples/twenty-seconds/talk.json --selection choice.json exercise-options.jsonl -o exercise.html
python3 skills/stage-3d-presentations/scripts/stage.py choose "Human Advantage" --slides 13 -o workshop-options.html
python3 skills/stage-3d-presentations/scripts/stage.py build skills/stage-3d-presentations/assets/examples/human-advantage.json --selection choice.json workshop-options.jsonl -o workshop.html
```

The builder uses local MP3 or WAV files. It embeds media for offline playback and never sends your script to an audio provider. Add recordings after checking permission to use them. Playback begins on a user gesture.

## Try the Open Lab example

From the repository root, run

```sh
python3 skills/stage-3d-presentations/scripts/stage.py choose "Open Lab" --slides 12 -o lab-options.html
# Wait for the user to save their selection as stage-choice.json.
python3 skills/stage-3d-presentations/scripts/stage.py build skills/stage-3d-presentations/assets/examples/pitch.json --selection stage-choice.json lab-options.jsonl -o lab.html
```

On Windows, use `py -3` if needed. Open the resulting HTML directly in your browser. Press **G** to jump to a scene.

In **Open Lab**, a dean says every computer works. A class test tells a different story. Lead the room through a three-minute procurement exercise. Ask a question, wait twelve seconds and let the room choose between a loan, a timetable change and a cloud trial. Press **−** four times to see how a smaller class affects the shortage. All three paths end with a second vote. The campus and numbers are fictional.

## Install for an agent

Download the repository or clone it, then run the installer from the repository root. Replace the project path with the directory where the agent works.

```sh
git clone https://github.com/joking-really/stage-3d-presentations.git
cd stage-3d-presentations
python3 install.py --for codex --project /path/to/your/project
```

| Client and reference | Installer option | Location under project or workspace |
| --- | --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | `--for codex` | `.agents/skills/` |
| [Antigravity](https://antigravity.google/docs/skills/) | `--for antigravity` | `.agents/skills/` |
| [Gemini CLI](https://geminicli.com/docs/cli/using-agent-skills/) | `--for gemini` | `.agents/skills/` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `--for claude` | `.claude/skills/` |
| [OpenCode](https://opencode.ai/docs/skills/) | `--for opencode` | `.opencode/skills/` |
| [OpenClaw](https://docs.openclaw.ai/tools/skills) | `--for openclaw` | `skills/` in the selected workspace |
| [Hermes Agent](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills) | `--for hermes` | `~/.hermes/skills/` by default, omit `--project` |

The default `--for shared` copies into `.agents/skills/`. Install just once for agents sharing that directory. Use `--dry-run` to preview the destination or `--dest /your/skills` to choose a custom parent. The installer appends `stage-3d-presentations` and refuses existing destinations. To update, move your previous copy aside first. To uninstall, remove only your installed copy.

Agent discovery depends on version, profile and workspace trust. Reload the agent if needed. If the client lacks skill discovery, give it the path to [SKILL.md](skills/stage-3d-presentations/SKILL.md) and let it read that file. The CLI also works independently. Installer tests exercise local file placement. Individual client implementations may differ.

## Give the agent a brief

> Use Stage 3D Presentations. Make a two-minute talk for a university buying committee. Show the difference between a computer that starts and one that completes the class assignment. Let the audience choose a pilot. Keep all supplied counts exact, mark invented examples, add speaker notes and deliver one offline HTML file. Explain your style choice and test every route.

For a data talk, supply the units, dates, categories and the decision being made. A [worked port operations report](skills/stage-3d-presentations/assets/examples/report.json) includes both a monthly series and signed differences from plan.

## Direct the visual story

```sh
python3 skills/stage-3d-presentations/scripts/stage.py recommend "Cloud hosting, server capacity and the cost of delays"
python3 skills/stage-3d-presentations/scripts/stage.py catalog
python3 skills/stage-3d-presentations/scripts/stage.py check brief.json --selection stage-choice.json options.jsonl
python3 skills/stage-3d-presentations/scripts/stage.py build brief.json --selection stage-choice.json options.jsonl -o talk.html
```

Start with a copy of [pitch.json](skills/stage-3d-presentations/assets/examples/pitch.json) or use the [JSON contract](skills/stage-3d-presentations/references/format.md). The ranker uses English keywords and structured evidence. It explains five matches. During a build, image, timer, choice and numeric cues can receive their own treatment. Pin a style in the JSON for exact control. The builder renders authored content. The agent or author writes the story, verifies claims and adapts models.

| Product and detail | People and narrative | Systems and evidence |
| --- | --- | --- |
| Mechanical watch | Hanging gallery | Signed columns |
| Exploded lens | Three plain doors | Time-series ribbon |
| Laptop demo | Working stopwatch | Network topology |
| Lighting and material | Evidence file | Container port |
| Retail checkout | Theatre seats | City block |
| Server rack | Orbital motion | Cutaway home or computer lab |
| Earth and satellite | Split-flap display | Production line |
| Equipment case | Paper plane | Power generation |

These are stylised, procedural models. New subjects may require a new mesh. Read [scene authoring](skills/stage-3d-presentations/references/scene-api.md), [story direction](skills/stage-3d-presentations/references/direction.md) and [rehearsal](skills/stage-3d-presentations/references/qa.md). Keep physical counts, labels and charts consistent with the speaker's claims.

## Live controls

| Action | Keys |
| --- | --- |
| Advance and retrace the route | Space or →, then ← |
| Vote and adjust the live model | 1–4, + or − |
| Index, help and jump | G, H, Home, End |
| Rehearse from the beginning, then take control | A, then Space |
| Restart the current cue | R |
| Pause or resume the clock and audio | K |
| Full, Live or Off narration | V |
| Mute all audio or toggle timed captions | M or C |
| Open a separate presenter window | P |
| Show notes on the shared screen | N |
| Fullscreen, blackout, lightweight view | F, B, L |

Tap, swipe and scroll are supported. Landscape is best on phones. Use `?lite=1` to check the fallback and `?proof=1&cue=3` for a settled third cue. A basic fallback shows type, data or a supplied image. For detailed offline stills on machines without WebGL, follow [poster capture](docs/development.md).

The exported file contains notes, source text and embedded media. Review it before sharing. External action links require connectivity. Use only media you can distribute.

## Contributing and licensing

Run `python3 tests/smoke.py` before submitting changes. [Development notes](docs/development.md) cover browser tests and bundling.

Original code and materials use the [MIT License](LICENSE). Bundled Three.js carries its MIT notice. Font software keeps its SIL Open Font License. See [notices](skills/stage-3d-presentations/assets/NOTICE.txt). The director is fictional. The example uses AI-generated original music, effects, speech and a synthetic photograph. No real customer data or personal contact details are included. Your own content keeps its original rights.
