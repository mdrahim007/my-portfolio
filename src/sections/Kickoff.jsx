import { memo, useEffect, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { dhaka, onPrefill } from '../lib/site';
import { EMAILJS, inviteParams, validateInvite } from '../lib/invite';
import { person } from '../data/profile';

const EMPTY = { project: '', name: '', email: '', notes: '' };
const ORDER = ['project', 'name', 'email'];

/** Let's book a kick-off: direct contacts, and an invite that sends a real email. */
function Kickoff({ onOpenCV }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const formRef = useRef(null);
  const prefilled = useRef(''); // what the board last put in Project, if it is still there
  const busy = useRef(false); // guards a second click before React has re-rendered

  // The loose end a visitor added on the board becomes the project line,
  // unless they have already written one of their own.
  useEffect(
    () =>
      onPrefill((text) => {
        setValues((v) => {
          if (v.project && v.project !== prefilled.current) return v;
          prefilled.current = text;
          return { ...v, project: text };
        });
        setErrors((e) => ({ ...e, project: undefined }));
      }),
    [],
  );

  const parts = dhaka({ month: 'short', day: 'numeric' }).formatToParts(new Date());
  const part = (t) => parts.find((p) => p.type === t)?.value;

  const change = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy.current) return;
    const found = validateInvite(values);
    const first = ORDER.find((k) => found[k]);
    setErrors(found);
    if (first) {
      setStatus('idle');
      formRef.current.elements[first].focus();
      return;
    }
    busy.current = true;
    setStatus('sending');
    try {
      await emailjs.send(EMAILJS.service, EMAILJS.template, inviteParams(values, person.email), { publicKey: EMAILJS.key });
      setStatus('sent');
      setValues(EMPTY);
      prefilled.current = '';
    } catch (err) {
      console.warn('The kick-off invite could not be sent.', err);
      setStatus('failed');
    } finally {
      busy.current = false;
    }
  };

  // Once sent, the confirmation takes focus so it is read out.
  useEffect(() => {
    if (status === 'sent') formRef.current.querySelector('.invite__sent').focus();
  }, [status]);

  const firstError = ORDER.map((k) => errors[k]).find(Boolean);
  const sent = status === 'sent';

  const field = (name, label, props) => (
    <label className="field-row">
      <span>{label}</span>
      <input
        name={name}
        value={values[name]}
        onChange={change}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `invite-err-${name}` : undefined}
        {...props}
      />
    </label>
  );

  return (
    <section className="kickoff" id="kickoff" aria-labelledby="kickoff-title">
      <div className="wrap kickoff__grid">
        <div>
          <h2 id="kickoff-title" className="h2">
            Let’s book a kick-off.
          </h2>
          <p className="lead">I’m open to {person.openTo}. Send the invite, or reach me directly.</p>
          <ul className="direct">
            <li>
              <a href={`mailto:${person.email}`}>
                <span>Email</span>
                <b>{person.email}</b>
              </a>
            </li>
            <li>
              <a href={person.whatsapp} target="_blank" rel="noopener noreferrer">
                <span>WhatsApp</span>
                <b>{person.phone}</b>
              </a>
            </li>
            <li>
              <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
                <span>LinkedIn</span>
                <b>{person.linkedinLabel}</b>
              </a>
            </li>
            <li>
              <button type="button" onClick={onOpenCV}>
                <span>CV</span>
                <b>View or print the CV</b>
              </button>
            </li>
          </ul>
        </div>

        <form className={`invite${sent ? ' is-sent' : ''}`} noValidate onSubmit={submit} ref={formRef}>
          <div className="invite__body" inert={sent}>
            <div className="invite__head">
              <span className="invite__date" aria-hidden="true">
                <b className="invite__mon">{part('month')}</b>
                <b className="invite__day">{part('day')}</b>
              </span>
              <div>
                <p className="invite__kind">New meeting</p>
                <p className="invite__name">Kick-off</p>
              </div>
            </div>
            {field('project', 'Project', { type: 'text', placeholder: 'What needs running?', maxLength: 140, required: true })}
            {field('name', 'Your name', { type: 'text', placeholder: 'So I know who to reply to', autoComplete: 'name', required: true })}
            {field('email', 'Your email', { type: 'email', placeholder: 'you@company.com', autoComplete: 'email', required: true })}
            <label className="field-row">
              <span>Notes</span>
              <textarea
                name="notes"
                rows="3"
                value={values.notes}
                onChange={change}
                placeholder="Team size, deadline, what’s worrying you"
              />
            </label>
            <p className="invite__people">
              <span>Attendees</span>
              <i className="me" aria-hidden="true" />
              {person.name}, and you
            </p>
            <div className="invite__foot">
              <button className="btn" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send invite'}
              </button>
              <p className="invite__msg" id="invite-msg" role="status">
                {firstError}
                {!firstError && status === 'failed' && (
                  <>
                    The invite couldn’t be sent. Email me at <a href={`mailto:${person.email}`}>{person.email}</a>.
                  </>
                )}
              </p>
            </div>
          </div>
          {/* Each field's own error, read with the field. The line by the button shows the first. */}
          <div hidden>
            {ORDER.map((k) => (
              <span key={k} id={`invite-err-${k}`}>
                {errors[k]}
              </span>
            ))}
          </div>
          <div className="invite__sent" tabIndex={-1} aria-hidden={!sent}>
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="26" />
              <path d="M20 33l8 8 16-18" />
            </svg>
            <p>Invite sent</p>
            <small>I’ll reply within a day or two.</small>
          </div>
        </form>
      </div>
    </section>
  );
}

export default memo(Kickoff);
