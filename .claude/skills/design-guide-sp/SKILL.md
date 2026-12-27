---
name: design-guide-sp
description: ShareParty brand and UI design guide for the toy passport site (QR scan, Toy ID logging, owner messages, journey page, pass-on, staff moderation). Use whenever building, styling, reviewing or mocking up any screen, component, page, theme (CSS variables, Tailwind) or microcopy for ShareParty or the toy passport, including Next.js or React work, PDFs and slides for the project, and whenever the user says SP, ShareParty or toy passport. Use it before choosing colours, fonts, spacing or component styles, so the result looks like ShareParty and not like a generic AI-built app.
---

# ShareParty design guide (SP)

ShareParty is a toy-sharing brand: toys are passed from family to family, and each toy carries its story. The look is warm, tactile and a little editorial: a dark forest green on warm paper, a sculptural serif for headlines and a friendly sans for everything else. Build screens that feel like the wooden toys and the lid sticker they belong to, not like a software dashboard.

The source of truth is the April 2024 ShareParty Identity guideline (logo, six colours, two typefaces). Everything marked *project default* below is not in that guideline: it was chosen for the passport site, so it can be changed by the client, but must stay consistent.

## 1. Colour (from the guideline)

| Name | HEX | Pantone | Role on screen |
|---|---|---|---|
| Forest | #18423B | 567 C | Primary: headings, buttons, banners, links |
| Moss | #4B696D | 5487 C | Secondary text, icons, borders on paper |
| Mustard | #E1AD53 | 7411 C | Single accent per screen: highlight, current step, badge |
| Rust | #A2472E | 7593 C | Recording, reject, errors, destructive |
| Salmon | #CE8D70 | 7515 C | Illustration and soft panels, never text |
| Lilac | #DED5F4 | 7443 C | Illustration and soft panels, never text |

Supporting neutrals (*project default*, sampled from the guideline pages): **Paper #F5F5ED** is the page background, **White #FFFFFF** for raised cards and inputs, **Ink #11110F** for the near-black logo and body text on light panels.

Contrast, computed, so you don't have to guess:
- Forest on Paper 10.1, White on Forest 11.2, Ink on Mustard 9.4, Ink on Lilac 13.6, Ink on Salmon 7.0.
- White on Rust 6.0 and Paper on Moss 5.4 are fine for text. Moss and Rust text on Paper both pass at 5.4 to 5.5.
- **Fails for text:** White on Mustard 2.0, White on Salmon 2.7, Forest on Salmon 4.1 (below 4.5), anything on Lilac except Forest or Ink. On Mustard and Salmon use Ink, and keep Lilac and Salmon for fills.

Rules:
- Dominant look is Paper + Forest. Add at most one of Mustard, Rust, Salmon or Lilac as the accent on a screen; the other colours appear only inside illustrations.
- No gradients, no glassmorphism, no dark mode in v1 (the brand is defined on warm paper), no pure black or pure white page backgrounds.
- Never invent new colours. If a tint is needed, mix a palette colour with Paper (e.g. 12% Forest on Paper for a quiet panel).

## 2. Typography (from the guideline)

- **Yeseva One** for headlines and flair only. It has a single weight: never fake bold or italic, and never set it below 20px or in paragraphs.
- **Lato** (Regular 400, Bold 700) for all body, UI, labels, buttons and inputs.
- Load both with `next/font/google` (Next.js) or the Google Fonts links; self-host in production so a scan on mobile data doesn't wait on a third party.

Scale (*project default*, mobile first, 16px base):

| Use | Font | Size / line height |
|---|---|---|
| Display (landing headline) | Yeseva One | 36 / 40 |
| Page title | Yeseva One | 28 / 32 |
| Section title | Yeseva One | 22 / 28 |
| Body | Lato 400 | 16 / 24 |
| Small, helper | Lato 400 | 14 / 20 |
| Label (caps, 0.08em tracking) | Lato 700 | 12 / 16 |
| Button | Lato 700 | 16 / 24 |

Sentence case everywhere. Caps only for the small tracked labels (e.g. TOY ID). Body text never below 14px; never grey text lighter than Moss.

## 3. Logo (from the guideline)

The mark is a jigsaw piece, a dice and a smile on a ruler base, next to the Yeseva One wordmark "ShareParty" (one word, capital S and P). Three official lockups: horizontal, stacked wordmark (Share / Party) with the mark above, and mark above a single-line wordmark.
- Use the real logo files from the brand pack. Never redraw, retype in another font, recolour outside the palette, stretch, or add effects. If the file is missing, ask for it rather than approximating.
- Colours: Ink on Paper, Paper on Forest. On photos or illustration use a solid Paper or Forest panel behind it.
- Clear space: at least the height of the dice square on all sides. Minimum height 24px (mark only 20px).
- Mobile header uses the horizontal lockup; the mark alone is for favicon and app icon.

## 4. Layout, shape and motion (*project default*)

- Spacing on a 4px grid; page gutters 20px on mobile; max content width 440px for family screens (they are opened from a QR scan on a phone), 1120px for the staff queue.
- Radius: 8px for buttons, inputs, cards; 20px for large image panels; full pill only for toggles and chips. One radius per element type, used everywhere.
- Depth comes from colour and 1px borders (Forest at 15% on Paper), not shadows. At most one soft shadow, on a floating dialog.
- Illustration panels may use the arched-top shape seen on the test site hero (top corners fully rounded). Use it for the toy picture, nowhere else.
- Touch targets at least 48px high. Primary button is full width on mobile.
- Motion: 150 to 200ms ease-out for state changes; one gentle entrance per page at most; respect `prefers-reduced-motion`. No bouncing, confetti or parallax.
- Icons: simple 1.5px stroke line icons, Forest or Moss. No emoji as icons.

## 5. Tokens, ready to paste

```css
:root {
  --sp-forest: #18423B;
  --sp-moss: #4B696D;
  --sp-mustard: #E1AD53;
  --sp-rust: #A2472E;
  --sp-salmon: #CE8D70;
  --sp-lilac: #DED5F4;
  --sp-paper: #F5F5ED;
  --sp-white: #FFFFFF;
  --sp-ink: #11110F;
  --sp-line: color-mix(in srgb, var(--sp-forest) 15%, var(--sp-paper));
  --sp-font-display: 'Yeseva One', Georgia, serif;
  --sp-font-body: 'Lato', system-ui, sans-serif;
  --sp-radius: 8px;
  --sp-radius-panel: 20px;
}
```

Tailwind v4: map them in `@theme { --color-forest: var(--sp-forest); ... --font-display: var(--sp-font-display); --font-sans: var(--sp-font-body); }` and delete the default palette from use. In shadcn/ui or Radix-based code, override every token (`--primary`, `--background`, `--ring`, `--radius`) with the values above before building anything.

## 6. Components for the toy passport

For page layouts and wireframes, the grid, the full component inventory (core vs later), screen states and a build order, read `references/layout-guide.md`.

Build these from the toy and its lid sticker, they are what makes the site recognisably ShareParty. Use headless primitives (Radix, React Aria, Base UI) for behaviour and accessibility, and style them with the tokens.

- **Passport banner**: Forest strip, Paper text, 12px bold caps label plus one line, on every family page: "SHARED PASSPORT · Anyone who scans this toy can read the messages here." It is a privacy notice, so never label it "test".
- **Toy hero**: arched image panel with the real puzzle artwork, toy name in Yeseva One, size line ("16 pieces, ages 3+") in Moss.
- **Toy ID field**: label TOY ID (caps label), White input, 1.5px Forest border, monospace-free: use Lato Bold with letter-spacing for the ID. The format matches the sticker, six letters and numbers, e.g. K7M4XP (not the SKU). Show the sticker location hint in a Mustard-tinted note.
- **Ownership list**: the journey as the lid's numbered "This toy belongs to 1 to 10" list. Each family fills a line (name, town, month) in order; empty lines stay as thin Moss rules. This replaces a generic timeline.
- **Progress marks**: ten dots or ruler ticks (echo the logo's ruler base), filled Forest for logged families, outlined for the rest. Caption "3 of 10 families so far".
- **Message card**: White card, 1px border, family name and place in Lato Bold, message in Lato. Voice message shows a play button, a simple waveform in Moss and the duration. Pending messages carry a Mustard "Waiting for review" chip.
- **Recorder**: large Rust record button (the one place Rust leads), elapsed time, 60 second limit stated, re-record and post actions.
- **Primary and secondary buttons**: Forest fill with Paper text; secondary is a 1.5px Forest outline on Paper. One primary per screen.
- **Pass-on step**: a confirmation panel in Lilac fill with Forest text, one sentence on what the next family does (scan, then log the Toy ID).
- **Staff queue (desktop)**: table on Paper and White, Forest header strip, Approve (Forest) and Reject (Rust outline) buttons, filters as text tabs with a Mustard underline.

## 7. Screens and flow

Flow: scan QR, toy page (public), log the toy with its Toy ID, leave a message, see the journey, pass it on; staff approve each message first. Keep this order and wording consistent across screens:
1. **Toy page**: banner, logo, arched toy image, headline, short story line, toy chip with count, primary "Log this toy", link "Hear who played before you".
2. **Log this toy**: title, one-line help, Toy ID field, primary "Log toy and continue", secondary "Back to the toy page", sticker hint.
3. **Leave a message**: Voice and Written toggle, recorder or text area, first-name field, consent line ("Shared with anyone who has this toy's QR code"), primary "Post message", note "Staff review it before it appears".
4. **Journey**: toy name, ownership list with progress marks, message cards, primary "Pass it on to the next family".
5. **Moderation queue**: described above.

## 8. Voice and microcopy

Warm, plain and short, written for parents and children, 5th to 7th grade reading level. Use "toy", "family", "message", "journey", "pass it on", "play it forward" (the brand line). Be concrete ("Type the ID printed on the sticker inside the lid"), never vague ("Unlock the magic"). Errors say what happened and what to do ("We couldn't find that ID. Check the sticker inside the lid."). No exclamation overload: at most one per screen, no emoji.

## 9. Slop check before you finish

Reject and redo the screen if any of these appear: purple or blue gradients, default shadcn or Tailwind blue/slate/zinc, Inter or system-font headings, a centred hero over three identical feature cards, glass or blurred cards, emoji icons, stock illustrations, shadows on everything, different radii on neighbouring elements, more than one accent colour, Yeseva One in body text or bold, white text on Mustard or Salmon, generic copy. Then check: logo is the real file; only palette colours; body text at least 14px; touch targets at least 48px; one primary button per screen; contrast as in section 1.

## 10. Open items to confirm with the client

The guideline has no UI rules, logo clear-space or minimum size, neutral colours or illustration style, so Paper #F5F5ED, Ink #11110F, radii, spacing and component styles above are proposals. The yellow on the printed lid sticker looks brighter than Mustard #E1AD53: use Mustard on screen unless the client wants the sticker yellow matched. If an earlier mockup used #16382C, #F2B705, Georgia or a drawn logo, replace those with the values here.