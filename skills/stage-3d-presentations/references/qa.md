# Rehearsal and verification

1. Check totals and units against supplied evidence. Confirm speaker names and labels. Check the intent and exact destination of every action. Do not submit forms during testing.
2. Open the generated file offline in a modern browser. For repeatable screenshots add `?proof=1` to the file URL. Wait for `window.__ready`. Call `window.stage3D.go(0)` with the index of each cue and finish browser animations for stills. Inspect `stage3D.state()`. A true low flag means WebGL is unavailable or disabled, so a text fallback does not verify 3D.
3. Inspect a 16:9 viewport and a 4:3 projector. Check contrast, long strings, crop, chart labels, headline wrapping, clipping during transitions and the position of the pointer. Run the live presentation without the proof parameter. Test reduced motion, reveal timing, a rapid backtrack, switching tabs and reopening from disk.
4. Use Space, left arrow, mouse, swipe, G and H. Verify each reachable choice, shared conclusion, + and − at both limits, R, A, P, B and L. Include time for audience silence. Validate both the active canvas and the lightweight view. N shows notes to the whole audience. P opens a separate window.
5. Rehearse on the target hardware. Use L if rendering falls behind. The basic fallback uses images, chart bars or type. On a graphics-capable machine, use the optional poster capture procedure in the release tools when a full static illustration is needed on weaker hardware.
6. Ensure a portable export has no remote media calls, local file paths, access tokens or private material. Verify the exact saved HTML file again after the final build. Report checks actually run.

## Film and manual handoff

When media is present, start with a real keypress. Listen for clipped speech, repeated effects and music masking quieter voices. Check all caption windows against the actual takes. Exercise A → Space halfway through a countdown → K → K. The first Space preserves elapsed time. Wait beyond zero, advance once and confirm one reveal. Test V, C and M, a return from another tab, a rapid backward step while decoding, and repeated restarts. A failed clip should leave a readable presentation. Confirm the last cue holds the action until the speaker leaves it.

Check 2560×1080, 1024×768 and 390×844. Compare both stage and live canvas bounds to all four viewport edges within one CSS pixel. Check controls and copy after rotation. In the gallery press G and search by title, style or model. Use stage3D.poster() in proof mode to capture a transparent illustration without slide text.
