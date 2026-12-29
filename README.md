# Stage 3D Presentations

Turn a brief into a speaker-controlled 3D talk that opens from a single HTML file. Let the room choose what happens next. Take a vote, change a number in front of the audience, then rewind to see why the decision changed.

![Six rendered Stage directions, including a watch, an exploded lens, a satellite, three doors, a chart and a city](docs/scenes.jpg)

Stage includes a portable [agent skill](skills/stage-3d-presentations/SKILL.md), a Python builder, 24 Three.js scenes, two editable storyboards and a live presenter view. Python 3.9+ and its standard library are enough to build. A modern browser with WebGL 2 gives full motion. No server, API key or network connection is required for playback.

## Download a demo

Save the HTML file and open it in Chrome, Edge, Firefox or Safari on a laptop. If GitHub shows source, click **Download raw file**. Keep JavaScript enabled. Both files include stills for devices without WebGL.

- [24-scene gallery](examples/Stage-3D-Gallery.html) · [Download gallery](https://github.com/joking-really/stage-3d-presentations/raw/refs/heads/main/examples/Stage-3D-Gallery.html)
- [Three-minute Open Lab simulation](examples/Stage-Open-Lab.html) · [Download simulation](https://github.com/joking-really/stage-3d-presentations/raw/refs/heads/main/examples/Stage-Open-Lab.html)

Press **Space** to advance, **←** to return, **G** for the index or **P** for presenter notes. In Open Lab, press **1**, **2** or **3** at the vote.

## Build a talk in two commands

From the repository root, run

```sh
python3 skills/stage-3d-presentations/scripts/stage.py gallery -o gallery.html
python3 skills/stage-3d-presentations/scripts/stage.py build skills/stage-3d-presentations/assets/examples/pitch.json -o lab.html
```

On Windows, use `py -3` if needed. Open either file directly in your browser. The gallery is a visual index. Press **G** to jump to a scene.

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
python3 skills/stage-3d-presentations/scripts/stage.py check brief.json
python3 skills/stage-3d-presentations/scripts/stage.py build brief.json -o talk.html
```

Start with a copy of [pitch.json](skills/stage-3d-presentations/assets/examples/pitch.json) or use the [JSON contract](skills/stage-3d-presentations/references/format.md). The ranker uses English keywords and structured evidence. It explains its three best matches and their limits. During a build, image, timer, choice and numeric cues can receive their own treatment. Pin a style in the JSON for exact control. The builder renders authored content. The agent or author writes the story, verifies claims and adapts models.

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
| Open a separate presenter window | P |
| Show notes on the shared screen | N |
| Fullscreen, blackout, lightweight view | F, B, L |

Tap, swipe and scroll are supported. Landscape is best on phones. Use `?lite=1` to check the fallback and `?proof=1&cue=3` for a settled third cue. A basic fallback shows type, data or a supplied image. For detailed offline stills on machines without WebGL, follow [poster capture](docs/development.md).

The exported file contains notes, source text and embedded media. Review it before sharing. External action links require connectivity. Use only media you can distribute.

## Contributing and licensing

Run `python3 tests/smoke.py` before submitting changes. [Development notes](docs/development.md) cover browser tests and bundling.

Original code and materials use the [MIT License](LICENSE). Bundled Three.js carries its MIT notice. Font software keeps its SIL Open Font License. See [notices](skills/stage-3d-presentations/assets/NOTICE.txt). Your own content keeps its original rights.
