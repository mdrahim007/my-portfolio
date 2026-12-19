// What search engines and link previews read, built from profile.js when the site is built
// (see vite.config.js). Nothing here runs in the browser.
import { ymLabel } from './time';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// JSON inside a <script> element: a "<" could end the element early.
const scriptJson = (data) => JSON.stringify(data, null, 2).replace(/</g, '\\u003c');

const article = (word) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/** The words shared by the title, the description, the previews and the structured data. */
function basics({ person, seo }) {
  const home = `${seo.site}/`;
  return {
    home,
    title: `${person.name} | ${person.title} in ${person.location}`,
    description: `${person.name} is ${article(person.title)} ${person.title} in ${person.location}, ${seo.does}.`,
    image: `${seo.site}${seo.image.src}`,
    imageAlt: `${person.name} at work`,
  };
}

/** Schema.org data: the site, its one profile page, and the person it is about. */
export function structuredData(profile, { today }) {
  const { person, seo, roles, education } = profile;
  const { home, title, description } = basics(profile);
  const id = { site: `${home}#website`, page: `${home}#profile`, person: `${home}#person` };
  const current = roles.find((r) => !r.end) ?? roles.at(-1);
  const [city, ...country] = person.location.split(',').map((s) => s.trim());
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': id.site,
        url: home,
        name: person.name,
        alternateName: [new URL(home).hostname],
        inLanguage: 'en',
        publisher: { '@id': id.person },
      },
      {
        '@type': 'ProfilePage',
        '@id': id.page,
        url: home,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: { '@id': id.site },
        mainEntity: { '@id': id.person },
        dateModified: today,
      },
      {
        '@type': 'Person',
        '@id': id.person,
        name: person.name,
        alternateName: seo.alsoKnownAs,
        familyName: person.last,
        jobTitle: person.title,
        description,
        url: home,
        image: `${seo.site}${seo.photo}`,
        email: `mailto:${person.email}`,
        address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: country.join(', ') },
        worksFor: { '@type': 'Organization', name: current.company },
        alumniOf: education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
        knowsAbout: person.strengths,
        sameAs: [person.linkedin, person.github, person.companyPage].filter(Boolean),
      },
    ],
  };
}

/** Everything that goes in <head> about the page: title, description, previews, structured data. */
export function headTags(profile, { today }) {
  const { person } = profile;
  const { home, title, description, image, imageAlt } = basics(profile);
  const meta = (attr, key, value) => `<meta ${attr}="${key}" content="${esc(value)}" />`;
  return [
    `<title>${esc(title)}</title>`,
    meta('name', 'description', description),
    meta('name', 'author', person.name),
    meta('name', 'robots', 'index, follow, max-image-preview:large'),
    `<link rel="canonical" href="${esc(home)}" />`,
    ...[person.linkedin, person.github, person.companyPage].filter(Boolean).map((u) => `<link rel="me" href="${esc(u)}" />`),
    meta('property', 'og:type', 'profile'),
    meta('property', 'og:site_name', person.name),
    meta('property', 'og:locale', 'en_GB'),
    meta('property', 'og:url', home),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', profile.seo.image.w),
    meta('property', 'og:image:height', profile.seo.image.h),
    meta('property', 'og:image:alt', imageAlt),
    meta('property', 'profile:first_name', person.first),
    meta('property', 'profile:last_name', person.last),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', imageAlt),
    `<script type="application/ld+json">\n${scriptJson(structuredData(profile, { today }))}\n</script>`,
  ].join('\n    ');
}

/** The page's facts as plain HTML, for crawlers that do not run JavaScript. The app replaces it. */
export function staticPage({ person, hero, roles, projects, about, education }) {
  const when = (r) => `${ymLabel(r.start)} to ${r.end ? ymLabel(r.end) : 'now'}`;
  const role = (r) =>
    `<li><h3>${esc(r.role)}, ${esc(r.company)}</h3><p>${esc(r.project)}, ${esc(when(r))}.</p><p>${esc(r.summary)}</p></li>`;
  const project = (p) =>
    `<li><h3><a href="${esc(p.url)}">${esc(p.title)}</a></h3><p>${esc(p.client)}. ${esc(p.role)}.</p><p>${esc(p.steps.overview)}</p></li>`;
  return [
    '<div class="static-page">',
    `<h1>${esc(person.name)}</h1>`,
    `<p>${esc(person.title)} in ${esc(person.location)}.</p>`,
    `<p>${esc(hero.lede)}</p>`,
    '<h2>Experience</h2>',
    `<ul>${[...roles].reverse().map(role).join('')}</ul>`,
    '<h2>Projects</h2>',
    `<ul>${projects.map(project).join('')}</ul>`,
    '<h2>About</h2>',
    ...about.map((p) => `<p>${esc(p)}</p>`),
    `<p>Strengths: ${esc(person.strengths.join(', '))}.</p>`,
    ...education.map((e) => `<p>Education: ${esc(e.degree)}, ${esc(e.school)}.</p>`),
    '<h2>Contact</h2>',
    '<ul>',
    `<li><a href="mailto:${esc(person.email)}">Email ${esc(person.email)}</a></li>`,
    `<li><a href="${esc(person.linkedin)}">LinkedIn</a></li>`,
    '<li><a href="/cv/resume.html">CV</a></li>',
    '</ul>',
    '</div>',
  ].join('\n');
}

/** The pages to index, with the build date, and the portrait for image search. */
export function sitemapXml({ seo }, { today }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${esc(seo.site)}/</loc>
    <lastmod>${today}</lastmod>
    <image:image>
      <image:loc>${esc(seo.site + seo.photo)}</image:loc>
    </image:image>
  </url>
  <url>
    <loc>${esc(seo.site)}/cv/resume.html</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`;
}

export const robotsTxt = ({ seo }) => `User-agent: *\nAllow: /\n\nSitemap: ${seo.site}/sitemap.xml\n`;
