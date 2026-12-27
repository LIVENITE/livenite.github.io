# Host walkthrough

An animated, captioned walkthrough (about 1½ minutes) for hosts and game managers.
It plays real screenshots of the design preview, with a pointer, zoom and highlight
on top. There is no sound.

- `index.html` is the player. The script (captions, timing, where the pointer goes) is
  the `SCENES` list near the bottom.
- `shots/*.jpg` are the screenshots. `shots.json` lists where each button or box sits
  on each screenshot, in 1280×720 page pixels.
- `capture.mjs` retakes every screenshot from the design preview and copies the
  positions into `index.html` (between the `/*SHOTS*/` markers).

## Retake the screenshots after a design change

1. Build the preview: `python3 -I preview-tools/build.py . <path to the preview file>`,
   the same way the tests do (see `tests/README.md`).
2. Run `node walkthrough/capture.mjs` from the repository folder.
3. Open `walkthrough/index.html` in a browser and play it through. If a screen changed
   a lot, a caption or a `ptr` / `ring` / `zoom` name in `SCENES` may need updating.

The capture turns on Demo mode (9:20 p.m. on Oct 29, Toronto time) and loads the
sample night, so the screens always show the same data.

## Keep it off the live site

This folder sits in the site's repository so the walkthrough can be rebuilt. When the
design branch is published to `main`, leave `walkthrough/` out, or the walkthrough
and its screenshots become public at livenite.github.io/walkthrough/.
