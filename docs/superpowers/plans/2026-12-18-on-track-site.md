# "On track" site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the map design with the "On track" prototype as React sections, with the kick-off invite sending real email.

**Architecture:** One component per section in `src/sections/`, markup in JSX from `src/data/profile.js` and `src/data/examples.js`. Each section's motion runs in one `useLayoutEffect` inside `gsap.context(…, root)`, with listeners on an `AbortController` and everything torn down on unmount (StrictMode mounts twice in dev). Sections never re-render after mount (memoised, stable props), so effects may set text and classes on their own DOM. Shared helpers, Lenis and the "prefill the invite" message live in `src/lib/site.js`; the pure logic that decides things (lanes, days, invite fields) lives in small tested modules.

**Tech Stack:** Vite 7, React 19, GSAP 3.14 (ScrollTrigger, Draggable), Lenis, @emailjs/browser, @fontsource-variable/archivo, Vitest (new, dev only).

**Spec:** `docs/superpowers/specs/2026-12-18-on-track-site-design.md`

**Source to port:** `prototypes/on-track/index.html`, `on-track.css`, `on-track.js`. Line ranges below refer to `on-track.js`.

## Global Constraints

- Branch `on-track-site`. Commit per task. Never push.
- Look and behaviour match the prototype at 1280×800, 1024×768, 768×1024, 375×812.
- `prefers-reduced-motion: reduce`: no Lenis, no scrubbed board, board starts tidy, figures show final values.
- EmailJS: service `service_89glkdn`, template `template_y5387u4`, public key `i4oHur5yLcVD28eyI` (unchanged).
- Facts only from `src/data/profile.js`; example content only from `src/data/examples.js`, and labelled as examples on the page.
- Copy rules from the prototype: sentence case, no arrows on links, no all-caps labels, status never by colour alone.
- Visitor text is only ever set as text (`textContent` or JSX), never as HTML.

## Review Focus

1. The invite cannot be sent (offline, EmailJS error): the visitor sees that it failed and the email address, and keeps what they typed. Pinned by Task 5 test `inviteParams` + browser check with the network blocked.
2. Clicking "Send invite" twice: one email, not two. Pinned in Task 5 (button disabled while sending).
3. Arriving on `mdrahim.com/#kickoff` (a shared link): the page lands on the kick-off section after the board's pin exists. Pinned in Task 6 browser check.
4. A visitor's loose end with markup or one 60-character word: shows as plain text and wraps inside its card. Pinned by Task 3 test `cleanText` + `.it__t { overflow-wrap: anywhere }` + browser check.
5. A visitor on a Friday, Saturday or late Thursday night in Dhaka: the card says Sunday. Pinned by Task 3 tests for `nextWorkday`.

---

### Task 1: Foundation: font, styles, shared helpers, bar, footer, CV window

**Files:**
- Modify: `package.json` (add `@fontsource-variable/archivo`, dev `vitest`; remove `@fontsource-variable/mona-sans`, `@fontsource/tiro-bangla`; script `"test": "vitest run"`)
- Modify: `index.html` (theme colour `#2238e0`; inline script adds class `motion` to `<html>` unless reduced motion; everything else kept)
- Modify: `src/main.jsx` (import `@fontsource-variable/archivo/wdth.css` and `./styles/site.css`)
- Create: `src/styles/site.css` (copy of `on-track.css`; `--font: 'Archivo Variable', 'Archivo', system-ui, …`; footer as a real footer)
- Modify: `src/components/CVModal.css` (replace `--night --bone --bone-body --bone-line --mint --font-display --font-text` with the new tokens)
- Create: `src/lib/site.js`
- Create: `src/sections/Bar.jsx`, `src/sections/Footer.jsx`
- Rewrite: `src/App.jsx`
- Delete: `src/sections/**` (map design), `src/lib/atlas.js`, `src/lib/Letters.jsx`, `src/lib/motion.js`, `src/data/bangladesh.js`, `src/index.css`, `src/components/Cursor.jsx`, `Cursor.css`, `WhatsApp.css`, `BackToTop.jsx`

**Interfaces:**
- Produces, from `src/lib/site.js`:
  - `gsap`, `ScrollTrigger`, `Draggable` (registered once)
  - `reduced: boolean`, `fine: boolean` (media queries read at load)
  - `clamp(v, a, b)`, `seeded(seed) -> () => number`, `dhaka(opts) -> Intl.DateTimeFormat` (Asia/Dhaka, en-GB)
  - `ymNum('YYYY-MM') -> number`, `ymLabel('YYYY-MM') -> 'Mar 2021'`, `nowNum() -> number`
  - `startLenis() -> cleanup` (lerp 0.1, ScrollTrigger.update on scroll, gsap ticker, sets `window.__lenis` for the CV window), `getLenis() -> Lenis | null`
  - `scrollToTarget(target: Element | number, duration = 1.4)`
  - `useAnchorScroll()`: document-level click handler for `a[href^="#"]` (prototype lines 75–83)
  - `prefillInvite(text)`, `onPrefill(fn) -> unsubscribe`
  - `openBrief()`, `onOpenBrief(fn) -> unsubscribe` (so any section can open the brief without prop drilling)
- Produces: `<Bar onOpenCV />` (prototype 399–453), `<Footer />`
- App state: `cvOpen`, renders `<CVModal open onClose />`

- [ ] **Step 1:** `npm install @fontsource-variable/archivo` and `npm install -D vitest`; `npm uninstall @fontsource-variable/mona-sans @fontsource/tiro-bangla`. Check the font package's `wdth.css` declares family `Archivo Variable` with `font-stretch 62% 125%`.
- [ ] **Step 2:** Delete the map design files listed above; write `site.js`, `Bar.jsx`, `Footer.jsx`, new `App.jsx` (Bar, `<main id="main">` with the sections added in later tasks, Footer, CVModal) and the CSS.
- [ ] **Step 3:** Run `npm run build`. Expected: build succeeds.
- [ ] **Step 4:** Browser at 1280×800: bar shows seven segments, "View CV" opens the CV window in the new colours, Escape closes it. No console errors.
- [ ] **Step 5:** Commit "Set up the On track foundation and remove the map design".

### Task 2: Hero, figures and the 30-second brief

**Files:**
- Modify: `src/data/profile.js` (add `person.openTo = 'project coordination and management roles'`, `person.nextRole = 'Coordination or management'`, `person.strengths = ['IT project management', 'business analysis', 'requirement gathering', 'ITSM and operations', 'team leadership']`, and `hero = { where: 'on a2i’s myGov, based in Dhaka', headline: ['Abdur Rahim', 'keeps national', 'platforms', 'on track.'], lede: 'For five years I’ve coordinated Bangladesh’s e-government platforms, from the first requirements workshop to the support desk that answers after launch.' }`)
- Create: `src/sections/Hero.jsx` (prototype 85–397 and 1465–1487)
- Create: `src/components/Brief.jsx` (prototype 1410–1463, dialog markup lines 378–411 of the HTML)

**Interfaces:**
- Consumes: `site.js` helpers; `openBrief`, `onOpenBrief`.
- Produces: `<Hero />` (its "30-second brief" button calls `openBrief()`); `<Brief onOpenCV />` mounted once in App, listening with `onOpenBrief`. Brief "View CV" closes the brief then calls `onOpenCV`. Brief "Book a kick-off" closes and scrolls.
- The headline renders `<span class="ln" aria-hidden><span>{line}</span></span>` per line, so the effect creates no DOM.
- Font wait: `document.fonts.load('800 80px "Archivo Variable"')`, raced with 1.8 s.

- [ ] **Step 1:** Write the profile additions and both components.
- [ ] **Step 2:** `npm run build`. Expected: succeeds.
- [ ] **Step 3:** Browser at 1280×800 after 7 s: line right edges within 1 px of each other; nudge shows "Drag this line"; dragging left reads "N days earlier"; release springs back to "Still on track."; arrow keys and Escape work; figures read 5+, 25+, 99%, 2. Brief opens with Close focused, fills from the profile, closes on backdrop and Close.
- [ ] **Step 4:** 375×812: grip not focusable, tag inside the window, the two buttons share a row.
- [ ] **Step 5:** Commit "Build the hero and the 30-second brief".

### Task 3: The board, and a loose end of the visitor's own

**Files:**
- Create: `src/data/examples.js` (exports `LANES`, `WHO`, `BOARD_ITEMS` from prototype 457–487; `DAYS`, `H0 = 9`, `H1 = 17`, `MEETS` from 1086–1191; `ESC_STATE` from 1289–1295)
- Create: `src/lib/loose-ends.js`
- Test: `src/lib/loose-ends.test.js`
- Create: `src/sections/Job.jsx` (prototype 455–1006; the effect builds the card, lane and rule elements inside `.field__pan`, which JSX leaves empty, and removes them on cleanup; kills Draggables, removes the ticker callback, disconnects the IntersectionObserver, removes the `refreshInit` listener)
- Modify: `src/styles/site.css` (`.it__t { overflow-wrap: anywhere; }`)

**Interfaces:**
- Produces, from `src/lib/loose-ends.js`:
  - `cleanText(raw: string) -> string` (collapse whitespace, trim, at most 60 characters)
  - `pickLane(text: string) -> 0|1|2|3|4` (regexes of prototype 946–955)
  - `nextWorkday(date: Date) -> 'Sun'|'Mon'|'Tue'|'Wed'|'Thu'` (next Dhaka working day after `date`)
  - `dueFor(text: string, date: Date) -> 'Today' | weekday` (hiring words of prototype 978 give `'Today'`)
  - `DAY_NAME` (prototype 943)
- Consumes: `prefillInvite(text)` on "Book a kick-off".

- [ ] **Step 1: Write the failing tests** in `src/lib/loose-ends.test.js`:

```js
expect(cleanText('  Our   go-live\n slips ')).toBe('Our go-live slips');
expect(cleanText('x'.repeat(80))).toHaveLength(60);
expect(cleanText('<b>hi</b>')).toBe('<b>hi</b>'); // kept as text, never parsed
expect(pickLane('Our go-live keeps slipping')).toBe(3);
expect(pickLane('Bug reports nobody owns')).toBe(2);
expect(pickLane('Support tickets with no owner')).toBe(4);
expect(pickLane('Build the payments API')).toBe(1);
expect(pickLane('Need a coordinator for a new project')).toBe(0);
expect(nextWorkday(new Date('2026-12-17T06:00:00Z'))).toBe('Sun'); // Thu noon
expect(nextWorkday(new Date('2026-12-17T19:00:00Z'))).toBe('Sun'); // Fri 01:00 in Dhaka
expect(nextWorkday(new Date('2026-12-19T06:00:00Z'))).toBe('Sun'); // Sat
expect(nextWorkday(new Date('2026-12-20T06:00:00Z'))).toBe('Mon'); // Sun
expect(dueFor('We are hiring a project manager', new Date('2026-12-20T06:00:00Z'))).toBe('Today');
expect(dueFor('Release notes', new Date('2026-12-20T06:00:00Z'))).toBe('Mon');
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `src/lib/loose-ends.js`.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Write `examples.js` and `Job.jsx`; `npm run build` succeeds.
- [ ] **Step 6:** Browser at 1280×800: 24 cards drop in; scrolling ties them into five lanes (5, 5, 4, 5, 5) and the count reads "0 loose ends. 24 with an owner and a day."; scrolling back loosens them; add "Our go-live keeps slipping" → top of Rollout, "Me", next working day; a second card; scroll up and down again: added cards follow the others. Add `<img src=x onerror=alert(1)>` → shows as text. At 375×812: 15 cards, swipe board, no page-wide horizontal scroll (`scrollWidth === clientWidth`). At 768×1024: 24 cards, swipe board.
- [ ] **Step 7:** Commit "Build the board and the visitor's own loose end".

### Task 4: Track record, how I work, delivered, about

**Files:**
- Create: `src/sections/Record.jsx` (prototype 1008–1082, scan line 1489–1517; selected role in `useState`, default the current role, re-animated on change)
- Create: `src/sections/Method.jsx`, `src/sections/method/Week.jsx` (1084–1280; selected meeting in state; "now" line on a 60 s interval), `src/sections/method/Escalation.jsx` (1282–1317; range value in state, ticket moved with GSAP), `src/sections/method/SampleReport.jsx` (HTML 234–270, static)
- Create: `src/sections/Work.jsx` (1319–1381; open row in state; `ScrollTrigger.refresh()` 560 ms after a toggle; sign-off from `quote`)
- Create: `src/sections/About.jsx` (HTML 297–317; strengths from `person.strengths`, tools from `tools` without the two platform entries)

**Interfaces:**
- Consumes: `site.js`, `examples.js`, `profile.js`.
- Produces: `<Record />`, `<Method />`, `<Work />`, `<About />`.

- [ ] **Step 1:** Write the components; `npm run build` succeeds.
- [ ] **Step 2:** Browser at 1280×800: bars grow once; picking a bar swaps the role text; the reading line names "Feb 2023, National Portal Framework" and "…, could be your project"; picking a meeting fills the panel; the escalation slider moves the ticket and the label ("62%, team lead alerted"); register rows open one at a time and the long screenshot scrolls on hover.
- [ ] **Step 3:** Commit "Build track record, how I work, delivered and about".

### Task 5: Kick-off invite that sends real email

**Files:**
- Create: `src/lib/invite.js`
- Test: `src/lib/invite.test.js`
- Create: `src/sections/Kickoff.jsx` (HTML 320–367 plus a required "Your name" field after Project; controlled fields; subscribes to `onPrefill`; "CV" row opens the CV window)

**Interfaces:**
- Produces, from `src/lib/invite.js`:
  - `EMAILJS = { service: 'service_89glkdn', template: 'template_y5387u4', key: 'i4oHur5yLcVD28eyI' }`
  - `validateInvite({ project, name, email, notes }) -> { project?, name?, email? }` with messages `'Add a line about the project.'`, `'Add your name.'`, `'Add an email I can reply to.'`
  - `inviteParams(values, toEmail) -> { from_name, from_email, visitor_type, subject, message, reply_to, to_email }`
- Consumes: `onPrefill(fn)`: sets Project only when it is empty or was itself prefilled.

- [ ] **Step 1: Write the failing tests** in `src/lib/invite.test.js`:

```js
expect(validateInvite({ project: '', name: '', email: 'x', notes: '' }))
  .toEqual({ project: 'Add a line about the project.', name: 'Add your name.', email: 'Add an email I can reply to.' });
expect(validateInvite({ project: 'Portal', name: 'Ana', email: 'ana@co.com', notes: '' })).toEqual({});
expect(inviteParams({ project: ' Portal rollout ', name: ' Ana ', email: ' ana@co.com ', notes: 'Ten people' }, 'me@x.com'))
  .toEqual({ from_name: 'Ana', from_email: 'ana@co.com', visitor_type: 'Kick-off invite', subject: 'Kick-off: Portal rollout',
             message: 'Portal rollout\n\nTen people', reply_to: 'ana@co.com', to_email: 'me@x.com' });
expect(inviteParams({ project: 'Portal', name: 'Ana', email: 'ana@co.com', notes: '  ' }, 'me@x.com').message).toBe('Portal');
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `src/lib/invite.js`.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Write `Kickoff.jsx`: states `idle | sending | sent | failed`; the button is disabled and reads "Sending…" while sending; `sent` shows the tick and "Invite sent. I'll reply within a day or two."; `failed` keeps the fields and says "The invite couldn't be sent. Email me at <address>."
- [ ] **Step 6:** Browser: empty submit focuses Project with its message; the board's "Book a kick-off" prefills Project; with EmailJS blocked (request intercepted in the page), the failure message shows and the fields keep their text. No real send without Rahim's say-so.
- [ ] **Step 7:** Commit "Send the kick-off invite through the existing email service".

### Task 6: Finish and verify

**Files:**
- Modify: `src/App.jsx` (after the first `ScrollTrigger.refresh()` on `load`, if `location.hash` names a section, jump to it without animation)
- Modify: `public/sitemap.xml` (`<lastmod>2026-12-18</lastmod>`)

- [ ] **Step 1:** Add the hash landing; `npm test`, `npm run build`, `npx eslint src/App.jsx src/main.jsx src/lib src/sections src/components/Brief.jsx src/data` all pass.
- [ ] **Step 2:** Browser: open `/#kickoff` directly → the kick-off section is at the top. Walk the page at 1280×800, 1024×768, 768×1024, 375×812: no horizontal page overflow, no console errors, every check from Tasks 2–5.
- [ ] **Step 3:** Emulate reduced motion (`matchMedia` override or the browser setting): board tidy, figures final, no scrub.
- [ ] **Step 4:** Reset the viewport. Commit "Finish the On track site".
