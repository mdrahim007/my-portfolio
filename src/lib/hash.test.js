import { describe, expect, it } from 'vitest';
import { sectionId } from './hash';

describe('sectionId', () => {
  it('reads the section id from a link hash', () => {
    expect(sectionId('#kickoff')).toBe('kickoff');
  });
  it('sends links from the old site to the section that replaced them', () => {
    expect(sectionId('#contact')).toBe('kickoff');
    expect(sectionId('#story')).toBe('record');
    expect(sectionId('#experience')).toBe('record');
    expect(sectionId('#home')).toBe('top');
    expect(sectionId('#expertise')).toBe('method');
  });
  it('decodes an encoded id', () => {
    expect(sectionId('#kick%2Doff')).toBe('kick-off');
  });
  it('does not throw on a malformed hash', () => {
    expect(sectionId('#%E0%A4%A')).toBe('%E0%A4%A');
  });
  it('is empty when there is no hash', () => {
    expect(sectionId('')).toBe('');
    expect(sectionId('#')).toBe('');
  });
});
