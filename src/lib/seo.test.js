import { describe, expect, it } from 'vitest';
import * as profile from '../data/profile';
import { headTags, robotsTxt, sitemapXml, staticPage, structuredData } from './seo';

const today = '2026-12-18';
const head = headTags(profile, { today });
const graph = structuredData(profile, { today })['@graph'];
const byType = (t) => graph.find((n) => n['@type'] === t);

// A profile whose text would break HTML or JSON if it were not escaped.
const risky = {
  ...profile,
  person: { ...profile.person, name: 'Ana "A" <Lee> & Co', title: 'Lead </script>' },
};

describe('headTags', () => {
  it('titles the page with the name, the job and the city', () => {
    expect(head).toContain('<title>Md. Abdur Rahim | Project Coordinator in Dhaka, Bangladesh</title>');
  });
  it('describes the page in one sentence of at most 160 characters, starting with the name', () => {
    const description = head.match(/<meta name="description" content="([^"]+)"/)[1];
    expect(description.startsWith('Md. Abdur Rahim is a Project Coordinator in Dhaka, Bangladesh')).toBe(true);
    expect(description.length).toBeLessThanOrEqual(160);
  });
  it('names one canonical address, the same one link previews use', () => {
    expect(head).toContain('<link rel="canonical" href="https://mdrahim.com/" />');
    expect(head).toContain('<meta property="og:url" content="https://mdrahim.com/" />');
  });
  it('names the company profile page as the same person', () => {
    expect(head).toContain('<link rel="me" href="https://www.uysys.com/uy-family/md-abdur-rahim/" />');
  });
  it('gives link previews a full-size image at an absolute address', () => {
    expect(head).toContain('<meta property="og:image" content="https://mdrahim.com/og.jpg?v=2" />');
    expect(head).toContain('<meta property="og:image:width" content="1200" />');
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });
  it('escapes text that would otherwise break the markup', () => {
    const out = headTags(risky, { today });
    expect(out).toContain('<title>Ana &quot;A&quot; &lt;Lee&gt; &amp; Co | Lead &lt;/script&gt; in Dhaka, Bangladesh</title>');
    expect(out.match(/<\/script>/g)).toHaveLength(1); // only the structured data's own closing tag
  });
});

describe('structuredData', () => {
  it('describes the person from profile.js, with the other ways the name is written', () => {
    const p = byType('Person');
    expect(p.name).toBe('Md. Abdur Rahim');
    expect(p.alternateName).toContain('Abdur Rahim');
    expect(p.jobTitle).toBe('Project Coordinator');
    expect(p.address).toMatchObject({ addressLocality: 'Dhaka', addressCountry: 'Bangladesh' });
    expect(p.sameAs).toContain('https://www.linkedin.com/in/abrahim007');
    expect(p.sameAs).toContain('https://www.uysys.com/uy-family/md-abdur-rahim/');
  });
  it('names the current employer, the role without an end date', () => {
    expect(byType('Person').worksFor).toEqual({ '@type': 'Organization', name: 'UY Systems Ltd.' });
  });
  it('ties the site, the profile page and the person together', () => {
    const person = byType('Person')['@id'];
    expect(byType('ProfilePage').mainEntity).toEqual({ '@id': person });
    expect(byType('WebSite').name).toBe('Md. Abdur Rahim');
    expect(byType('ProfilePage').dateModified).toBe(today);
  });
});

describe('staticPage', () => {
  const page = staticPage(profile);
  it('leads with the name as the only top heading', () => {
    expect(page.match(/<h1>/g)).toHaveLength(1);
    expect(page).toContain('<h1>Md. Abdur Rahim</h1>');
  });
  it('carries the roles, projects and contact links from profile.js', () => {
    expect(page).toContain('UY Systems Ltd.');
    expect(page).toContain('Business Automation Ltd.');
    expect(page).toContain('href="https://www.mygov.bd"');
    expect(page).toContain('href="mailto:mdrahim.cse@gmail.com"');
    expect(page).toContain('href="https://www.linkedin.com/in/abrahim007"');
    expect(page).toContain('href="/cv/resume.html"');
  });
  it('shows myGov ITSM as ended and the role at UY Systems now', () => {
    expect(page).toContain('myGov ITSM Project (a2i), Dec 2023 to Oct 2026.');
    expect(page).toContain('<h3>Project Coordinator, also Business Development Manager, UY Systems Ltd.</h3>');
    expect(page).toContain('CMMI appraisal and in-house projects, Nov 2026 to now.');
  });
  it('escapes text', () => {
    expect(staticPage(risky)).toContain('<h1>Ana &quot;A&quot; &lt;Lee&gt; &amp; Co</h1>');
  });
});

describe('sitemapXml', () => {
  const xml = sitemapXml(profile, { today });
  it('lists the home page and the CV with the build date', () => {
    expect(xml).toContain('<loc>https://mdrahim.com/</loc>');
    expect(xml).toContain('<loc>https://mdrahim.com/cv/resume.html</loc>');
    expect(xml).toContain(`<lastmod>${today}</lastmod>`);
  });
  it('lists the portrait for image search', () => {
    expect(xml).toContain('<image:loc>https://mdrahim.com/portrait@2x.webp</image:loc>');
  });
});

describe('robotsTxt', () => {
  it('lets every crawler in and points them at the sitemap', () => {
    expect(robotsTxt(profile)).toBe('User-agent: *\nAllow: /\n\nSitemap: https://mdrahim.com/sitemap.xml\n');
  });
});
