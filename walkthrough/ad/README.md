# LIVENITE ad (draft)

A 42-second widescreen (1920 × 1080) video ad for YouTube, aimed at party hosts. It has captions and no sound:
add music later in YouTube Studio if you like (Editor → Audio, from YouTube's free Audio Library).

| File | What it is |
|---|---|
| `livenite-ad-youtube.mp4` | The video (H.264, 30 frames a second). |
| `poster.jpg` | A still of the end card, shown before the video plays. |
| `index.html` | A page to watch it, with the script's seven parts listed (click one to jump there). |
| `film.html` | The video's source: every frame is worked out from the time alone. Open it to preview with a scrub bar. |
| `capture.mjs` | Retakes the phone screenshots in `shots/` from the design preview (guest and host phones). |
| `render.mjs` | Steps through `film.html` one frame at a time and has ffmpeg join the frames into the MP4. |

## The script

| Time | On screen | Caption |
|---|---|---|
| 0–4 s | Guests' questions pile up | You're the host. Not the help desk. |
| 4–9 s | Tonight's line-up on a guest's phone | LIVENITE puts your whole party on every guest's phone. |
| 9–16 s | PLINKO: coming up → LIVE → finished, with a rolling clock | Games go live and finish on their own, right on time. |
| 16–24 s | Host and guest phones: the host saves the 50/50 pot, the guest's pot follows | Update it once. Every phone knows. |
| 24–32 s | The host saves PLINKO's winners; they appear on the guest's card | Winners show up on every phone. |
| 32–36 s | A guest checks ticket 001388 | Guests check their own tickets. |
| 36–42 s | End card | Your party, on every phone. livenite.github.io |

The 50/50 wording only says the host updates the pot and phones show it: LIVENITE doesn't sell tickets or run the draw.

## Remaking it

From the repository folder (needs Node, the test packages in `tests/` and ffmpeg):

```
python3 -I preview-tools/build.py . tests/.out/livenite-design.html
node walkthrough/ad/capture.mjs                     # new screenshots (about 1 minute)
node walkthrough/ad/render.mjs --stills 3,12,22     # optional: still pictures to check, in tests/.out/ad-stills/
node walkthrough/ad/render.mjs                      # the MP4 and poster (a few minutes)
```

To change words or timing, edit the `LAYOUT`, `PHONE`, `CAPS` and `CLOCK` lists near the top of `film.html`'s script.

## Before posting

- The screens are from the `design` branch. Post the video only once that design is live on the site.
- Screens show a sample party (Marissa & Dan); the end card says so in small print.
