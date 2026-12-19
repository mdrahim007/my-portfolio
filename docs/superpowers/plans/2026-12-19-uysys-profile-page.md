# Profile page on uysys.com — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Md. Abdur Rahim a profile page on uysys.com, opened from his UY Family card and linking to mdrahim.com, and bring the portfolio's current role up to date.

**Architecture:** The page is an Elementor template file kept in this repo (`uysys/md-abdur-rahim.elementor.json`), checked by a vitest test, imported into WordPress through the browser pane where Rahim is signed in as an administrator, and inserted into a new draft page under UY Family. The portfolio changes are data edits in `src/data/profile.js` (read by `src/lib/seo.js` at build time), a small CSS guard for the timeline, and edits to the static CV.

**Tech Stack:** WordPress 7.2, Elementor 4.4.3 + Elementor Pro 3.28.4 (legacy sections/columns, like the UY Family page), Rank Math, WPZOOM Team Member widget; React 19 + Vite 7 + vitest 5 for the portfolio.

**Spec:** `docs/superpowers/specs/2026-12-19-uysys-profile-page-design.md`

## Global Constraints

- Page address: `https://www.uysys.com/uy-family/md-abdur-rahim/` (parent page: UY Family, post 20011; slug `md-abdur-rahim`; template "Elementor Full Width").
- The page leads with "Project Coordinator"; "Business Development Manager" appears as an additional role. The card's title stays "Business Development Manager".
- Every link to mdrahim.com is followed (no `nofollow`) and carries `rel="me"`.
- No personal phone number or email on uysys.com.
- No fact beyond the spec, `profile.js` and uysys.com's About page (renewed CMMI Development Maturity Level 3 appraisal).
- Nothing published on uysys.com and nothing pushed to `main` without Rahim's OK in chat.
- Site styles (from the kit and UY Family CSS): headings Public Sans 800, `#212B36`; body text `#606D75`; muted `#87909D`; brand teal `#058283`; dark `#21333E`; photo backdrop `#C9E7E5`; section background `#FDFDFD`; photo radius 8px; content width 1140px.
- Photo: media item 22829, `https://www.uysys.com/wp-content/uploads/2026/11/M-A-Rahim.png`.

## Review Focus

1. **A visitor on a phone** — the two-column intro and three-column "Now" row must stack cleanly, headings must shrink (H1 36px on mobile). Checked in Task 3 at 375px.
2. **Rank Math's own schema** may add an Article with the WordPress account as author next to our ProfilePage — expect only the ProfilePage/Person to describe Rahim. Checked in Task 3 by reading the page's JSON-LD.
3. **The card link** must open the new page from both the photo and the name, and the other six cards must be unchanged. Checked in Task 4.
4. **The portfolio timeline's new bar** spans about a month and would be a sliver; it must stay visible and clickable. Pinned by the CSS guard and preview check in Task 2.
5. **Search crawlers that don't run JavaScript** read the portfolio's static page; it must show myGov ITSM as ended and the new role as current. Pinned by a test in Task 2.

---

### Task 1: The page as an Elementor template file

**Files:**
- Create: `uysys/md-abdur-rahim.elementor.json`
- Test: `uysys/template.test.js`

**Interfaces:**
- Produces: an Elementor export (`{ version: "0.4", title, type: "page", content: [sections], page_settings: {} }`) that Task 3 imports.

- [ ] **Step 1: Write the failing test** `uysys/template.test.js`, reading the file with `fs` and walking every element:
  - `it('is an Elementor page export')`: `version === '0.4'`, `type === 'page'`, every element has a unique 7-hex-char `id`.
  - `it('leads with Project Coordinator and names the additional role')`: exactly one heading with `header_size: 'h1'` and title `Md. Abdur Rahim`; the first heading after it contains `Project Coordinator`; some text contains `Business Development Manager`.
  - `it('links to the portfolio with followed rel=me links')`: at least two links to `https://mdrahim.com/` (button `link.url` or `href` in editor HTML); none has `nofollow: 'on'` or `rel="nofollow"`; every one carries `rel|me` or `rel="me"`.
  - `it('states only the agreed facts')`: text contains `CMMI Development Maturity Level 3`, `Dec 2023 – Oct 2026`, `25+`, `99%`, `National Portal Framework`, `Business Automation Ltd.`; it does not contain `1722`, `@gmail`, or `mailto:`.
  - `it('carries ProfilePage structured data that parses')`: an `html` widget whose `<script type="application/ld+json">` parses; `@type === 'ProfilePage'`; `mainEntity.jobTitle` equals `['Project Coordinator', 'Business Development Manager']`; `mainEntity.sameAs` contains `https://mdrahim.com/`, `https://www.linkedin.com/in/abrahim007`, `https://github.com/mdrahim007`; `mainEntity.worksFor.name === 'UY Systems Ltd.'`.
- [ ] **Step 2: Run** `npx vitest run uysys/template.test.js` — expect FAIL (file missing).
- [ ] **Step 3: Write the template**, five sections in this order, third person, styles from Global Constraints:
  1. Intro, two columns (40/60): image widget (photo, `#C9E7E5` backdrop, 8px radius); small breadcrumb text "UY Family / Md. Abdur Rahim" linking to `/uy-family/`; H1 "Md. Abdur Rahim"; heading (p) "Project Coordinator, UY Systems Ltd."; heading (p, muted) "Also Business Development Manager"; summary paragraph; buttons "View full portfolio" (teal, `https://mdrahim.com/`, new tab, `rel|me`) and "LinkedIn" (outline, `rel|me`).
  2. "Now at UY Systems" (H2), three columns, each H3 + text: CMMI Development Maturity Level 3 (coordinated the full process of the renewed appraisal); Software and website projects; Business development (meets prospective clients for UY Systems).
  3. "Track record" (H2), two bordered cards: myGov ITSM project, a2i — "Project Coordinator & Support Manager, UY Systems Ltd. · Dec 2023 – Oct 2026", summary, figures "25+ people coordinated" and "99% SLA compliance"; National Portal Framework, a2i — "Sr. Executive (Implementation & Support), Business Automation Ltd. · Mar 2021 – Nov 2023", summary.
  4. "Strengths" (H2): icon list, inline, the five `person.strengths`.
  5. Closing band (`#C9E7E5` tint): H2 "More about his work", paragraph with in-text link "Md. Abdur Rahim’s portfolio" (`<a href="https://mdrahim.com/" rel="me">`), button "Visit mdrahim.com"; plus the `html` widget with the ProfilePage JSON-LD (`@id` `https://www.uysys.com/uy-family/md-abdur-rahim/#profile`, Person with `alternateName` from `seo.alsoKnownAs`, `image` the photo URL, `url` `https://mdrahim.com/`, `knowsAbout` the strengths, Dhaka address).
  Mobile sizes: H1 36px, H2 28px.
- [ ] **Step 4: Run** `npx vitest run uysys/template.test.js` — expect PASS; then `npm test` — all pass.
- [ ] **Step 5: Commit** `uysys/` with "Add the uysys.com profile page as an Elementor template".

### Task 2: The portfolio's current role

**Files:**
- Modify: `src/data/profile.js`, `src/lib/seo.js`, `src/lib/seo.test.js`, `src/styles/site.css`, `public/cv/resume.html`

**Interfaces:**
- Produces: `person.companyPage = 'https://www.uysys.com/uy-family/md-abdur-rahim/'`, used by `seo.js` in `sameAs` and `<link rel="me">`.

- [ ] **Step 1: Write the failing tests** in `src/lib/seo.test.js`:
  - in `structuredData`: `expect(p.sameAs).toContain('https://www.uysys.com/uy-family/md-abdur-rahim/')`.
  - in `headTags`: `expect(head).toContain('<link rel="me" href="https://www.uysys.com/uy-family/md-abdur-rahim/" />')`.
  - in `staticPage`: `expect(page).toContain('myGov ITSM Project (a2i), Dec 2023 to Oct 2026.')` and `expect(page).toContain('Project Coordinator, also Business Development Manager, UY Systems Ltd.')`.
- [ ] **Step 2: Run** `npx vitest run src/lib/seo.test.js` — expect the four new assertions to FAIL.
- [ ] **Step 3: Edit the data.** In `profile.js`: `person.companyPage` as above; `person.now = { project: 'CMMI appraisal and in-house projects', client: 'UY Systems' }`; `person.intro` → "I coordinate software, website and process projects at UY Systems, after three years coordinating a2i’s national myGov ITSM project from requirements to live support."; `hero.where` → "at UY Systems, based in Dhaka"; `seo.does` → "coordinating software, website and process projects after three years on a2i’s national myGov ITSM platform" (the description test's 160-character limit must still pass); the `uy-systems` role gets `end: '2026-10'`; append role `{ id: 'uy-systems-now', role: 'Project Coordinator, also Business Development Manager', company: 'UY Systems Ltd.', project: 'CMMI appraisal and in-house projects', start: '2026-11', end: null, summary, bullets }` with the summary and bullets saying only: coordinated the full process of the renewed CMMI Development Maturity Level 3 appraisal; coordinates software development and website projects; as Business Development Manager meets prospective clients. In `seo.js`, add `person.companyPage` to both `sameAs` and the `rel="me"` list (`.filter(Boolean)` keeps it optional).
- [ ] **Step 4: Run** `npm test` — expect PASS.
- [ ] **Step 5: Timeline guard.** In `site.css`, make `.gbar--now` at least 44px wide while still ending at today: `left: calc(min(var(--s) * 100%, var(--e) * 100% - 44px)); width: max(calc((var(--e) - var(--s)) * 100%), 44px);`. Check in the dev server preview at 1280px and 375px: three rows, the new bar visible and clickable, the role panel reads "UY Systems Ltd., on the CMMI appraisal and in-house projects".
- [ ] **Step 6: CV.** In `public/cv/resume.html`: the myGov job's dates become "Dec 2023 – Oct 2026"; a new job above it, "Project Coordinator, also Business Development Manager" at UY Systems Ltd., "Nov 2026 – Present", project "CMMI appraisal and in-house projects", the same three bullets; the summary sentence near line 836 says he coordinated myGov ITSM (past tense) and now coordinates UY Systems' projects.
- [ ] **Step 7: Run** `npm run build` and `npm run lint` — expect success. Commit by path: "Show myGov ITSM as ended and the new role at UY Systems".

### Task 3: Draft page on uysys.com

Browser pane, tab `seed`, signed in as Rahim (administrator).

- [ ] **Step 1:** Templates → Saved Templates → Import Templates; upload `uysys/md-abdur-rahim.elementor.json`. Expect it listed as "Md. Abdur Rahim – profile".
- [ ] **Step 2:** Pages → Add Page: title "Md. Abdur Rahim", slug `md-abdur-rahim`, parent "UY Family", template "Elementor Full Width". Save draft.
- [ ] **Step 3:** Edit with Elementor → template library → My Templates → insert the imported template. Save draft.
- [ ] **Step 4:** Rank Math for this page: title "Md. Abdur Rahim – Project Coordinator | UY Systems Ltd.", description "Md. Abdur Rahim is a Project Coordinator and Business Development Manager at UY Systems Ltd. in Dhaka. Track record on a2i’s myGov ITSM and National Portal." (≤160 chars), robots index/follow; schema: if Rank Math adds an Article for the page, set the page's schema to none. Save draft.
- [ ] **Step 5:** Open the preview. Check at desktop and 375px: layout, both roles, links to mdrahim.com with `rel="me"` and no `nofollow`, JSON-LD parses, no phone/email. Screenshot for Rahim and **stop for his OK.**

### Task 4: Publish and link the card

- [ ] **Step 1:** On Rahim's OK, publish the page. Expect `https://www.uysys.com/uy-family/md-abdur-rahim/` to return 200 with `index` robots.
- [ ] **Step 2:** UY Family → Edit with Elementor → Rahim's Team Member widget: set its link to the new page (photo and name). If the widget has no link field, add a text link "View profile" under the card in the same column. Update.
- [ ] **Step 3:** On the live UY Family page: Rahim's photo and name open the new page; the other six cards have no link; the card still says "Business Development Manager".
- [ ] **Step 4:** Ask Rahim whether to push the portfolio commits to `main` (which deploys mdrahim.com).
