# LIVENITE tests

Automated checks that click through the site in a real browser and test the database rules. They're referred to by name in LOGIC-RULES.md, under each rule's *Check*.

## What's here

| Test | What it checks | Needs |
|---|---|---|
| `preview-save-rules.test.mjs` | DATA-RULES checklist: Save/Cancel, leaving with unsaved changes, editor saving only changed fields, instant Claimed ticks | browser |
| `preview-run-sheet.test.mjs` | Run sheet: event times, outside-hours rules, Save all and "Extend & save all", venue changes, phone layout | browser |
| `preview-demo.test.mjs` | Demo mode (preview only): pretend clock, banner, reload, turning off | browser |
| `preview-startnow.test.mjs` | Game screen Start now | browser |
| `preview-wname.test.mjs` | Draws winner's name and ticket search | browser |
| `preview-sofar.test.mjs` | "Results so far" / "Results soon" / SEARCH DRAW RESULTS | browser |
| `preview-guide.test.mjs` | The step guide on Draws and 50/50 game screens (starts folded, opens on its heading) | browser |
| `preview-game-layout.test.mjs` | Game screen layout (GAME-6, GAME-7): the guest card column on a laptop (stays in view) and compact card on a phone; the guide starts folded with its arrow before the words; Apply and Undo in each box's top right corner; every box folds on its heading without moving it and unfolds to the same size; "Changes not applied yet" / "Unsaved changes" on folded boxes; folds remembered across games and reloads | browser |
| `preview-motion.test.mjs` | MOTION-RULES.md checklist: press-in, hover, selected look, glow where you were working, slides, quick taps all counting, errors shaking, reduce motion, cards glowing as they go LIVE | browser |
| `preview-pinned.test.mjs` | Nothing pinned to the screen (save bars, the unsaved-changes bar, the floating 50/50 badge) is covered, on every screen, at the top and very bottom of the page, on laptop and phone. Checks several points on each button, not just the centre | browser |
| `preview-menu-filters.test.mjs` | The menu builds itself (Tonight, 50/50, Draws), the 5–14 character menu text is required, Apply updates the editor's menu preview (keeping the editor open) and Save all the guests' menu, menu settings sit under Graphic, three Draws fold into Draws ▾; home page filters: fixed order, empty ones hide, Game Results, back to All, Admin rename/hide with Apply and Save all, phone wrapping | browser |
| `preview-accordion.test.mjs` | Admin Activities as an accordion on laptop and phone: several open, Stay / Lose your changes when folding, Apply keeps the row open with a glowing yellow tag, errors shake on the heading, only the applied editor's menu preview glows, slides out on fold, press-in, Save all folds and glows; the Title section preview; Load sample night in Demo mode; readable dropdown lists | browser |
| `preview-home-return.test.mjs` | Coming back to the home page from an activity returns to the card that was opened, at the same place on screen, by "← Back to tonight", the Back button and "Tonight" in the menu, on laptop and phone; activity pages still open at the top, and coming home from Admin starts at the top | browser |
| `preview-stay-put.test.mjs` | MOTION-RULES rule 9 "You keep your place": on every screen, laptop and phone, on its own page and inside a frame, taps every button, filter, heading and tick box (first as each screen opens, then a second pass with things opened or changed first: an activity in the accordion, changed Admin boxes, a selected run sheet block, Running late, a nudged game time, a typed winner, the draw guide, a ticket search) and checks the tapped thing stays put, the page doesn't scroll by itself and the focus isn't lost; screen changes are checked by going back. Skips buttons that save, delete, start or end things (its `SKIP` list); approved exceptions are in `ALLOW`. Run with `--report` to list problems without failing | browser |
| `database-rules.test.mjs` | Every database rule (who can save what, field limits, event hours, one 50/50) | practice database |
| `emu-two-phones-offline.test.mjs` | Two phones editing at once, saving offline, reloading mid-edit | browser + practice database |
| `emu-run-sheet.test.mjs` | Run sheet saves against the real database rules | browser + practice database |

Most browser tests run with animations switched off, so they check behaviour rather than timing; `preview-motion` turns them on. "Browser" tests run against the design preview (built from this branch by `preview-tools/build.py`). "Practice database" means Firebase's local emulator: a copy of Firebase that runs on your own computer, starts empty, and is thrown away afterwards. Nothing touches the live site or its data.

## Running them

From the repository folder:

1. Once: `cd tests && npm install && cd ..`. This installs the test tools: Playwright, Firebase's emulator and the rules-testing library.
2. Every time: `bash tests/run.sh`. It builds the preview, runs every test and ends with **ALL TESTS PASSED** or **SOME TESTS FAILED**.

It needs Node.js, Python 3, Java (for the emulator) and Chromium. If Chromium isn't found automatically, set `CHROME_PATH` to its location.

Screenshots and logs go to `tests/.out/`. That folder isn't saved to GitHub.

## How tests must click

Tests click the way a person does, so they catch what a person would hit.
- **No shortcuts that click through things.** Never use Playwright's `force: true`, or call a button's click from code, to press something a person would tap. Those skip the check that the button is visible, enabled and not covered, which is exactly how the footer covering the run sheet's Save all was missed.
- **Check what's really under the pointer** for anything pinned to the screen (save bars, floating badges): `document.elementFromPoint` must return the button at several points across it, not just the centre. The footer only covered the top half of Save all.
- **Test at the bottom of the page as well as the top**, on laptop and phone sizes. Things pinned to the screen and things that change the page's height behave differently there.
- **Admin panels:** tests start with every Admin panel unfolded. Pass `{ folds: "default" }` to `newContext` to start the way a new visitor does (Activities open, the rest folded).
- **Save the way a person does:** press the box's Apply, then Save all in the save bar (`saveAll(page)` in `lib.mjs`).
- **Wait for slides to finish** (a little over ¼ second) before checking where things ended up, but press buttons mid-slide where the rules promise taps keep working.

## Writing checks that can fail

Learnt Nov 30, when checks passed while the bug was still there:
- **See it fail first.** Run a new check against the code *before* the fix (for example from an earlier commit with `git worktree add`) and make sure it fails there. Then fix, and watch it pass.
- **Point at exactly one thing.** Find elements by an id or a `data-` label (`data-nudge`, `data-k`, `data-filter`, `data-key`), not by their words. Several buttons can share words (−5 under Start and End).
- **Measure on the page, not the screen, and on the live element.** Use page positions (`offsetTop` up the chain, minus `scrollY`), which ignore press-in shrinking and scrolling. Re-find an element after a redraw; a replaced element reports zero size.
- **Test where the user looks:** inside a frame (as the artifact viewer shows pages), on laptop and phone, and with reduce motion on and off.
- **Long tests print progress,** and report every problem with the screen, size and button name.

## Adding a test

New behaviour gets a test, and its rule in LOGIC-RULES.md names that test under *Check*. Tests print one `PASS` / `FAIL` line per check and finish with `all passed` when everything passed. Shared paths and the browser launcher are in `lib.mjs`.
