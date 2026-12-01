# LIVENITE decision log

What we decided, why, and what it replaced. Add new decisions at the bottom of the right section, with the date. Rules for editing, saving and deleting data live in **DATA-RULES.md** and aren't repeated here.

Dates before November 2 are approximate: those decisions were made in conversation before this log existed.

---

## How the site is hosted and run

**Hosting: GitHub Pages for the web pages, Firebase for the data** (late Oct 2026)
- Why: free, simple, and lets several people update the site at once without everyone needing an account on a paid service.
- The site lives at https://livenite.github.io/. The GitHub repository has to be public, because private GitHub Pages sites need a paid GitHub plan.
- The site is hidden from search engines (a "noindex" tag on every page).

**Firebase plan: the free "Spark" plan while testing** (late Oct 2026)
- Why: costs nothing while we experiment. This is test and demo use only, not a real money draw.
- Before any real event, move to the pay-as-you-go "Blaze" plan, so the site doesn't shut off for the rest of the month if the free daily limits are hit.

**Time zone: Eastern (Toronto)** (Nov 2026)
- All times are shown in the time zone of the phone or computer viewing the site. That's Eastern for everyone at the event.

**Previews never touch the live data** (Nov 2, 2026)
- Design previews run the live site's code with a copy of the live data held inside the preview page. Changes there save only on that page, and reloading starts again from the copy.
- The admin list and the 50/50 history are never copied into previews, because they contain account emails.

**Design work lives on the `design` branch on GitHub** (Nov 4, 2026)
- The repository has two branches (parallel copies of the files). **main** is what GitHub Pages publishes to https://livenite.github.io/. **design** holds the work in progress: site changes not yet live, DATA-RULES.md, this log, TODO.md, the preview-only demo mode and the tools that build the design preview.
- Why: nothing on `design` can reach the live site by accident, the documents stay next to the code they describe, and work can be picked up later from GitHub.
- Publishing means copying the site files from `design` onto `main` (leaving `preview-only/` and `preview-tools/` behind), and only with an explicit go-ahead.

**Demo mode exists only in previews, never on the live site** (Nov 4, 2026)
- Demo mode lets an admin pretend it's a different time, to see the night as guests would.
- Why: on the live site, an admin who left it on could save real activity times based on a pretend clock.
- How it's kept out: demo mode lives in a separate preview-only add-on that's attached only when a preview page is built. The site files that get published contain none of it.
- Confirmed Nov 16: demo mode stays preview-only, with its current scope. Practising on the live site will be a separate rehearsal mode, still to be designed (see TODO.md).

---

## Who can do what

**Admins only, for now** (Oct 2026)
- Only people on the admin list (called "managers" inside the database) can log in and change anything. Admins run every game screen.
- Game manager logins, where each game manager gets their own login limited to their own games, are planned. See TODO.md.

**"Manager" is called "Admin" on screen** (Oct 2026)
- The database keeps its internal name, "managers", so existing logins keep working.

---

## Activities

**Only one 50/50, but any number of Draws** (Oct 29, 2026)
- The 50/50 has a single pot, countdown and floating badge, so there can only be one.
- "Draws" (prize ticket draws) can be added as many times as needed. Each gets its own menu link, and more than two fold into one "Draws ▾" dropdown.

**Activities can be up to 12 hours long everywhere** (Nov 4, 2026)
- The activity editor used to stop at 6 hours, while game screens and the run sheet allowed 12. They now all allow 12, matching the longest possible event. The editor still asks for at least 5 minutes.

**The original schedule is remembered when times change on the night** (Nov 4, 2026)
- When an activity's times are first changed on a game screen or the run sheet (for example, a Running-late push), the site remembers the original planned start and length. It shows them as "Scheduled: …" on the game screen and "Originally scheduled …" on the run sheet, so it's clear how late things are running.
- Changing times in the activity editor counts as re-planning, so it clears the remembered slot.

**Stranding check stays page-only for now** (Nov 4, 2026)
- The database can't check that shortened event times don't leave activities outside, because its rules look at one record at a time. A server-side check is on the to-do list for when the site moves to the Blaze plan.

**Only one 50/50, enforced by the database too** (Nov 4, 2026)
- Previously only the page stopped a second 50/50, so two admins saving at the same instant could both succeed. Now the database keeps one "50/50 slot" record naming the 50/50, and making an activity the 50/50 must claim it in the same save. Only one claim can win.

**Activities can share a venue at the same time** (Nov 3, 2026)
- Overlaps at the same venue are allowed and never blocked. Since Nov 14 there are no overlap warnings at all: overlapping activities simply show stacked in their venue's row on the run sheet.

**Venues are editable in Admin** (Nov 2, 2026)
- A venue still in use by activities can't be removed until they move elsewhere. There's always at least one venue.

---

## Draws (prize ticket draws)

**What the Draws card shows** (Oct 29 – Nov 3, 2026)
- Before the start: "Draw at [time]".
- While the draw is on: a blinking DRAWING NOW.
- After the end time, if not all tickets are marked drawn: "Results so far" if any winning tickets are entered, otherwise "Results soon".
- Once "All tickets drawn" is saved: SEARCH DRAW RESULTS.

**"All tickets drawn" ends the draw** (Oct 29, 2026)
- Ticking it and saving during the draw ends the draw at that moment, so the card goes straight to SEARCH DRAW RESULTS.
- Unticking doesn't restart the draw. Use the time controls to extend it.

**Ticket search ignores spaces, dashes and leading zeros** (Oct 29, 2026)
- "1388" finds ticket 001388.

**Claimed ticks save instantly** (Nov 2, 2026)
- Ticking Claimed marks a finished task, so it saves the moment it's ticked, with no Save needed. Everything else on the Draws screen waits for Save.

**Winner's name on each prize is optional and public** (Nov 2, 2026)
- Guests see it on the Draws page and in search results. Still open: whether names should be private, or shown as first name and last initial only. See TODO.md.

**Draw screens have a step-by-step guide** (Nov 3, 2026)
- Every Draws and 50/50 game screen opens with a "How this draw works" guide, using that draw's own times and highlighting the step that applies right now.

---

## The 50/50

**The 50/50 card and badge say DRAWING NOW / DRAWING during the draw** (Oct 29, 2026)
- Instead of LIVE, to match what's actually happening.

**The floating 50/50 badge always shows** (Oct 2026)
- It shows on guest pages from before the draw until it ends, with a very large pot amount and the draw's own name. It's hidden on admin screens.

---

## Look and feel

**Card-based retro design with 16 card looks** (Oct – Nov 2026)
- Each activity picks a look (a colour and font pairing from the site's palette) and a graphic (a pattern or an icon).
- A suggested icon is chosen from the activity's name or type, for example "bingo" gives a bingo ball and "strong" gives the barbell and dumbbell.

**Finished activities aren't dimmed** (Oct 2026)
- When a game finishes, its winners show on the card instead.

**LIVE blinks, gently for people who prefer less motion** (Oct 29, 2026)
- Phones and computers set to "reduce motion" get a slow, soft fade instead of no blink at all. The marquee light bulbs follow the same approach.

**Bright yellow is kept for the main action on each screen** (Nov 3, 2026)
- Secondary buttons use a muted style.
- A changed but unsaved time shows in yellow, with a "was [old time]" badge.

---

## Event times and the run sheet

**The event has a planned start and end, at most 12 hours apart** (Nov 3, 2026)
- Why 12: long enough for, say, 3 PM to 2 AM, while still crossing midnight only once.
- Guests see the event times on the home page, under the title.

**Activities must stay inside event hours** (Nov 3, 2026)
- A time change can't move an activity outside the event. Applies on the run sheet, in the activity editor and on game screens.
- An activity that's already outside (from before event times were set) can be moved closer to the event, but not further out.
- The database enforces the same rule. Saves that don't move an activity (winners, ticket lists, labels) are never blocked by it.
- Setting event times for the first time is allowed even if some activities fall outside. Those are flagged for you to move.
- The event times can't be changed so that they leave activities that are currently inside stranded outside.

**Running late pushes the rest of the night, skipping what's live or finished** (Nov 3, 2026)
- If a push would run past the event's end, it warns but still lets you stage it (see DATA-RULES.md, rule 8). Save all then refuses, and offers "Extend event to [time] & save all", which saves both together.

**The run sheet waits for event times** (Nov 5, 2026)
- Until the event times are saved, the run sheet shows only the Event times panel and a note saying the run sheet appears once they're saved. Without them it can't show the night, shade outside hours or check moves.

**Run sheet layout** (Nov 3, 2026)
- Laptops: a timeline with a row per venue across the whole event, with a midnight marker showing the date change.
- Phones: a list in time order (Earlier, On now, Coming up).
- Admins only.
- Activities are chosen by clicking or tapping, not dragged, because dragging is error-prone on phones.

**The run sheet stays its own page, with Settings | Run sheet tabs** (Nov 17, 2026)
- Why its own page: it needs the full width, it's the tool kept open all night, and the activity editor and the run sheet both change times and venues, so keeping them apart means one activity is never being changed in two places at once.
- Tabs at the top of both pages make switching one tap each way. Switching with unsaved changes asks first.

**Admin panels fold** (Nov 17, 2026)
- Title section, Home page filters (was Navigation bar until Nov 28), Demo mode, Venues and Activities each fold on their heading, independently (not an accordion, so Activities can stay open while another panel is open too).
- Activities starts open and the rest folded, because Activities is used most. Each browser remembers which panels were left open.
- A folded panel with changes says "Unsaved changes" on its heading, so nothing is hidden by folding.

**Apply, then Save all on every screen** (Nov 17, 2026)
- Admin and the game screens now work like the run sheet: each box has Apply and Undo, and a save bar at the bottom has Save all and Cancel.
- On Admin, Save all saves the title section, home page filters (was navigation bar), venues and all applied activity changes (including new and deleted activities) in one step. Deleting an activity takes two taps, then waits for Save all.
- On game screens, Save all saves each applied box in turn (time, winners, 50/50 pot, winning tickets).
- Claimed ticks still save instantly. Load sample night and Clear all still act straight away, but only once applied changes are saved or cancelled.
- Why: one consistent way of saving across the site (DATA-RULES.md rule 4).

**Event times use Apply, then Save all at the bottom** (Nov 16, 2026)
- The Event times box has Apply instead of Save and Cancel. Applying shows the new times on the run sheet straight away; Save all at the bottom saves them together with any activity changes, and Cancel there drops everything.
- Special case: Apply itself refuses times that can never work (more than 12 hours, or an end before the start), with a clear message, until they're fixed.
- Activities left outside by new event times are flagged while staging and Save all refuses until they're moved, so moving them and changing the event can be saved together.
- Why: one screen had two different Save buttons. The rule is written generically in DATA-RULES.md (rule 4, "Screens with one shared Save"), so other screens can follow it later. For now only the run sheet uses it.

**The run sheet's editing panel, reworked from a mock-up** (Nov 14, 2026)
- Designed on its own page ("Editing panel" mock-up), then brought into the run sheet.
- No "Editing" label. The activity's details line is white, and the hint "Moving the start keeps the length the same…" sits above Start.
- "Or set an exact date and time" folds, and starts folded (open for an activity outside event hours, since picking a time inside is the fix). Inside it: Apply (was "Use these times"), then Undo (was "Undo this change"). "Unsaved change" shows on the section's heading line, so it's visible while folded.
- An activity outside the event just says "⏰ Outside event hours."
- Glow: a changed time glows on its digits rather than a ring around its row; changing the venue doesn't glow, because you're already looking at the dropdown.

**Times are picked with dropdowns that never roll over** (Nov 3, 2026)
- A date box plus hour, minute and AM/PM dropdowns, replacing the browser's own time box, where 59 rolls over to 00 and 12 to 1.
- Minutes go in 5-minute steps. An existing off-step time (such as 7:32) stays in the list so nothing is silently rounded.

**Venue can be changed on the run sheet** (Nov 3, 2026)
- A venue change is an unsaved change like a time change, and saves with Save all.

---

## Working practices

**Data rules first** (Nov 2, 2026)
- DATA-RULES.md covers how every screen edits, saves and deletes data. Every change is checked against it, and against its test checklist, before it ships.

**Automated tests live in the repository** (Nov 4, 2026)
- The tests are in `tests/` on the `design` branch, runnable with `bash tests/run.sh` (see `tests/README.md`), so any future session can rerun them. Each rule in LOGIC-RULES.md names the test that checks it.

**LOGIC-RULES.md is a living technical reference** (Nov 4, 2026)
- It describes exactly how the site behaves, as rules with permanent IDs (for example `CARD-1`, `EVT-3`). Each rule names the code that does it and the test that checks it.
- It's updated in the same change as any behaviour change (DATA-RULES.md, checklist item 10), with a dated change history. Disagreements between code and decisions go to its Open questions, never silently resolved.
- A plain-language version for event helpers comes later, once the design settles.

**Motion and feedback rules** (Nov 14, 2026)
- MOTION-RULES.md covers how every screen responds to taps, shows what changed and moves things, on guest and admin screens alike. Every change is checked against it and its test checklist, like DATA-RULES.md.
- Why: the run sheet's first animations (preview Version 17) felt disorienting. The real problem was that a tapped item gave no sign it had been tapped. The rules were settled from questions and the "Motion options" mock-up.
- Key choices: everything tappable presses in. Main buttons and run sheet blocks get a strong hover on computers. A selected item turns white with a stripe of its own colour across about a third of it. What changed glows yellow for 1 second, only where you were working. Things that move slide for ¼ second, then glow. Buttons tapped repeatedly (like +5) change instantly instead of sliding, because a slide makes the browser ignore taps anywhere on the page. Changing screens is instant, and going back returns you to where you were (rule 9, "You keep your place", Nov 30). Errors shake (a red flash with reduce motion) and vibrate on Android phones.
- The whole design was reworked to follow them on Nov 14 (design preview Version 18), replacing the earlier run sheet animations and the preview-only speed switch. Details are in LOGIC-RULES.md, section MOT.
- Nov 16: slides are now built by moving the real items, not with the browser's View Transitions, which ignored taps while they played (Save all pressed straight after Apply was lost). No animation may block a tap (MOTION-RULES rule 5).
- Accepted trade-off: the wide stripe on a selected run sheet block leaves less room for its name, so short blocks show a shortened name while selected.

**The menu builds itself; home page filters** (Nov 28, 2026)
- The Admin "Navigation bar" panel didn't do anything useful, so it's gone. The menu is always Tonight, then the 50/50, then each Draws.
- Each Draws and the 50/50 has "Show Navigation Button in the Menu" in its editor. When ticked, a menu button text of 5 to 14 characters is required (not optional), so the menu always fits. Three or more Draws fold into "Draws ▾", which lists the menu button texts (no times, to keep it simple).
- The logo text moved into the Title section.
- In the Admin editor, the menu settings and the menu preview sit under Graphic. The preview updates when Apply is pressed, not while typing; guests see changes after Save all. Apply keeps the activity open (Nov 29: first only for menu changes, then for every change, with the accordion below).
- Kept, though not in the mock-up (chosen Nov 29): the Home page filters panel folds like the other Admin panels; the filter row hides when only "All" would show; the filter label boxes are narrower.
- Home page filters (option A, by type): All, Live now, Game Results (Draws, the 50/50 and games with winners), Games, Music, Social, Challenges, Draws. "Music & social" was rejected as one filter. No "Coming up" filter. Empty filters hide. Fixed order; admins can hide or rename each one in a new "Home page filters" panel, with Apply and Save all.
- Settled from the "Menu and filters" mock-up and its comments.

**Admin Activities is an accordion** (Nov 29, 2026)
- Each activity's heading opens its editor underneath; several can be open at once (one-at-a-time was considered and dropped, because it folds rows on its own, against MOTION-RULES rule 6).
- Folded headings: mini card, name, time, venue, length, game manager (plain text, no outline), and a yellow tag for "Unsaved change", "New, unsaved" or "Will be deleted…" (crossed out, as before). Game screen shows on folded rows only; Undo replaces it while a change is applied.
- Open heading: plain white without the mini card (chosen over a colour stripe or a dark heading; recorded as a MOTION-RULES rule 3 exception). Apply, Undo and Delete moved onto it, Delete set apart; its messages show there ("Press Apply…", "Can't apply: …"); the yellow tag replaces the "Applied…" message. The heading scrolls away (chosen over sticking, or buttons in both places).
- Apply keeps the activity open, whatever changed. Undo: first back to the last Apply, then back to what's saved; a new activity with nothing left to undo is removed. Folding with changes not applied asks: Stay, or Lose your changes. Add activity opens a new row at the bottom. Save all folds every row; rows slide into order and the saved ones glow.
- Settled from the "Accordion" mock-up and its comments.

**Title section preview** (Nov 29, 2026)
- A preview inside the Title section (logo strip and marquee) updates when Apply is pressed, so admins see the result before Save all. Chosen over changing the real page header before saving, which could look already live. Undo there still goes straight back to what's saved.

**Other answers** (Nov 29, 2026)
- "Load sample night" moved under Demo mode, so it exists only in previews.
- Draws winners' names stay public.
- No venue filter on the home page for now.
- Switching between the Settings and Run sheet tabs still needs changes saved (or dropped) first.
- Admin panels (Title, filters, venues…) stay independently foldable, not one-at-a-time.
- Open dropdown lists were unreadable on computers when the mouse sat on them; fixed everywhere.
- Nov 30: Clear all keeps writing straight away (two taps, refused while other changes are applied), rather than waiting for Save all.
- Nov 30: Load sample night's code stays in the site's script and is published with it; its button stays preview-only.
- Nov 30: folded activity headings no longer count winners.
- Nov 30: coming back to the home page from an activity (by any way back) returns to the card that was opened, at the same place on screen, rather than the exact scroll position, because the line-up reorders during the night.
- Nov 30: "Add another prize" and "Add 5 more" stay in place when they add rows (the new rows appear above them and the page shifts), so they can be tapped again without hunting; chosen over making them exceptions.

**Game screen layout** (Dec 1, 2026)
- The guest card moved from the bottom of the game screen: on a laptop, into a column on the right that stays in view while scrolling ("What guests see now"); on a phone, a compact card under the name. It still shows saved data only, as before.
- "How this draw works" (and "How the 50/50 works") starts folded, with its ▸ / ▾ arrow before the words like every other folding heading.
- Start and end time sits beside Winners only when both have room (each at least 600 px wide), so it scales properly on large screens.
- Apply and Undo moved to the top right corner of Start and end time, 50/50 pot, Winning tickets and Winners. Winning tickets keeps Apply at the top only for now (a second Apply at the bottom, or a heading that stays in view, were offered and not chosen yet).
- The four boxes fold on their headings like the Admin panels, all starting open, remembered per browser for every game. They can fold while they have changes, because folding loses nothing. A folded box says "Changes not applied yet" (any change not applied) or "Unsaved changes" (all applied, not saved), instead of "Unsaved changes" for both; not stopping the fold was chosen because a tap that does nothing feels broken, and Save all already refuses until changes are applied or undone. Activities still asks before folding, because folding an activity throws its editor away. Admin panels will get the same two labels and the corner buttons separately (see TODO).
- Settled from the "Game Screen Layout" mock-up.

**Build mock-ups as approved; never resolve a conflict silently** (Nov 29, 2026)
- When building from a mock-up the user approved, match it exactly: placement, wording, behaviour and look.
- If any part can't be built as shown (it clashes with how the real site works, an existing rule, or another decision), stop before building that part. Explain the conflict in plain language, give the options with trade-offs and a recommendation, and wait for the user's choice. Don't pick an alternative and mention it afterwards.
- After building, list every difference from the mock-up, however small, so nothing comes as a surprise. Send this "differences from the mock-up" list even when it's empty.
- Why: the menu and filters build (Nov 28) moved the menu preview out of the editor without asking, because Apply closes the editor in the real Admin. It also made five smaller changes the mock-up didn't show.
- Mock-ups follow the motion, data and logic rules, including "You keep your place". A mock-up that can't is flagged when it's shown, not after. (Added Nov 30.)
- After a mock-up is approved, any functionality that conflicts with its design is brought to the project owner for a decision: change the design, or add a written exception to the relevant rule. Exceptions are listed with the rule they belong to. (Added Nov 30.)

**How we work: lessons from Nov 28–30** (Nov 30, 2026)
Learnt from the menu, accordion and "You keep your place" sessions, where decisions were made without asking, tests passed for the wrong reasons, and the user tested a version that didn't have the fix.
- **Check the user's setup first, and test in it.** At the start of design work, confirm the device and browser, whether "reduce motion" is on, and whether pages are viewed inside the artifact frame. Test in that same setup every time (inside a frame, laptop and phone, with motion on and off). Reduce motion being on hid every animation option, and the artifact frame caused jumps that a page on its own didn't.
- **Look before answering.** Before saying "I didn't change X", "it works" or "it's fixed", check the actual file or test it in the user's setup. Never answer from memory.
- **Say which version the user is looking at.** When a fix is made, publish it to the design preview together with its check, or say plainly that the preview doesn't have it yet. Never leave the user testing an old version without knowing.
- **See it fail first.** For every bug, write a check that fails on the old code, fix the code, then watch the check pass. A check that can't fail isn't testing anything. (The stay-put test passed while the run sheet's End buttons still jumped, because it mistook them for the Start buttons.)
- **Look for the pattern, not just the instance.** When the same kind of problem shows up twice (redraws losing your place), fix it once in a shared place, and add an automated check that hunts for it everywhere.
- **Precise edits only.** Small, exact changes; no broad search-and-replace across a file; review the change before running tests.
- **Mock-ups:** no inner frame unless needed, so comments can point at exact parts; animation mock-ups show whether reduce motion is on; experiments worth keeping are written so they can move straight into the site.
- **Long work reports progress.** Long tests print progress as they go, and status updates give what's done, what's running and when it should finish.
- **Old behaviour gets questioned too.** Rules nobody chose (such as the winners count that only showed for games with a game manager) are found by the consistency review in TODO.md and brought to the project owner.

**Nothing goes live without asking first** (ongoing)
- Changes are made and tested in the design preview first. Publishing to the live site, or changing the live database rules, happens only after an explicit go-ahead.
