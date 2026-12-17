import { useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { Send } from 'lucide-react';
import { person } from '../../data/profile';
import { useMagnetic } from '../../lib/motion';

// EmailJS settings are unchanged from the previous site.
const EMAILJS_SERVICE_ID = 'service_89glkdn';
const EMAILJS_TEMPLATE_ID = 'template_y5387u4';
const EMAILJS_PUBLIC_KEY = 'i4oHur5yLcVD28eyI';

const EMPTY = { from_name: '', from_email: '', subject: '', message: '' };

function validate(data) {
  const e = {};
  if (!data.from_name.trim()) e.from_name = 'Please tell me your name.';
  if (!data.from_email.trim()) e.from_email = 'Please add your email so I can reply.';
  else if (!/^\S+@\S+\.\S+$/.test(data.from_email.trim())) e.from_email = 'Please enter a valid email address.';
  if (!data.subject.trim()) e.subject = 'Please add a subject.';
  if (!data.message.trim()) e.message = 'Please write a message.';
  else if (data.message.trim().length < 20) e.message = 'Please write at least 20 characters.';
  return e;
}

function Field({ id, label, error, multiline, ...props }) {
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={Boolean(error)} aria-describedby={`${id}-error`} {...props} />
      <p className="field__error" id={`${id}-error`}>
        {error}
      </p>
    </div>
  );
}

export default function ContactForm() {
  const [data, setData] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | failed
  const btn = useRef(null);
  useMagnetic(btn, 0.2);

  const set = (k) => (e) => {
    setData((d) => ({ ...d, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      e.currentTarget.querySelector(`#cf-${Object.keys(found)[0].replace('from_', '')}`)?.focus();
      return;
    }
    setState('sending');
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: data.from_name,
          from_email: data.from_email,
          visitor_type: 'N/A',
          subject: data.subject,
          message: data.message,
          reply_to: data.from_email,
          to_email: person.email,
        },
        EMAILJS_PUBLIC_KEY,
      );
      setState('sent');
      setData(EMPTY);
    } catch (err) {
      console.warn('EmailJS error:', err);
      setState('failed');
    }
  };

  return (
    <form className="cform" onSubmit={submit} noValidate>
      <div className="cform__row">
        <Field id="cf-name" label="Your name" autoComplete="name" value={data.from_name} onChange={set('from_name')} error={errors.from_name} />
        <Field id="cf-email" label="Email" type="email" autoComplete="email" value={data.from_email} onChange={set('from_email')} error={errors.from_email} />
      </div>
      <Field id="cf-subject" label="Subject" value={data.subject} onChange={set('subject')} error={errors.subject} />
      <Field id="cf-message" label="Message" multiline rows={5} value={data.message} onChange={set('message')} error={errors.message} />

      <div className="cform__foot">
        <button ref={btn} type="submit" className="btn" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : 'Send message'}
          <Send aria-hidden="true" />
        </button>
        <div role="status" className="cform__status">
          {state === 'sent' && "Thanks, your message is on its way. I'll reply within a day or two."}
        </div>
      </div>
      {state === 'failed' && (
        <p role="alert" className="cform__alert">
          The message couldn't be sent. Please email me directly at <a href={`mailto:${person.email}`}>{person.email}</a>.
        </p>
      )}
    </form>
  );
}
