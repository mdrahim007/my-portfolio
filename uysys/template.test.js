// Checks the profile page for uysys.com before it is imported into Elementor:
// the agreed facts, the links to the portfolio, and the structured data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as profile from '../src/data/profile.js';
import { build } from './build-template.mjs';

const PORTFOLIO = 'https://mdrahim.com/';
const file = new URL('./md-abdur-rahim.elementor.json', import.meta.url);
const tpl = JSON.parse(readFileSync(file, 'utf8'));

// Every element, depth first, in page order.
const walk = (els) => els.flatMap((el) => [el, ...walk(el.elements ?? [])]);
const all = walk(tpl.content);
const widgets = all.filter((el) => el.elType === 'widget');
const headings = widgets.filter((w) => w.widgetType === 'heading');

// All words a visitor can read, from every widget type the page uses.
const textOf = (w) => {
  const s = w.settings;
  return [s.title, s.editor, s.text, s.title_text, s.description_text, ...(s.icon_list ?? []).map((i) => i.text)]
    .filter(Boolean)
    .join(' ');
};
const pageText = widgets.map(textOf).join(' ');

// Links to the portfolio: button and heading links, and <a> tags in text.
const portfolioLinks = [
  ...widgets
    .filter((w) => w.settings.link?.url === PORTFOLIO)
    .map((w) => ({ nofollow: w.settings.link.nofollow === 'on', me: /(^|,)\s*rel\|me\b/.test(w.settings.link.custom_attributes ?? '') })),
  ...widgets.flatMap((w) =>
    [...(w.settings.editor ?? '').matchAll(/<a\b[^>]*href="https:\/\/mdrahim\.com\/"[^>]*>/g)].map(([tag]) => ({
      nofollow: /nofollow/.test(tag),
      me: /rel="[^"]*\bme\b[^"]*"/.test(tag),
    })),
  ),
];

const ldOf = (t) => {
  const w = walk(t.content).find((el) => el.widgetType === 'html' && /application\/ld\+json/.test(el.settings.html));
  return w && JSON.parse(w.settings.html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1]);
};
const ld = ldOf(tpl);
const textOfTemplate = (t) =>
  walk(t.content)
    .filter((el) => el.elType === 'widget')
    .map(textOf)
    .join(' ');

describe('the uysys.com profile page template', () => {
  it('is an Elementor page export', () => {
    expect(tpl.version).toBe('0.4');
    expect(tpl.type).toBe('page');
    const ids = all.map((el) => el.id);
    expect(ids.every((id) => /^[0-9a-f]{7}$/.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every column a width Elementor has a class for', () => {
    // Elementor styles columns by .elementor-col-<size>; any other size falls back to content width.
    const sizes = [10, 11, 12, 14, 16, 20, 25, 30, 33, 40, 50, 60, 66, 70, 75, 80, 83, 90, 100];
    const columns = all.filter((el) => el.elType === 'column');
    expect(columns.map((c) => c.settings._column_size).filter((s) => !sizes.includes(s))).toEqual([]);
  });

  it('leaves the space between text blocks to the layout, not the theme’s paragraph margin', () => {
    // The Neve theme puts 30px under every paragraph, on top of Elementor's 20px between widgets.
    const texts = widgets.filter((w) => w.widgetType === 'text-editor');
    expect(texts.filter((w) => w.settings.paragraph_spacing?.size !== 0)).toEqual([]);
  });

  it('leads with Project Coordinator and names the additional role', () => {
    const h1 = headings.filter((h) => h.settings.header_size === 'h1');
    expect(h1).toHaveLength(1);
    expect(h1[0].settings.title).toBe('Md. Abdur Rahim');
    const next = headings[headings.indexOf(h1[0]) + 1];
    expect(next.settings.title).toContain('Project Coordinator');
    expect(pageText).toContain('Business Development Manager');
  });

  it('links to the portfolio with followed rel=me links', () => {
    expect(portfolioLinks.length).toBeGreaterThanOrEqual(2);
    expect(portfolioLinks.filter((l) => l.nofollow)).toEqual([]);
    expect(portfolioLinks.every((l) => l.me)).toBe(true);
  });

  it('states only the agreed facts', () => {
    for (const fact of [
      'CMMI Development Maturity Level 3',
      'Dec 2023 – Oct 2026',
      '25+',
      '99%',
      'National Portal Framework',
      'Business Automation Ltd.',
    ]) {
      expect(pageText).toContain(fact);
    }
    const raw = JSON.stringify(tpl);
    expect(raw).not.toContain('1722');
    expect(raw).not.toContain('@gmail');
    expect(raw).not.toContain('mailto:');
  });

  it('carries ProfilePage structured data that parses', () => {
    expect(ld['@type']).toBe('ProfilePage');
    const p = ld.mainEntity;
    expect(p.jobTitle).toEqual(['Project Coordinator', 'Business Development Manager']);
    expect(p.sameAs).toEqual(
      expect.arrayContaining([PORTFOLIO, 'https://www.linkedin.com/in/abrahim007', 'https://github.com/mdrahim007']),
    );
    expect(p.worksFor.name).toBe('UY Systems Ltd.');
  });
});

// The title and dates live in src/data/profile.js; the page must follow them, not repeat them.
describe('building the template from profile.js', () => {
  it('takes the current title from the role that has no end date', () => {
    const promoted = {
      ...profile,
      roles: [
        ...profile.roles.map((r) => (r.end ? r : { ...r, end: '2027-05' })),
        { id: 'pm', role: 'Project Manager', company: 'UY Systems Ltd.', project: 'In-house projects', start: '2027-06', end: null, summary: '', bullets: [] },
      ],
    };
    const t = build(promoted);
    expect(textOfTemplate(t)).toContain('Project Manager, UY Systems Ltd.');
    expect(textOfTemplate(t)).not.toContain('Also Business Development Manager');
    expect(ldOf(t).mainEntity.jobTitle).toEqual(['Project Manager']);
  });

  it('takes the track record dates from the roles', () => {
    const corrected = { ...profile, roles: profile.roles.map((r) => (r.id === 'uy-systems' ? { ...r, end: '2026-08' } : r)) };
    const words = textOfTemplate(build(corrected));
    expect(words).toContain('Dec 2023 – Aug 2026');
    expect(words).toContain('From December 2023 to August 2026');
    expect(words).not.toContain('Oct 2026');
  });
});
