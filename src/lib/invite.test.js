import { describe, expect, it } from 'vitest';
import { inviteParams, validateInvite } from './invite';

describe('validateInvite', () => {
  it('asks for the project, a name and an email it can reply to', () => {
    expect(validateInvite({ project: '', name: '', email: 'x', notes: '' })).toEqual({
      project: 'Add a line about the project.',
      name: 'Add your name.',
      email: 'Add an email I can reply to.',
    });
  });
  it('accepts a complete invite without notes', () => {
    expect(validateInvite({ project: 'Portal', name: 'Ana', email: 'ana@co.com', notes: '' })).toEqual({});
  });
  it('treats spaces alone as empty', () => {
    expect(validateInvite({ project: '   ', name: ' ', email: 'ana@co.com', notes: '' })).toEqual({
      project: 'Add a line about the project.',
      name: 'Add your name.',
    });
  });
});

describe('inviteParams', () => {
  it('fills the existing email template, trimmed, with the project as the subject', () => {
    expect(
      inviteParams({ project: ' Portal rollout ', name: ' Ana ', email: ' ana@co.com ', notes: 'Ten people' }, 'me@x.com'),
    ).toEqual({
      from_name: 'Ana',
      from_email: 'ana@co.com',
      visitor_type: 'Kick-off invite',
      subject: 'Kick-off: Portal rollout',
      message: 'Portal rollout\n\nTen people',
      reply_to: 'ana@co.com',
      to_email: 'me@x.com',
    });
  });
  it('sends just the project when there are no notes', () => {
    expect(inviteParams({ project: 'Portal', name: 'Ana', email: 'ana@co.com', notes: '  ' }, 'me@x.com').message).toBe('Portal');
  });
});
