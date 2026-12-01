# To do

## Known test issue

- **"demo mode survives a reload" fails now and then** (`preview-demo`). Sometimes the test browser loses its saved settings (`localStorage`) on reload, so demo mode is forgotten. It passes on a re-run; a real browser keeps those settings on disk. Seen Nov 28 and Nov 30. Worth making the test reload more robustly.

## Maybe later

- **A venue filter on the home page** ("Venue ▾" beside the type filters). Not now (Nov 29).

## Next to build


- **Consistency review.** Look for hidden rules like the winners count that only showed for games with a game manager (found Nov 30; it came from where the code was placed on Oct 29, not from a decision). Change nothing until decided:
  1. Go through each screen and list every rule like "this only shows when…".
  2. Compare them with LOGIC-RULES.md.
  3. Bring a list of anything odd or unrecorded to decide on.

  Already found (to include in that list):
  - **Undo works differently in two places** (found Dec 1). On a game box (Start and end time, 50/50 pot, Winners, Winning tickets), Undo drops every change in the box at once, including ones already applied. In Activities, Undo has two steps: first it drops the edits not yet applied, then the applied ones. Decide which way both should work.

- **Admin panels: match the game boxes** (asked Dec 1; mock-up first). Title section, Filters and Venues:
  1. Move Apply and Undo to the top right corner of each panel, beside its heading, with the panel's message under the heading (as on the game screen mock-up).
  2. When a panel is folded, its heading says "Changes not applied yet" while it has changes not yet applied, and "Unsaved changes" once everything is applied but not saved (today it says "Unsaved changes" for both).

- **Small fix: an open activity editor's slide-in can replay** (low priority). If someone else changes an activity's start time while an editor is open (another admin, or a game manager's "Start now"), the Activities list re-sorts and the open editor briefly fades and slides in again. Nothing is lost. Fix: once an editor has slid in, it drops the animation (`panelIn` removes `panel-in` when it ends), so moving it can't replay it. Add a check that fails before the fix (MOTION-RULES rule 7).

- **Game manager logins.** Each game manager gets their own email login and can only update the games an admin assigns to them (end time, winners, ticket lists). Today only admins (the `managers` list) can log in and run every game screen.

- **Rehearsal mode for new users and admins (to discuss).** A way to practise running the night on the live site, separate from demo mode. Demo mode stays as it is: preview only, with its current scope (a pretend clock for looking around). To talk through first:
  - What a rehearsal covers: practising game screens and the run sheet, training new admins and game managers.
  - Keeping real data safe: a pretend clock must never save real times (Start now, End now, Running late, "All tickets drawn" all use "now"). Options include a look-only rehearsal, a separate practice copy of the data, or loading the live line-up into a preview.
  - Who can use it, and how to make sure it can't be left on by accident on event night.
  - Also decide here whether Demo mode and "Load sample night" come to the live site (asked Nov 30, put on hold). Already agreed for when they do: Load sample night on the live site works only when Activities is empty. Open questions: what can be saved while the pretend clock is on, how Demo mode turns itself off, and who can turn it on. Note: on the live site the pretend clock must not change the browser's own clock (Firebase uses it to keep admins logged in).

## Later (with the Blaze plan)

- **Server-side check that event times can't strand activities.** The database rules can't scan all activities, so today only the page stops event times being shortened around activities (LOGIC-RULES EVT-6, Q4). A small Firebase Cloud Function could check every change on Firebase's own servers and undo one that strands activities. Cloud Functions need the pay-as-you-go Blaze plan, which is already planned before any real event. Check current pricing when switching.

## After publishing (Nov 16, 2026)

The design was published to the live site on Nov 16: the database rules were updated first (the previous rules are saved in `backups/` on the design branch), the "one 50/50" record was created for the existing 50/50, then the site files went to `main`. Still to do on the live site:

1. **Set the event times:** Admin, then the Run sheet tab, then Apply and Save all. Until then, activities aren't checked against event hours.
2. **Tidy the test data:** CORNHOLE, STRONG MAN/WOMAN and RESTROOOMS are still at about 1–3 AM on Oct 29, from earlier testing. They'll show as outside event hours.

**Next publish (menu and filters Nov 28; accordion, Title preview Nov 29):** the database rules changed (new `menuShow`, `menuText` and `filters` fields), so they must go live before or with the site files. With the old rules, saving any Draws, 50/50 or new activity, or the filters, would be refused.

**Load sample night when publishing (Nov 30):** its code stays in `assets/site.js`, so it goes to the live site with the site files (the two practice-database tests use it). Its button stays in the preview-only Demo mode panel, so the live page has no button.

Publishing again later: update the database rules first if they changed, then copy the site files (`index.html`, `assets/`, the 50/50 pages) and the documents from `design` to `main`. Demo mode, `preview-tools/`, `preview-only/`, `tests/` and `backups/` stay on `design`.

## Known limits

- **A Claimed tick can land on the wrong prize in one rare case.** This can happen if one person removes a prize from a Draws list and saves while someone else is ticking Claimed on that same draw. The fix: give each prize a permanent ID instead of using its position in the list.
- **Firebase free plan.** Move to the pay-as-you-go Blaze plan before any real event, so the site can't shut off for the rest of the month if the free daily limits are hit.
- **iPhones can't vibrate on errors.** Websites aren't allowed to vibrate iPhones, so iPhone users get the error shake only (MOTION-RULES rule 11).
- **The 50/50 board and TV screen count-up has no automated test** (MOT-6). It was checked by hand. Those pages aren't part of the design preview.
- **Two rules have no automated test yet:** DRAW-7 ("All tickets drawn" ends the draw) and EVT-6 (event times can't strand activities). See LOGIC-RULES.md.
