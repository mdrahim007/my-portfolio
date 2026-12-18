// Which section a link's hash points at, for links shared from this site and from the old one.

// Sections of the old site, and the section that now covers the same ground.
const MOVED = { contact: 'kickoff', story: 'record', experience: 'record', home: 'top', expertise: 'method' };

/** The id of the section a hash such as "#kickoff" names; empty when there is none. */
export function sectionId(hash) {
  const raw = String(hash).replace(/^#/, '');
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {
    // A malformed hash is used as it is.
  }
  return MOVED[id] ?? id;
}
