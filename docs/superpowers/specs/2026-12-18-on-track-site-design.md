# "On track" as the real site: design

Date: 2026-12-18. Approved in chat ("Approve and build") on the proposal below.

## Intent

Replace the "map of Bangladesh" design at mdrahim.com with the "On track"
prototype (`prototypes/on-track/`), so a recruiter or visitor meets a page they
can play with (drag the deadline, tie up the loose ends, add their own) and has
a reason to send the kick-off invite. The prototype was reviewed and tested in
this session; the build keeps what it does and how it looks.

## Goals

- Everything the prototype shows and does, unchanged in look and behaviour, at
  desktop, tablet and phone sizes, with reduced motion respected.
- The kick-off invite really reaches Rahim, through the EmailJS account the
  live contact form already uses (same service, template and key).
- Facts stay in `src/data/profile.js`, so a new title (Manager) or a new role
  is one edit there. Illustrative content lives in its own file.
- Nothing the live site does today is lost: the in-page CV window (read, print,
  light/dark), Google Analytics, search and share tags, sitemap.

## Non-goals

- No new facts, jobs, projects or numbers.
- No new back end or hosting change. GitHub Pages deploy stays as it is.

## Anti-goals

- Publishing before Rahim has seen it: pushing `main` deploys to mdrahim.com,
  so the work stays on branch `on-track-site` until he says so.
- Example content passing as real: the board cards, the week, the escalation
  thresholds and the sample status report stay labelled as illustrations.

## Approaches

1. **Rebuild each section in the existing React app (chosen).** One component
   per section, markup in JSX from `profile.js`, each section's motion in its own
   effect, cleaned up on unmount. Reuses the CV window and the EmailJS settings.
2. Replace React with the prototype's plain page. Least work, but loses the CV
   window and the form code, and leaves two ways of building in one repo.
3. Run the prototype's script inside React. Hardest to maintain: one script
   reaching into every section.

## Decisions (calls made, Rahim may override)

- Branch `on-track-site`; commits there; nothing pushed.
- Font: Archivo, self-hosted with `@fontsource-variable/archivo` (width and
  weight axes), replacing Google Fonts. Mona Sans and Tiro Bangla are removed.
- The invite gains a required "Your name" field (the EmailJS template needs
  `from_name`). It sends `subject: "Kick-off: <project>"` and the notes as the
  message. On failure it says so and offers the email address.
- Every "View CV" opens the existing CV window instead of a new tab.
- The floating WhatsApp button goes; WhatsApp stays in the kick-off list.
- The footer becomes a real footer (name, year, back to top).
- Hero copy, the strengths line and the "open to" line move into `profile.js`.
- Board cards, meetings and escalation tiers move to `src/data/examples.js`.
- The map design's files (`src/sections/*`, `src/lib/atlas.js`,
  `src/lib/Letters.jsx`, `src/lib/motion.js`, `src/data/bangladesh.js`,
  `src/index.css`, the cursor and WhatsApp components) are deleted; git keeps
  them. Older unused components from before the map design are left alone.
- `index.html`: theme colour to the plan blue, `motion` class for the motion
  check, page title and meta unchanged; sitemap date updated.

## Left to the builder

- How the section effects share Lenis, helpers and the "prefill the invite"
  message (a small shared module is expected).
- Splitting the prototype stylesheet into files, or not.

## Done means

- `npm run build` and `npm run lint` pass for the new files.
- Checked in the browser at 1280×800, 1024×768, 768×1024 and 375×812: hero
  drag, board scroll and add-your-own, brief, track record, week, escalation,
  register, invite (validation; one real send only with Rahim's say-so), CV window.
- Committed on `on-track-site`; not pushed.
