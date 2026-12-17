import { ArrowUp } from 'lucide-react';
import { person } from '../data/profile';
import { onAnchorClick } from '../lib/motion';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer theme-dark">
      <div className="container footer__inner">
        <p className="footer__thanks">
          <span lang="bn">ধন্যবাদ</span>, thanks for reading.
        </p>
        <ul className="footer__links">
          <li>
            <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={`mailto:${person.email}`}>Email</a>
          </li>
          <li>
            <a href={person.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </li>
        </ul>
        <p className="footer__copy">
          © {new Date().getFullYear()} {person.name}, {person.location}
        </p>
        <a href="#top" className="footer__top" onClick={onAnchorClick}>
          Back to top
          <ArrowUp aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
