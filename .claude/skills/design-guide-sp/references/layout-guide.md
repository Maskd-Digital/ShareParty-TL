# ShareParty layout guide: pages, grid and component inventory

Companion to `SKILL.md`. Colours, type, logo and tokens live there; this file says where things go and which components exist. Sources: the test-site prototype screenshot (a ChatGPT-built five-family test, so a reference, not code to reuse), the test launch assortment sheet, the printed lid sticker, and the April 2024 identity guideline. Anything marked *proposal* is not in those sources and should be confirmed with the client.

## Contents
1. What the three screenshots tell us
2. Grid, breakpoints, spacing
3. Page templates (wireframes)
4. Component inventory
5. States every screen needs
6. Component rules (states, focus, errors)
7. Build order

## 1. What the three screenshots tell us

**Test site (desktop hero).** Keep: a dark Forest strip on top with a bold label and one line ("FIVE-FAMILY TEST . Messages are saved online and shared with anyone who has this toy's QR code"); logo left and the brand line "Play It Forward." right, over a hairline rule; a two-column hero with the arched-top toy photo on the left and the text on the right; Yeseva One headline ("One toy carries many stories"); one short paragraph; a dark button with an arrow icon ("Add your message"); a quiet text link under it ("Hear who played before you", down arrow). Replace: the "FIVE-FAMILY TEST" banner copy (now the passport banner in section 3), the button label (the flow now starts with logging the Toy ID), and anything not from the palette.

**Lid sticker.** The Toy ID is a unique six-character code per unit, e.g. `K7M4XP`; `SP-JIG-018-001` is the SKU, shared by every unit of a product. Order on the sticker: logo, "This toy belongs to", ten numbered lines in two columns (1 to 5, 6 to 10), "Add your name, then play it forward", QR code, "Follow this toy's journey" with a short paragraph, "Enter your Toy ID to begin", the web address, a TOY ID box, and "Our goal: every toy loved by 10 families." The site should repeat that order, so a person who just scanned recognises it.

**Assortment sheet.** Each toy is shown with its name, a piece count and age line ("16 pieces . Ages 3+"), and its ID. Toy types seen: wooden jigsaw puzzles (16, 30, 48 and 100 pieces) and a wooden cube puzzle (9 cubes, 6 pictures). The toy page must therefore show a piece or cube count, an age badge and the ID prefix; the data model needs `kind` (jigsaw or cubes), `pieces`, `age_min`.

## 2. Grid, breakpoints, spacing

| Token | Value | Use |
|---|---|---|
| Breakpoints | 0, 640, 960, 1200 | phone, large phone or small tablet, desktop, wide staff |
| Gutter | 20 (phone), 32 (>=640), 48 (>=960) | page edge padding |
| Family column | 440 max, centred | forms, log, message, pass-on (phone first: scans happen on phones) |
| Wide page | 1120 max | toy page hero, journey on desktop, staff queue |
| Staff columns | 12 col, 24 gap | table and side panel |
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64 | nothing in between |
| Section rhythm | 48 phone, 64 desktop between sections; 16 to 24 inside a card | |
| Header | 64 phone, 80 desktop, 1px line below | |
| Min touch target | 48 | every tappable element |
| Z layers | content 0, sticky 10, dialog 20, toast 30 | |

## 3. Page templates

Family pages share one shell: **Passport banner ("SHARED PASSPORT · Anyone who scans this toy can read the messages here."), Header (logo left, "Play It Forward." right), Main, Footer (privacy link, "Every toy has a story.")**.

**3.1 Toy page** (public, opened by the QR scan)
```
phone                          >= 960
[banner]                       [banner]
[logo]      Play It Forward.   [logo]                     Play It Forward.
-----------------------        -------------------------------------------
[ arched toy image ]           [ arched image ]  | Headline (display)
Toy name . 16 pieces . 3+      Toy chip          | Story paragraph
Headline                       ID prefix         | [Log this toy  ->]
Story paragraph                                  | Hear who played before you v
[Log this toy      ->]         ----------------------------------------
Hear who played before you v   Section: Who played before you (journey preview)
Section: journey preview       Section: How it works (3 steps)
Section: how it works          [footer]
[footer]
```

**3.2 Log this toy** (Toy ID entry)
```
[banner][header]
Back to the toy page (text link)
Title: Log this toy
Help: Type the ID printed on the sticker inside the lid.
[TOY ID  ______________ ]   (inline error below)
[hint panel: small sticker illustration with the ID box highlighted]
[Log toy and continue]
```

**3.3 Leave a message**
```
[banner][header]
Step line: Step 2 of 3 (log, message, pass on)
Title: Leave a message for the next family
[ Voice | Written ]   segmented toggle
Voice:   [recorder: big Rust button, timer, 60s limit]
Written: [text area, counter 280]
[First name]  [Town (optional)]
[x] consent line
[Post message]   Staff review it before it appears.
```

**3.4 Journey**
```
phone                           >= 960
Toy header (name, count, ID)    Left (5 cols, sticky): toy header, ownership list 1-10,
Progress marks 3 of 10          progress marks, [Pass it on]
Ownership list 1-10             Right (7 cols): message cards, newest first,
Message cards                   "Load more"
[Pass it on to the next family]
```
Ownership list mirrors the lid: two columns of five (1 to 5, 6 to 10) from 640 up, one column on phones. Each filled line shows first name, town, month; empty lines stay as thin Moss rules.

**3.5 Pass it on** (confirmation)
```
Success panel (Lilac fill): "You're family 4 of 10."
Next steps: 1 Close the lid  2 Hand it to the next family  3 They scan and log the Toy ID
[Back to the journey]   [Copy the toy link]
```

**3.6 Staff** (desktop, 1120 to full width, no public banner)
```
[Staff header: logo, nav tabs: Messages | Toys | IDs, user menu]
Messages:   filter tabs (Pending, Approved, Rejected) . search . [table | detail panel]
Table: When, Toy, Family, Type (voice, written), Status, [Approve] [Reject]
Detail panel: full message, audio player, toy and journey context, reject reason.
```
Toys and IDs screens are *proposal* (see the QR and unit-ID pipeline workstream): a toy list with counts per toy, and a batch generator that exports IDs and QR codes for print.

**3.7 System pages**: ID not found, toy not found (bad QR), already logged by someone else, message sent (pending), 404, 500, maintenance, privacy and terms. Same shell, one illustration, one primary action.

## 4. Component inventory

Grouped by job. **Core** = needed for launch; *later* = defer.

**Layout and navigation**
- Core: `PublicShell`, `StaffShell`, `Container` (440 and 1120 variants), `Section`, `Stack`/`Grid`, `Divider`, `SiteHeader` (logo plus tagline), `SiteFooter`, `BackLink`, `StepLine` ("Step 2 of 3"), `Tabs` (staff filters, Mustard underline), `Link`.
- *Later*: staff `Breadcrumbs`, `Pagination` (use "Load more" until volume needs it).

**Brand and display**
- Core: `Logo` (three lockups, real files), `PassportBanner`, `ArchedImage` (toy photo), `ToyChip` (pieces or cubes, age), `Heading` (display, title, section), `Prose`, `OwnershipList` and `OwnershipLine`, `ProgressMarks` (ten ruler ticks), `MessageCard`, `AudioPlayer` (play, waveform, duration, transcript toggle), `StatusChip` (Pending Mustard-tinted, Approved Forest, Rejected Rust), `InitialsAvatar` (Lilac fill, Ink initials), `StickerHint` (small drawing of the lid showing the ID box), `HowItWorks` (three numbered steps), `EmptyState`, `Skeleton`.
- *Later*: `Stat` cards for staff, `Timeline` map view of towns.

**Inputs**
- Core: `Button` (primary, secondary, quiet link-button, destructive outline, icon-only with label), `TextField`, `ToyIdField` (uppercase, six characters, paste-friendly, error state), `TextArea` with counter, `SegmentedToggle` (Voice, Written), `Checkbox` (consent), `Recorder` (idle, recording, review, uploading), `SearchField` (staff).
- *Later*: `Select` (staff filters beyond tabs), `DateRange`.

**Feedback and overlays**
- Core: `InlineError`, `Note` (info, Mustard-tinted hint), `Toast` (posted, copied, saved), `Dialog` (reject reason, confirm), `Spinner` (button loading only), `SuccessPanel`, `ErrorPage`.
- *Later*: `Drawer` for the staff detail on small screens.

**Staff data**
- Core: `DataTable` (sortable header, row actions, sticky header), `RowActions`, `DetailPanel`, `RejectReasonDialog` (preset reasons plus free text).
- *Proposal*: `ToyTable`, `IdBatchForm`, `QrPreview`, `CsvExport`.

Not needed, so do not add: carousels, accordions, mega menus, modals for marketing, cookie banners (unless analytics are added), avatars with photos, star ratings, dark-mode switch.

## 5. States every screen needs

| Screen | States to design |
|---|---|
| Toy page | first scan (no owners yet), has owners, loading, toy not found |
| Log this toy | empty, typing, validating, ID not found, ID belongs to another toy, already logged by this device, rate limited, success |
| Message | idle, recording (timer), review recording, text empty, too long, uploading, upload failed (retry), mic permission denied (fall back to Written), posted (pending review) |
| Journey | one family only, several, ten of ten complete, message pending (own message only), message rejected (own message only, with reason) |
| Staff | empty queue, loading, 50+ items, approve (optimistic with undo toast), reject with reason, action failed |

Mic denied and the Written fallback matter most: a parent holding a phone and a child at a table will hit them.

## 6. Component rules

- **Focus**: 2px Forest ring with 2px Paper offset on every interactive element; never removed. On Forest surfaces use a Paper ring.
- **Disabled**: Moss at 40% fill and text; never only reduced opacity of a Forest button (it fails contrast and looks tappable).
- **Hover** (pointer only): primary darkens Forest 8% toward Ink; secondary fills with 8% Forest on Paper. No scale or lift.
- **Errors**: Rust text and a 1.5px Rust border, plus an icon and words (never colour alone). Message under the field, linked with `aria-describedby`.
- **Loading**: buttons keep their width and show a spinner with the label ("Posting..."); pages use skeletons in 8% Forest on Paper.
- **Forms**: labels above fields, never placeholder-only; one column; submit with the Enter key; keep the entered ID after an error.
- **Audio**: never autoplay; controls reachable by keyboard; offer text transcripts for staff-approved messages when available *(proposal)*.
- **Images**: toy photos in the ArchedImage with `sizes` set and `priority` only for the hero; always include alt text with the toy name.
- **Content width**: body copy lines capped at 60 to 70 characters.

## 7. Build order

1. Tokens and fonts, `Logo`, `PublicShell`, `PassportBanner`, `Button`.
2. `ToyIdField`, Log this toy page, with all its error states.
3. `ArchedImage`, `ToyChip`, Toy page.
4. `OwnershipList`, `ProgressMarks`, `MessageCard`, Journey.
5. `Recorder`, `AudioPlayer`, `SegmentedToggle`, Message page.
6. Pass-on and system pages.
7. `StaffShell`, `DataTable`, review dialogs, queue.
8. Toys and IDs screens, if confirmed.

## Open questions for the client

What happens after family 10 (cap, or the journey continues)? Is the web address `journey.shareparty.com` final? Which languages ship first? Is voice at launch or written only? Should a family see only their own pending message, and for how long is rejected content kept? Does each toy type have an illustrated page image beyond the box art?
