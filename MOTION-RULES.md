# Motion and feedback rules

Standing rules for how every screen responds to taps and clicks, shows what changed, and moves things around. Every new feature and every change follows them. They sit alongside the data rules (how screens edit, save and delete data) and don't repeat them.

## How to use this file

- **People:** add this file to a project, or upload it at the start of a session, and fill in **Project details** at the bottom. From then on, any screen people tap or click is expected to follow these rules and pass the checklist in rule 14.
- **AI assistants:** treat these rules as standing instructions for this project.
  - Before building or changing anything people tap, click or watch change, check the design against every rule.
  - Before calling the work done, run the rule 14 checklist and report which items passed, which failed and which couldn't be tested.
  - If a rule can't be met (for example, a browser doesn't support something), say so plainly and suggest options. Don't quietly skip it.
  - If something in **Project details** is missing, ask for it rather than guessing.
- **Changing the rules:** change them only on purpose, record why in the change history at the end, and tell the person when a change you're making would bend a rule.

## Words used here

- **Tap:** a tap on a phone or a click on a computer.
- **Press-in:** the way something looks while it's being pressed.
- **Hover:** the way something looks when a mouse pointer is over it, before clicking. Only computers with a mouse or trackpad have hover; phones don't.
- **Highlight:** a short glow on something that has just changed, so the eye finds it.
- **Slide:** an animation where something visibly moves from its old place to its new one.
- **Reduce motion:** a setting on phones and computers for people who find movement on screen uncomfortable. Websites can read it.

## Overall feel

The same rules apply on every screen, for guests and for staff. The aim is a polished app feel: every tap answers straight away, changes are easy to follow, and nothing makes you wait.

---

## 1. Every tap gets an answer straight away

Anything that can be tapped visibly presses in the moment it's pressed: buttons, tappable tiles and list items, tick boxes, dropdowns and menu links.

- Press-in: shrinks slightly (to about 95%) and darkens (to about 80% brightness), in under a tenth of a second.
- It must show even if the tap then takes time to do its work.

*Why:* without it, people can't tell whether their tap registered, and they tap again.

## 2. Hover shows what can be clicked (computers only)

On computers with a mouse or trackpad, tappable things react when the pointer is over them.

- Most things: a slight brightening and a soft shadow.
- Main buttons (the bright, most important button on a screen) and large tappable tiles: a stronger hover. They lift a few pixels, get a light ring around them and a deeper shadow. A slight brightening barely shows on bright colours.
- Hover never appears on phones and tablets. It would stick after a tap and look like a selection.

## 3. Selected things stay visibly selected

When tapping something selects it (for example, picking an item to edit), it stays clearly marked until something else is selected.

- The selected item turns a **reserved selection colour** that nothing else on the site uses. It keeps a **stripe of its own colour** across about a third of its width, so you can still tell which item it is.
- Its text must stay readable on the selection colour.
- If an item's own colour is too close to the selection colour, its stripe uses a contrasting colour instead (listed in **Project details**).
- **Exception: an open accordion heading** (Admin Activities) turns white without a stripe and without its mini card. The open editor hangs directly under it, and the activity's own card shows in the editor's live preview, so the stripe isn't needed to tell which item it is.

*Why:* a thin outline is easy to miss on a busy screen, especially on colourful items.

## 4. What changed is highlighted

Whenever a tap changes something on screen (a time, a position, a value, a list), the thing that changed gets a **highlight**: a glow in the highlight colour that fades over **1 second**.

- Only what actually changed is highlighted, not the whole screen.
- The glow appears where you were working. Other copies of the same item on the screen update quietly, without glowing.
- For a changed value, such as a time, the glow is on the value itself (around its text), not a ring around its whole row.
- A dropdown or choice you just changed yourself doesn't glow: you're already looking at it.
- The highlight never moves anything and never blocks a tap.
- This is the one exception to the ¼-second limit in rule 8. A highlight is a fading colour, not movement, so it doesn't slow anyone down.

## 5. Every tap counts

- **No animation may block or delay a tap.** Taps keep working while things slide, anywhere on the page, including the thing that's moving.
- **Build slides by moving the real items** from where they were to where they are now. Don't use effects that swap the page for a moving picture of it (such as the browser's View Transitions): while that picture plays, taps anywhere on the page are ignored.
- **Buttons people tap several times in a row never slide.** Examples: +/− buttons, nudge buttons, steppers, counters. They change instantly and use the highlight (rule 4), so each change is easy to see and tapping +5 three times quickly always adds 15.
- Every screen passes the quick-tap check in rule 14, item 4.

## 6. Things that move slide, then highlight

When a tap moves something to a new place (a list re-sorts, an item moves to a new time or row), it slides from its old place to its new one, then gets the highlight from rule 4.

- Exception: if the tap came from a repeat-tap button (rule 5), it jumps instantly and gets the highlight.
- If the thing being edited would move off screen, the page scrolls to keep it in view.
- **Only what the tap changed may move.** Everything else on the screen stays perfectly still: no flicker, no resizing, no redrawing. If a tap changes one panel, the panels around it don't react.
- **The page doesn't reshape itself around you** (see rule 9, You keep your place). Sections don't open, close or fold on their own as a side effect of a tap.
- **A page scroll is never movement.** Animations measure where things sit within the page, not on the screen, so scrolling never makes things slide.

## 7. Panels and editors slide in and out

When a panel, editor, drawer or pop-up opens or closes, it slides in from its edge (or expands in place) and slides out the same way.

- It slides only when it opens or closes, not each time something inside it changes.

## 8. Quick, with one time limit

- Any movement (slide, expand, press-in, shake) lasts **¼ second or less**.
- The only longer effect is the 1-second highlight (rule 4), which doesn't move anything.

## 9. You keep your place

Tapping something never loses your place on the page, and going back returns you to where you were.

**On the same screen**
- After any tap, the thing you tapped stays at the same place on screen. The page doesn't scroll by itself, before, during or after the change.
- If the tap changes the page's length (a filter shows fewer cards, a panel opens or folds), the page keeps the tapped thing in place. Space is reserved where needed so the page never gets too short to stay put.
- If a tap redraws the thing you tapped, the focus moves to its replacement without scrolling. (When a focused item disappears, browsers scroll the page, and inside a framed page they scroll all the way to the top.)
- Messages that appear (status, errors) take space already reserved for them, so they never push the rest of the page down.

**Changing screens**
- Going to a new screen happens instantly and starts at the top.
- **Going back** (the Back button, a "← Back…" link, or the menu link to the screen you came from) returns you to the item you tapped to leave, at the same place on screen, even if the screen has changed since. If that item is gone, you return to the same scroll position.
- Your place is remembered for the visit; a reload starts at the top.

**Exceptions** (each one approved and listed here; anything not listed must follow this rule)
- Add activity scrolls to the new row it opens.
- On the run sheet, if a moved item would end up off screen, the page follows it (rule 6).
- Opening a page with a section link (such as `#programme`) scrolls to that section.

**Mock-ups follow this rule too.** Once a mock-up is approved, anything in it that can't follow this rule, or any other rule, is brought to the project owner to decide: change the design, or add a listed exception. It is never resolved silently.

*Why:* losing your place after a tap, or landing back at the top, is disorienting and makes people tap again or scroll to find their spot.

## 10. Reduce motion is respected

When someone has reduce motion turned on:

- Nothing slides, expands, shrinks or shakes. Changes happen in place.
- Fades and highlights still show, because they don't move anything.
- The error shake (rule 11) becomes a brief red flash.
- Press-in still darkens, but doesn't shrink.

## 11. Errors are hard to miss

When something can't be done (for example, "Can't save: …"):

- The error message gives a short side-to-side shake, ¼ second.
- On phones that allow it, the phone gives a short vibration too. Most Android phones allow this; iPhones don't let websites vibrate, so iPhone users get the shake only.
- With reduce motion on, the shake becomes a brief red flash.
- The wording follows the data rules: it says what's wrong and how to fix it.

## 12. Changes from elsewhere get a gentle cue, never a jolt

Some changes don't come from your own tap: another person's edit, or the clock (something starting, a total going up).

- They get a subtle cue at most. Examples: a number counting up to its new value, or an item glowing briefly as it starts.
- They never slide, and never move or redraw anything someone is in the middle of working on. This matches data rule 2, "never overwrite what someone is working on".
- On staff screens where a tap would be confusing to interrupt, these changes may simply appear without any cue.

## 13. Messages stay as they are

Save status ("Saving…", "Saved", "Could not save") and the short pop-up notes follow the data rules. These motion rules don't change how they behave.

---

## 14. Test checklist before anything ships

Every screen people tap or click must pass all of these:

1. Tap every kind of tappable thing on the screen. Each one visibly presses in as soon as it's pressed.
2. On a computer, move the mouse over tappable things. They react, and the main button and large tiles react clearly. On a phone, nothing stays highlighted after a tap.
3. Select an item. It's clearly marked in the selection colour with its own-colour stripe, its text is readable, and it stays marked until something else is selected.
4. **Quick-tap check:** tap each repeat-tap button 5 times quickly. All 5 count. Then tap something that slides and immediately tap something else, such as Save. The second tap counts.
5. Make a change. Only what changed is highlighted, for about 1 second.
6. Move something. It slides to its new place, then highlights. If it would end up off screen, the page follows it.
7. Make a change, and watch the rest of the screen. Nothing outside the changed area moves, flickers or changes size.
8. Repeat the actions with the page scrolled to the very bottom, on laptop and phone. Nothing jumps, only what changed slides, and every button and bar can still be pressed (nothing covers it).
9. Open and close each panel or editor. It slides in and out, and doesn't slide again while you work inside it.
10. Time every movement. Nothing lasts longer than ¼ second, apart from the 1-second highlight.
11. Turn on reduce motion and repeat 1 to 10. Nothing slides, shrinks or shakes; highlights still show; errors flash red.
12. Trigger each error. It shakes (or flashes red with reduce motion), and on an Android phone it vibrates.
13. Have a change arrive from elsewhere while someone is mid-edit. It doesn't move or redraw what they're working on.
14. If the project has a behaviour reference document, it's updated in the same change.
15. **Stay-put check:** scroll partway down, then tap every button, filter, heading and tick box, on laptop and phone, on its own page and inside a frame. The tapped item doesn't move more than 2 pixels, the page doesn't scroll by itself, and the focus isn't lost. (Automated: `preview-stay-put`.)
16. **Come-back check:** from each screen, open each link to another screen, then go back by every way back. You land where you were, with the item you tapped in the same place.

Where possible, these checks are automated tests kept with the project, so anyone can rerun them.

---

## Project details

Fill this in for each project. AI assistants: ask about anything left blank before relying on it.

| Item | This project (LIVENITE) |
|---|---|
| Screens covered | Every screen: guest pages (home, activity pages, ticket search) and Admin (Admin panel, activity editor, game screens, run sheet) |
| Selection colour (rule 3) | White (#ffffff), with a stripe of the item's own card colour across about 30% of its width |
| Stripe exceptions (rule 3) | Cream card looks (Ticket, Diner) use an orange stripe; dark card looks (Chalk and similar) use their dark background colour |
| Highlight colour and length (rule 4) | Yellow glow (the site's bright yellow), fading over 1 second. Times glow on their digits; added rows (winners, prizes) and moved blocks get a ring |
| Repeat-tap buttons (rule 5) | −5 / +5 / +10 time buttons, Running late "By" choices, ticket and winner adders |
| Things that slide (rules 6 and 7) | Run sheet blocks and phone list items moving to a new time or venue; panels and editors opening and closing; the phone Running late panel |
| Press-in (rule 1) | Shrink to 95%, darken to about 80%, under 0.1 second |
| Strong hover (rule 2) | Main yellow buttons (Save, Save all) and run sheet blocks: lift 3 pixels, light ring, deeper shadow |
| Error vibration (rule 11) | About 0.06 seconds, Android only |
| Gentle cues from elsewhere (rule 12) | 50/50 pot amount counts up; a card glows briefly when it goes LIVE. Run sheet: changes from others appear without a cue |
| How motion is built | Run sheet slides move the real blocks and list items (`rsTap()` in `site.js`); panels use CSS animations. No View Transitions (they block taps). |
| How "You keep your place" is built | One shared click listener keeps the tapped thing in place and its focus; a screen trail remembers where you were (LOGIC-RULES NAV). Exceptions are marked `data-moves`. |
| How to run the tests | `bash tests/run.sh` |
| Behaviour reference document | `LOGIC-RULES.md` |
| Data rules | `DATA-RULES.md` |
| Known limits | iPhones can't vibrate from websites (rule 11). |

## Change history

- *Nov 13, 2026:* first version, from questions answered and the "Motion options" mock-up.
- *Nov 14, 2026:* rule 4: a changed value glows on its text, not its whole row; a dropdown you just changed doesn't glow.
- *Nov 16, 2026:* rule 5: no animation may block a tap; slides move the real items instead of using page-picture effects (which ignored taps, so Save all straight after Apply was lost).
- *Dec 1, 2026:* game screen boxes fold on their headings like the Admin panels (rule 7: their contents slide in when unfolded, once, so a box showing again on another game doesn't replay it). Their headings are as tall as the Apply and Undo buttons beside them, so a box folding, or its "Changes not applied yet" / "Unsaved changes" label appearing, never moves the heading (rule 9). The guest card column on a laptop stays in view as you scroll; it's like a pinned bar, so taps in it aren't kept in place (nothing in it moves the page).
- *Nov 30, 2026:* rule 9 rewritten as "You keep your place": taps never move the page, going back returns you to where you were, approved exceptions are listed, and mock-ups follow it too. Checklist items 15 and 16 added. (Earlier the same day: a first exception for coming back to the home page.)
- *Nov 29, 2026:* rule 3 exception for open accordion headings (white, no stripe, no mini card). Accordion headings press in and get the strong hover; editors slide in and out as rows open and fold; the "Stay / Lose your changes" bar slides away; after Save all, rows slide into order and the saved ones glow. Dropdowns keep a solid hover colour, so their open lists stay readable.
- *Nov 28, 2026:* home page filters press in, the chosen one turns white, and cards a filter brings in slide in. The menu preview in the 50/50 and Draws editor glows when Apply changes it.
- *Nov 16, 2026:* rule 6: the page doesn't reshape itself around you, and a page scroll is never movement; checklist item 8: repeat at the bottom of the page. Learnt when Apply folded a section, the page scrolled, every block slid and the footer covered Save all.
