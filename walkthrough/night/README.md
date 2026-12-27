# "A night out, on your phone"

A two-and-a-half-minute story of one whole party night (6:55 to 10:34 p.m.) as a guest sees it on their phone.
Beside the phone: a clock that rolls forward, a 50/50 pot meter, and a strip showing where one game is in its
life (Coming up, LIVE, Finished, Winners). Big, simple captions; no sound.

- `index.html` is the player. The story is the `SCENES` list near the bottom: each part has a clock time,
  the game the strip follows, the pot, and the captions and highlights.
- `shots/*.jpg` are phone screenshots (390×844), named by the time they show (n2030 = 8:30 p.m.).
- `capture.mjs` retakes them and copies the positions into `index.html`.

## How the screenshots are made

`capture.mjs` moves the browser's clock through the evening, so cards change by themselves (Starts in 5 min,
LIVE, Finished), the way they do on the night. The hosts' parts are done on the game screens at the right
moments: the sample winners are cleared first, the pot is raised ($120, $240, $610, $1,225, $1,480), PLINKO's
winners are added at 9:35, the Penny Raffle is marked done at 10:00, and the 50/50 winner (ticket 004521) at
10:34. The design preview keeps these changes on the page only; nothing is saved.

## Retake the screenshots after a design change

1. Build the preview: `python3 -I preview-tools/build.py . tests/.out/livenite-design.html`.
2. Run `node walkthrough/night/capture.mjs` from the repository folder (about two minutes).
3. Open `walkthrough/night/index.html` in a browser and play it through.

## The live site

If `walkthrough/` is copied to `main`, this becomes public at livenite.github.io/walkthrough/night/.
Leave it out, unless guests are meant to see it there.
