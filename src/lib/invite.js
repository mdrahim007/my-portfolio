// The kick-off invite: what it checks, and what it sends through the site's existing
// EmailJS template. The section that shows the form is src/sections/Kickoff.jsx.

export const EMAILJS = { service: 'service_89glkdn', template: 'template_y5387u4', key: 'i4oHur5yLcVD28eyI' };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The fields that still need something, each with the line to show under it. */
export function validateInvite({ project, name, email }) {
  const errors = {};
  if (!project.trim()) errors.project = 'Add a line about the project.';
  if (!name.trim()) errors.name = 'Add your name.';
  if (!EMAIL.test(email.trim())) errors.email = 'Add an email I can reply to.';
  return errors;
}

/** The template's fields, trimmed. Notes follow the project after a blank line. */
export function inviteParams({ project, name, email, notes }, toEmail) {
  const p = project.trim();
  const n = notes.trim();
  const from = email.trim();
  return {
    from_name: name.trim(),
    from_email: from,
    visitor_type: 'Kick-off invite',
    subject: `Kick-off: ${p}`,
    message: n ? `${p}\n\n${n}` : p,
    reply_to: from,
    to_email: toEmail,
  };
}
