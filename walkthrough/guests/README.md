# Guest explainer ("What is LIVENITE?")

A two-minute, picture-book style explainer for guests, in very simple words. Big captions
play beside real phone screenshots of the design preview, with a finger that taps and gentle
zooms. There is no sound.

- `index.html` is the player. The script (captions, timing, what gets highlighted) is the
  `SCENES` list near the bottom.
- `shots/*.jpg` are phone-sized screenshots (390×844). `shots.json` lists where each thing sits.
- `capture.mjs` retakes the screenshots and copies the positions into `index.html`.

## Retake the screenshots after a design change

1. Build the preview: `python3 -I preview-tools/build.py . tests/.out/livenite-design.html`.
2. Run `node walkthrough/guests/capture.mjs` from the repository folder.
3. Open `walkthrough/guests/index.html` in a browser and play it through.

The capture turns on Demo mode (9:20 p.m. on Oct 29, Toronto time) with the sample night, types
ticket 001388 into the Penny Raffle search, and raises the 50/50 pot from $1,225 to $1,480 to
show a live update. Nothing is saved anywhere: the preview keeps changes on the page only.

## The live site

This folder sits in the site's repository. If `walkthrough/` is copied to `main`, the explainer
becomes public at livenite.github.io/walkthrough/guests/. Leave it out, unless guests are meant
to see it there.
