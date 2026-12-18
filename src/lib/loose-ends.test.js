import { describe, expect, it } from 'vitest';
import { cleanText, dueFor, nextWorkday, pickLane } from './loose-ends';

describe('cleanText', () => {
  it('collapses spaces and line breaks and trims the ends', () => {
    expect(cleanText('  Our   go-live\n slips ')).toBe('Our go-live slips');
  });
  it('keeps at most 60 characters', () => {
    expect(cleanText('x'.repeat(80))).toHaveLength(60);
  });
  it('keeps markup as plain text', () => {
    expect(cleanText('<b>hi</b>')).toBe('<b>hi</b>');
  });
  it('never cuts an emoji in half at the limit', () => {
    expect(cleanText('a'.repeat(59) + '😀😀')).toBe('a'.repeat(59) + '😀');
    expect(cleanText('a'.repeat(59) + '👩‍💻 more')).toBe('a'.repeat(59) + '👩‍💻');
  });
});

describe('pickLane', () => {
  it('sends a launch to Rollout', () => expect(pickLane('Our go-live keeps slipping')).toBe(3));
  it('sends bugs to QA', () => expect(pickLane('Bug reports nobody owns')).toBe(2));
  it('sends tickets to Support', () => expect(pickLane('Support tickets with no owner')).toBe(4));
  it('sends building work to Build', () => expect(pickLane('Build the payments API')).toBe(1));
  it('starts anything else as a requirement', () => expect(pickLane('Need a coordinator for a new project')).toBe(0));
});

describe('nextWorkday', () => {
  it('goes from Thursday to Sunday', () => expect(nextWorkday(new Date('2026-12-17T06:00:00Z'))).toBe('Sun'));
  it('counts days in Dhaka, not in UTC', () => expect(nextWorkday(new Date('2026-12-17T19:00:00Z'))).toBe('Sun'));
  it('goes from Saturday to Sunday', () => expect(nextWorkday(new Date('2026-12-19T06:00:00Z'))).toBe('Sun'));
  it('goes from Sunday to Monday', () => expect(nextWorkday(new Date('2026-12-20T06:00:00Z'))).toBe('Mon'));
});

describe('dueFor', () => {
  it('answers a hiring question today', () => {
    expect(dueFor('We are hiring a project manager', new Date('2026-12-20T06:00:00Z'))).toBe('Today');
  });
  it('gives anything else the next working day', () => {
    expect(dueFor('Release notes', new Date('2026-12-20T06:00:00Z'))).toBe('Mon');
  });
});
