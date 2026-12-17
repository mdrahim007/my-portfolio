import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { person } from '../data/profile';
import { useDhakaTime, useLensType, useReveals } from '../lib/motion';
import Letters from '../lib/Letters';
import ContactForm from './contact/ContactForm';
import './Contact.css';

function CopyEmail() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };
  return (
    <button type="button" className="mail__copy" onClick={copy} aria-label={done ? 'Email address copied' : 'Copy email address'}>
      {done ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span aria-live="polite">{done ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

export default function Contact() {
  const root = useRef(null);
  const big = useRef(null);
  const time = useDhakaTime();
  useReveals(root);
  useLensType(big, { rest: [700, 100], near: [900, 125], radius: 380 });

  return (
    <section id="contact" className="contact theme-dark sheet" ref={root} aria-labelledby="contact-title">
      <div className="container">
        <h2 id="contact-title" className="contact__big" ref={big} aria-label="Let’s talk.">
          <Letters text="Let’s talk." />
        </h2>

        <div className="contact__grid">
          <div className="contact__intro">
            <p className="lead" data-fade>
              I’m open to full-time project coordination and management roles. If your organisation needs someone who
              connects complex IT delivery with the people it serves, I’d like to hear from you.
            </p>

            <div className="mail" data-fade>
              <a className="mail__link" href={`mailto:${person.email}`}>
                {person.email}
              </a>
              <CopyEmail />
            </div>

            <ul className="channels" data-fade>
              <li>
                <a href={person.whatsapp} target="_blank" rel="noopener noreferrer">
                  <span>WhatsApp</span>
                  <span className="channels__val">{person.phone}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
                  <span>LinkedIn</span>
                  <span className="channels__val">{person.linkedinLabel}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            </ul>

            <p className="contact__time" data-fade>
              <span className="live-dot" aria-hidden="true" />
              It’s <span className="tabular">{time}</span> in Dhaka right now.
            </p>
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  );
}
