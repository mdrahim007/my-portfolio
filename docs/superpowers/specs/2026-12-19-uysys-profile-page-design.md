# A profile page on uysys.com — design

Date: 2026-12-19. Size: small change (short design).

## Why

Clients Rahim meets for business development check him on uysys.com. His card on the UY Family page (https://www.uysys.com/uy-family/) shows his photo and title but opens nothing. A page of his own confirms who he is, and its links to mdrahim.com tell search engines that the portfolio belongs to the same person, so a search for his name leads there.

## What is true (from Rahim)

- His main role is Project Coordinator, and he is working towards Project Manager.
- Business Development Manager is an additional role. The card shows it on purpose, because clients he visits may check him on the company site.
- The myGov ITSM project ended in October 2026. Since then he has coordinated UY Systems' own projects: the CMMI process (UY's About page says the company completed its renewed CMMI Development Maturity Level 3 appraisal), plus software development, website development and other projects.

## Goals

- A page at https://www.uysys.com/uy-family/md-abdur-rahim/, opened from the photo and name on his card.
- The page leads with Project Coordinator and shows Business Development Manager as an additional role.
- Normal (followed) links from the page to https://mdrahim.com/.
- The portfolio stops saying myGov ITSM is his current work.

## Non-goals

- Other team members' cards or pages.
- Changing "Business Development Manager" on the card.
- Rewriting the portfolio's pitch; its title stays Project Coordinator.

## Anti-goals

- Anything going live on uysys.com before Rahim has seen the draft.
- Facts that neither Rahim, uysys.com nor `src/data/profile.js` gives: no invented project names, client names, dates or levels.
- His personal phone number or email on the company site.

## Approaches

1. **Native Elementor page from a template file (picked).** Write the page as an Elementor template file locally, import it into WordPress, then adjust it in the editor. It uses the site's own headings, buttons and fonts, and colleagues can change a line by clicking on it. Needs Rahim signed in to WordPress in the browser pane.
2. **One custom HTML block in a new page.** Quickest and fully controlled, but later edits mean editing code, and it can drift from the site's styles.
3. **Hand the template to whoever runs the site.** No sign-in needed from Rahim, but it waits on someone else, card link included.

Rahim picked 1.

## The page

- A child page of UY Family on Elementor's full-width template, so it gets the site's header and footer.
- Written in the third person, so it reads as the company vouching for him. *(my call)*
- Sections:
  1. **Intro:** the photo already used on his card, his name, "Project Coordinator", then "Also Business Development Manager, UY Systems Ltd.", a two-line summary, and buttons "View full portfolio" (mdrahim.com) and "LinkedIn".
  2. **Now at UY Systems:** coordinating the renewed CMMI Development Maturity Level 3 appraisal from start to finish; coordinating software development and website projects; as Business Development Manager, meeting prospective clients for UY.
  3. **Track record:** myGov ITSM (a2i) at UY Systems, Dec 2023 – Oct 2026, 25+ people coordinated, 99% SLA compliance; National Portal Framework (a2i) at Business Automation Ltd., Mar 2021 – Nov 2023.
  4. **Strengths:** the list in `profile.js`.
  5. **Closing line** with an in-text link "Md. Abdur Rahim's portfolio" to mdrahim.com.
- Links to mdrahim.com are normal followed links with `rel="me"`. *(my call)*
- Search settings (Rank Math): indexed; title "Md. Abdur Rahim – Project Coordinator | UY Systems Ltd."; a description naming both roles.
- Structured data: a ProfilePage whose Person has both job titles, UY Systems as employer, and mdrahim.com, LinkedIn and GitHub as `sameAs`, placed in an HTML widget because Rank Math's own Person data may not carry `sameAs`. *(my call)*
- The card: the Team Member widget's link goes to the new page. If that widget has no link field, a small "View profile" link goes under the title instead. *(builder's call)*

## Portfolio changes

- The myGov ITSM role ends 2026-10. A new current role at UY Systems: Project Coordinator for UY's own projects and the CMMI appraisal, also Business Development Manager, from 2026-11. *(my call on the month; Rahim can correct it)*
- The hero line and the search summary stop saying he is on myGov now.
- The portfolio's `sameAs` and `rel="me"` links gain the uysys page, so the two sites point at each other.
- The CV (`public/cv/resume.html`): myGov dates become Dec 2023 – Oct 2026, and the current role is added.
- Changes stay on this computer until Rahim says to deploy (a push to `main` deploys through GitHub Pages).

## Constraints

- Rahim signs in to WordPress in the browser pane; Claude cannot type passwords.
- Publishing the page and linking the card happen only after Rahim's OK on the draft.
- wp-admin shows PHP warnings to visitors (debug display is on), which may get in the way in the editor.

## Left to the builder

- Exact Elementor layout and spacing, matched to the UY Family page.
- The bio wording, shown to Rahim in the draft before anything goes live.
