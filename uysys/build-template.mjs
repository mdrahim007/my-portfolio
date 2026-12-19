// Builds md-abdur-rahim.elementor.json: the profile page on uysys.com as an Elementor
// template, ready for Templates → Import. Run: node uysys/build-template.mjs
// Facts (titles, companies, dates, figures, lists, links) come from src/data/profile.js;
// the page's own wording lives here because it is written in the third person for the
// company site.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as profile from '../src/data/profile.js';
import { ymLabel } from '../src/lib/time.js';

const PAGE = 'https://www.uysys.com/uy-family/md-abdur-rahim/';
const PHOTO = { id: 22829, url: 'https://www.uysys.com/wp-content/uploads/2026/11/M-A-Rahim.png' };

// The site's own colours (Elementor kit and UY Family page).
const C = { heading: '#212B36', text: '#606D75', muted: '#87909D', teal: '#058283', dark: '#21333E', photo: '#C9E7E5', page: '#FDFDFD', tint: '#EAF5F4', line: '#E3E9EC' };

// Element ids restart for every build, so a rebuild keeps the ids Elementor already has.
let next;
const id = () => (next++).toString(16);

const px = (size) => ({ unit: 'px', size });
const em = (size) => ({ unit: 'em', size });
const sides = (t, r = t, b = t, l = r) => ({ unit: 'px', top: `${t}`, right: `${r}`, bottom: `${b}`, left: `${l}`, isLinked: t === r && r === b && b === l });
const type = (prefix, { size, mobile, weight = 400, lh = 1.5, family = 'Public Sans' }) => ({
  [`${prefix}_typography`]: 'custom',
  [`${prefix}_font_family`]: family,
  [`${prefix}_font_size`]: px(size),
  ...(mobile ? { [`${prefix}_font_size_mobile`]: px(mobile) } : {}),
  [`${prefix}_font_weight`]: `${weight}`,
  [`${prefix}_line_height`]: em(lh),
});

const widget = (widgetType, settings) => ({ id: id(), elType: 'widget', isInner: false, widgetType, settings, elements: [] });
const column = (size, elements, settings = {}, isInner = false) => ({
  id: id(),
  elType: 'column',
  isInner,
  settings: { _column_size: size, _inline_size: null, ...settings },
  elements,
});
const section = (columns, settings = {}, isInner = false) => ({
  id: id(),
  elType: 'section',
  isInner,
  settings: { gap: 'extended', ...settings },
  elements: columns,
});
const band = (columns, { background = C.page, top = 64, bottom = 64 } = {}) =>
  section(columns, {
    content_width: px(1140),
    padding: sides(top, 20, bottom, 20),
    padding_mobile: sides(Math.round(top * 0.7), 16, Math.round(bottom * 0.7), 16),
    background_background: 'classic',
    background_color: background,
  });

const heading = (title, { tag = 'h2', size = 40, mobile = 28, weight = 800, lh = 1.2, color = C.heading, align } = {}) =>
  widget('heading', { title, header_size: tag, title_color: color, ...(align ? { align } : {}), ...type('typography', { size, mobile, weight, lh }) });
const text = (html, { size = 17, color = C.text, lh = 1.65, align } = {}) =>
  widget('text-editor', { editor: html, text_color: color, paragraph_spacing: px(0), ...(align ? { align } : {}), ...type('typography', { size, weight: 400, lh }) });
const link = (url) => ({ url, is_external: 'on', nofollow: '', custom_attributes: 'rel|me' });
const button = (label, url, { solid = true, align } = {}) =>
  widget('button', {
    text: label,
    link: link(url),
    ...(align ? { align } : { _element_width: 'auto' }),
    _margin: sides(0, 12, 12, 0),
    background_background: 'classic',
    background_color: solid ? C.teal : '#FFFFFF',
    button_text_color: solid ? '#FFFFFF' : C.teal,
    button_background_hover_background: 'classic',
    button_background_hover_color: solid ? C.dark : C.teal,
    hover_color: '#FFFFFF',
    border_border: 'solid',
    border_width: sides(2),
    border_color: C.teal,
    button_hover_border_color: solid ? C.dark : C.teal,
    border_radius: sides(8),
    text_padding: sides(15, 28),
    ...type('typography', { size: 16, weight: 600, lh: 1.2 }),
  });
const card = (size, elements, background = '#FFFFFF') =>
  column(
    size,
    elements,
    {
      background_background: 'classic',
      background_color: background,
      border_border: 'solid',
      border_width: sides(1),
      border_color: C.line,
      border_radius: sides(12),
      padding: sides(32),
      padding_mobile: sides(24),
      margin: sides(10),
    },
    true,
  );

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ymLong = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' });
};
const span = (r) => `${ymLabel(r.start)} – ${r.end ? ymLabel(r.end) : 'now'}`;
const figure = (figures, [figureId, label]) => {
  const f = figures.find((x) => x.id === figureId);
  return `<span style="color:${C.teal};font-weight:800;font-size:28px;">${f.value}${f.suffix}</span> ${label}`;
};

// Page wording for the finished roles the track record shows, newest first.
const TRACK_RECORD = {
  'uy-systems': {
    title: 'myGov ITSM project, a2i',
    body: 'He led the support, implementation and call-centre QA teams that brought government services online on the national myGov platform, trained the officials who process them, and kept every team within its service levels.',
    figures: [
      ['team', 'people coordinated'],
      ['sla', 'SLA compliance'],
    ],
  },
  'business-automation': {
    title: 'National Portal Framework, a2i',
    body: 'He mentored the QA and support teams that onboarded government offices onto the national portal network, trained officials to run their own sites and supported them around the clock.',
  },
};

export function build({ person, seo, roles, figures }) {
  next = 0x5a10000;
  const PORTFOLIO = `${seo.site}/`;
  // The current role is the one with no end date, e.g. 'Project Coordinator, also Business Development Manager'.
  const current = roles.find((r) => !r.end);
  const [title, alsoTitle] = current.role.split(', also ');
  const mygov = roles.find((r) => r.id === 'uy-systems');

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${PAGE}#profile`,
    url: PAGE,
    name: `${person.name} – UY Systems Ltd.`,
    mainEntity: {
      '@type': 'Person',
      '@id': `${PAGE}#person`,
      name: person.name,
      alternateName: seo.alsoKnownAs,
      jobTitle: [title, alsoTitle].filter(Boolean),
      worksFor: { '@type': 'Organization', name: current.company, url: 'https://www.uysys.com/' },
      image: PHOTO.url,
      url: PORTFOLIO,
      sameAs: [PORTFOLIO, person.linkedin, person.github],
      knowsAbout: person.strengths,
      address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'Bangladesh' },
    },
  };
  const jsonLd = `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>`;

  const intro = band(
    [
      column(40, [
        widget('image', {
          image: { url: PHOTO.url, id: PHOTO.id, size: '', alt: person.name, source: 'library' },
          image_size: 'large',
          width: { unit: '%', size: 100 },
          image_border_radius: sides(8),
          _background_background: 'classic',
          _background_color: C.photo,
          _border_radius: sides(8),
        }),
      ]),
      column(
        60,
        [
          text('<p><a href="https://www.uysys.com/uy-family/">UY Family</a> / Md. Abdur Rahim</p>', { size: 15, color: C.muted }),
          heading('Md. Abdur Rahim', { tag: 'h1', size: 56, mobile: 36, lh: 1.1 }),
          heading(`${title}, ${current.company}`, { tag: 'p', size: 22, mobile: 19, weight: 700, color: C.teal }),
          ...(alsoTitle ? [heading(`Also ${alsoTitle}`, { tag: 'p', size: 17, mobile: 16, weight: 500, color: C.muted })] : []),
          text(
            `<p>Md. Abdur Rahim coordinates software, website and process projects at UY Systems Ltd. in Dhaka, Bangladesh. From ${ymLong(mygov.start)} to ${ymLong(mygov.end)} he coordinated a2i’s national myGov ITSM project, leading the support, implementation and call-centre QA teams behind it.</p>`,
            { size: 18 },
          ),
          button('View full portfolio', PORTFOLIO),
          button('LinkedIn', person.linkedin, { solid: false }),
        ],
        { content_position: 'center', padding: sides(0, 0, 0, 32), padding_mobile: sides(24, 0, 0, 0) },
      ),
    ],
    { top: 80, bottom: 56 },
  );

  const nowItems = [
    ['CMMI Development Maturity Level 3', 'He coordinated the full process of UY Systems’ renewed CMMI Development Maturity Level 3 appraisal.'],
    ['Software and website projects', 'He coordinates UY Systems’ software development and website projects, keeping teams, timelines and stakeholders aligned from requirements to delivery.'],
    ['Business development', 'As Business Development Manager, he meets prospective clients on behalf of UY Systems to understand what they need and how the company can help.'],
  ];
  const now = band(
    [
      column(100, [
        heading('Now at UY Systems'),
        section(
          nowItems.map(([title, body]) => card(33, [heading(title, { tag: 'h3', size: 21, mobile: 19, weight: 700, lh: 1.3 }), text(`<p>${body}</p>`, { size: 16 })], '#F6FAFA')),
          { gap: 'no', margin: sides(0, -10, 0, -10) },
          true,
        ),
      ]),
    ],
    { background: '#FFFFFF', top: 56, bottom: 56 },
  );

  const pastRoles = roles.filter((r) => TRACK_RECORD[r.id]).reverse();
  const record = band(
    [
      column(100, [
        heading('Track record'),
        section(
          pastRoles.map((r) => {
            const page = TRACK_RECORD[r.id];
            return card(50, [
              heading(page.title, { tag: 'h3', size: 24, mobile: 21, weight: 700, lh: 1.3 }),
              text(`<p><strong>${esc(r.role)}</strong>, ${esc(r.company)} · ${span(r)}</p>`, { size: 15, color: C.muted }),
              text(`<p>${page.body}</p>`, { size: 16 }),
              ...(page.figures ? [text(`<p>${page.figures.map((f) => figure(figures, f)).join('<br />')}</p>`, { size: 15, lh: 1.9 })] : []),
            ]);
          }),
          { gap: 'no', margin: sides(0, -10, 0, -10) },
          true,
        ),
      ]),
    ],
    { top: 56, bottom: 56 },
  );

  const strengths = band(
    [
      column(100, [
        heading('Strengths'),
        widget('icon-list', {
          view: 'inline',
          icon_list: person.strengths.map((s) => ({ _id: id(), text: s[0].toUpperCase() + s.slice(1), selected_icon: { value: 'fas fa-check', library: 'fa-solid' } })),
          space_between: px(28),
          icon_color: C.teal,
          icon_size: px(14),
          text_color: C.dark,
          text_indent: px(8),
          ...type('icon_typography', { size: 17, weight: 500, lh: 1.6 }),
        }),
      ]),
    ],
    { background: '#FFFFFF', top: 48, bottom: 56 },
  );

  const closing = band(
    [
      column(100, [
        heading('More about his work', { align: 'center' }),
        text('<p>Case studies, methods and his CV are on <a href="https://mdrahim.com/" rel="me">Md. Abdur Rahim’s portfolio</a>.</p>', { size: 18, align: 'center' }),
        button('Visit mdrahim.com', PORTFOLIO, { align: 'center' }),
        widget('html', { html: jsonLd }),
      ]),
    ],
    { background: C.tint, top: 64, bottom: 64 },
  );

  return {
    version: '0.4',
    title: 'Md. Abdur Rahim – profile',
    type: 'page',
    page_settings: { hide_title: 'yes' },
    content: [intro, now, record, strengths, closing],
  };
}

// Write the file only when run as a script, not when a test imports build().
if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  writeFileSync(new URL('./md-abdur-rahim.elementor.json', import.meta.url), `${JSON.stringify(build(profile), null, 2)}\n`);
  console.log('Wrote uysys/md-abdur-rahim.elementor.json');
}
